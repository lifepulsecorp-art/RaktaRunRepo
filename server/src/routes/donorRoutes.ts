import { Router } from 'express';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { authenticate, authorizeRoles, AuthenticatedRequest } from '../middleware/auth.js';
import { readJson, find, filter, insert, update } from '../utils/db.js';
import type { Donor, Match, BloodRequest, User, AuditLog, Hospital, BloodGroup } from '../types.js';
import { resolveDonorResponse, updateJourney } from '../services/journey.js';
import { distanceKm } from '../services/matching.js';
import { reviewCertificateWithAi } from '../services/certificateAiReview.js';
import { createCertificateSignedUrl, uploadCertificate } from '../utils/supabase.js';
import { sendSmsAlert, sendEmailAlert, sendRegistrationNotification, sendPendingReviewNotification } from '../services/notificationService.js';
import { donorsToCsv } from '../utils/donorExport.js';

const router = Router();
const VALID_BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const CERTIFICATE_IMAGE_EXTENSIONS: Record<string, string> = {
  '.jpg': 'jpeg',
  '.jpeg': 'jpeg',
  '.png': 'png',
  '.webp': 'webp',
};

function parseCertificateImage(fileName: unknown, base64: unknown): { extension: string; buffer: Buffer } | null {
  if (typeof fileName !== 'string' || typeof base64 !== 'string' || !base64.trim()) return null;
  const extension = path.extname(fileName).toLowerCase();
  const expectedFormat = CERTIFICATE_IMAGE_EXTENSIONS[extension];
  if (!expectedFormat) return null;

  const buffer = Buffer.from(base64, 'base64');
  // Base64 request bodies pass through Vercel's request payload limit.
  if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) return null;
  const isPng = buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp = buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if ((expectedFormat === 'png' && !isPng)
    || (expectedFormat === 'jpeg' && !isJpeg)
    || (expectedFormat === 'webp' && !isWebp)) return null;

  return { extension, buffer };
}

async function storeCertificate(uid: string, certificateId: string, image: { extension: string; buffer: Buffer }): Promise<string> {
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeCertificateId = certificateId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const objectPath = `certificates/${safeUid}/${safeCertificateId}_${Date.now()}${image.extension}`;
  const contentType = image.extension === '.jpg' || image.extension === '.jpeg'
    ? 'image/jpeg'
    : image.extension === '.png' ? 'image/png' : 'image/webp';
  return uploadCertificate(objectPath, image.buffer, contentType);
}

function certificateImageError(res: import('express').Response) {
  return res.status(400).json({ error: 'Upload a certificate image in JPG, PNG, or WEBP format, up to 3 MB. PDF files are not accepted.' });
}

async function expireStaleDonorAlerts(donor: Donor) {
  const pendingMatches = (await filter<Match>('matches', (match) => match.donorId === donor.id && ['pending_alert', 'alerted'].includes(match.status)));
  for (const match of pendingMatches) {
    const request = (await find<BloodRequest>('bloodRequests', (entry) => entry.id === match.requestId));
    const distance = request && donor.coordinates ? distanceKm(request.hospitalLocation, donor.coordinates) : Number.POSITIVE_INFINITY;
    const outsideRadius = !request || !donor.coordinates || distance > Math.min(request.radiusKm, donor.preferredRadius || request.radiusKm);
    const intervalDays = donor.gender === 'female' ? 120 : donor.gender === 'male' ? 90 : donor.donationIntervalDays || 90;
    const insideDonationDeferral = Boolean(donor.lastDonationDate)
      && (Date.now() - Date.parse(donor.lastDonationDate || '')) / 86400000 < intervalDays;
    const criticalOnlyMismatch = Boolean(donor.notificationPreferences?.criticalOnly) && request?.urgency !== 'critical';
    const unavailable = donor.availabilityStatus === 'unavailable'
      || (donor.availabilityStatus === 'emergency_only' && request?.urgency !== 'critical');
    if (outsideRadius || criticalOnlyMismatch || unavailable || insideDonationDeferral) {
      (await update<Match>('matches', match.id, { status: 'expired' }));
    }
  }
}

// GET /api/donors - List all donors (hospital or admin)
router.get('/', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const donors = (await readJson<Donor>('donors'));
  if (req.user!.role === 'admin') return res.json(donors.map(({ profilePhotoPath: _photoPath, ...donor }) => donor));
  res.json(donors.map(({ phone, coordinates, preciseLocation, profilePhotoPath: _photoPath, ...publicProfile }) => publicProfile));
});

// GET /api/donors/me - Get current donor profile
router.get('/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const donor = (await find<Donor>('donors', (d) => d.uid === user.uid || d.id === user.donorId));
  if (!donor) {
    return res.status(404).json({ error: 'Donor profile not found for current user' });
  }
  const profilePhotoUrl = donor.profilePhotoPath ? await createCertificateSignedUrl(donor.profilePhotoPath) : null;
  const { profilePhotoPath: _profilePhotoPath, ...publicProfile } = donor;
  res.json({ ...publicProfile, profilePhotoUrl });
});

// Donors may update their dashboard profile photo.
router.post('/me/photo', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = await find<Donor>('donors', (entry) => entry.uid === req.user!.uid || entry.id === req.user!.donorId);
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });
  const image = parseCertificateImage(req.body?.fileName, req.body?.fileData);
  if (!image) return certificateImageError(res);
  const path = await storeCertificate(req.user!.uid, `profile_photo_${Date.now()}`, image);
  const updated = await update<Donor>('donors', donor.id, { profilePhotoPath: path });
  const profilePhotoUrl = await createCertificateSignedUrl(path);
  res.json({ profilePhotoUrl, donor: updated ? { id: updated.id, fullName: updated.fullName } : null });
});

// GET /api/donors/:id - Get specific donor
router.get('/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.id === req.params.id));
  if (!donor) return res.status(404).json({ error: 'Donor not found' });
  if (req.user!.role !== 'admin' && donor.uid !== req.user!.uid) return res.status(403).json({ error: 'Donor profiles are private' });
  const { profilePhotoPath: _profilePhotoPath, ...safeDonor } = donor;
  res.json(safeDonor);
});

// POST /api/donors - Register/Onboard donor with certificate
router.post('/', authenticate, async (req: AuthenticatedRequest, res) => {
  if (req.user!.role !== 'donor') {
    return res.status(403).json({ error: 'Only donor accounts can manage a donor profile.' });
  }
  const {
    fullName,
    phone,
    bloodGroup,
    gender,
    rhType,
    bloodComponentEligibility,
    hemoglobinLevel,
    weight,
    hospitalId,
    hospitalName,
    certificateId,
    verifiedBy,
    certificateFileBase64,
    certificateFileName,
    homeLocality,
    coordinates,
    preferredRadius,
  } = req.body;

  if (!fullName || !phone || !bloodGroup) {
    return res.status(400).json({ error: 'Missing mandatory donor registration fields' });
  }

  const cleanName = String(fullName).trim();
  const cleanPhone = String(phone).trim();
  const cleanBloodGroup = String(bloodGroup).trim();
  const isUnknownBlood = cleanBloodGroup === 'unknown';
  const cleanGender = gender === 'male' || gender === 'female' ? gender : undefined;
  if (gender != null && gender !== '' && !cleanGender) return res.status(400).json({ error: 'Choose Male or Female.' });
  const intervalDays = cleanGender === 'female' ? 120 : cleanGender === 'male' ? 90 : undefined;
  if (!cleanName || !cleanPhone || (!isUnknownBlood && !VALID_BLOOD_GROUPS.includes(cleanBloodGroup as BloodGroup))) {
    return res.status(400).json({ error: 'Enter a valid name, phone number, and blood group.' });
  }

  if (coordinates && (typeof coordinates.latitude !== 'number' || typeof coordinates.longitude !== 'number'
    || coordinates.latitude < -90 || coordinates.latitude > 90
    || coordinates.longitude < -180 || coordinates.longitude > 180)) {
    return res.status(400).json({ error: 'Provide a valid GPS location.' });
  }

  const existingDonor = (await find<Donor>('donors', (donor) => donor.uid === req.user!.uid || donor.id === req.user!.donorId));
  const certificateImage = certificateFileBase64
    ? parseCertificateImage(certificateFileName, certificateFileBase64)
    : null;
  if (certificateFileBase64 && !certificateImage) return certificateImageError(res);
  const cleanComponents = Array.isArray(bloodComponentEligibility)
    ? bloodComponentEligibility.filter((component: unknown) => ['whole_blood', 'RBC', 'platelets', 'plasma'].includes(String(component)))
    : ['whole_blood'];
  const numericHemoglobin = hemoglobinLevel != null && hemoglobinLevel !== '' ? Number(hemoglobinLevel) : null;
  const numericWeight = weight != null && weight !== '' ? Number(weight) : null;
  const numericRadius = Number(preferredRadius);
  const resolvedCertificateId = String(certificateId || existingDonor?.verification?.certificateId || `PENDING-SCREENING-${new Date().getFullYear()}`).trim();
  const cleanVerification: Donor['verification'] = {
    ...(existingDonor?.verification || {}),
    hospitalId: hospitalId || existingDonor?.verification?.hospitalId || 'pending',
    hospitalName: hospitalName || existingDonor?.verification?.hospitalName || 'Hospital Screening Pending',
    certificateId: resolvedCertificateId,
    verifiedAt: new Date().toISOString(),
    verifiedBy: verifiedBy || existingDonor?.verification?.verifiedBy || 'Pending Hospital Screening',
    expiryDate: existingDonor?.verification?.expiryDate || '',
  };

  const donorId = `donor_${uuidv4().substring(0, 8)}`;
  let savedCertFilename: string | undefined = undefined;

  // Store certificates in the private Supabase bucket and keep only the object path in the donor record.
  if (certificateImage) {
    savedCertFilename = await storeCertificate(req.user!.uid, resolvedCertificateId, certificateImage);
  }

  if (savedCertFilename) {
    cleanVerification.certificateFileName = savedCertFilename;
    cleanVerification.expiryDate = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();
    cleanVerification.aiReview = await reviewCertificateWithAi({
      file: certificateImage!.buffer,
      fileName: certificateFileName || savedCertFilename.split('/').at(-1),
      donorName: cleanName,
      bloodGroup: cleanBloodGroup,
      hospitalName,
    });
  } else if (existingDonor?.verification?.certificateFileName) {
    cleanVerification.certificateFileName = existingDonor.verification.certificateFileName;
    cleanVerification.aiReview = existingDonor.verification.aiReview;
  }

  if (existingDonor) {
    const clinicalDetailsChanged = existingDonor.bloodGroup !== cleanBloodGroup
      || JSON.stringify(existingDonor.bloodComponentEligibility || []) !== JSON.stringify(cleanComponents)
      || existingDonor.hemoglobinLevel !== (numericHemoglobin || 14)
      || existingDonor.weight !== (numericWeight || 65)
      || existingDonor.verification?.certificateId !== cleanVerification.certificateId
      || Boolean(savedCertFilename);

    const updated = (await update<Donor>('donors', existingDonor.id, {
      fullName: cleanName,
      phone: cleanPhone,
      bloodGroup: cleanBloodGroup as Donor['bloodGroup'],
      bloodGroupStatus: isUnknownBlood ? 'unknown' : (existingDonor.bloodGroup === cleanBloodGroup && existingDonor.bloodGroupStatus === 'verified' ? 'verified' : 'self_reported'),
      ...(cleanGender ? { gender: cleanGender, donationIntervalDays: intervalDays } : {}),
      rhType: isUnknownBlood ? 'unknown' : (rhType || (cleanBloodGroup.endsWith('-') ? 'negative' : 'positive')),
      bloodComponentEligibility: cleanComponents as Donor['bloodComponentEligibility'],
      hemoglobinLevel: Number.isFinite(numericHemoglobin) ? numericHemoglobin : existingDonor.hemoglobinLevel ?? null,
      weight: Number.isFinite(numericWeight) ? numericWeight : existingDonor.weight ?? null,
      homeLocality: homeLocality || existingDonor.homeLocality,
      preferredRadius: Number.isFinite(numericRadius) ? Math.max(5, Math.min(50, numericRadius)) : existingDonor.preferredRadius,
      coordinates: coordinates || existingDonor.coordinates || null,
      verification: cleanVerification,
      ...(clinicalDetailsChanged ? { eligibilityStatus: 'pending' as const } : {}),
    }));
    (await update<User>('users', req.user!.uid, { donorId: existingDonor.id, role: 'donor', name: cleanName, phone: cleanPhone }));
    if (clinicalDetailsChanged) {
      sendPendingReviewNotification({ name: cleanName, email: req.user?.email, role: 'donor' })
        .catch((err) => console.warn('[ADMIN DONOR REVIEW NOTIFICATION ERROR]', err.message));
    }
    if (clinicalDetailsChanged) {
      for (const match of await filter<Match>('matches', (match) => match.donorId === existingDonor.id && ['pending_alert', 'alerted'].includes(match.status))) {
        await update<Match>('matches', match.id, { status: 'expired' });
      }
    } else if (updated) {
      await expireStaleDonorAlerts(updated);
    }
    return res.status(200).json({ message: 'Donor profile updated', donor: updated || existingDonor });
  }

  const newDonor: Donor = {
    id: donorId,
    uid: req.user!.uid,
    fullName: cleanName,
    phone: cleanPhone,
    email: req.user!.email || undefined,
    aadhaarVerified: false,
    bloodGroup: cleanBloodGroup as Donor['bloodGroup'],
    bloodGroupStatus: isUnknownBlood ? 'unknown' : 'self_reported',
    ...(cleanGender ? { gender: cleanGender, donationIntervalDays: intervalDays } : {}),
    rhType: isUnknownBlood ? 'unknown' : (rhType || (cleanBloodGroup.endsWith('-') ? 'negative' : 'positive')),
    bloodComponentEligibility: cleanComponents as Donor['bloodComponentEligibility'],
    lastDonationDate: null,
    hemoglobinLevel: Number.isFinite(numericHemoglobin) ? numericHemoglobin : null,
    weight: Number.isFinite(numericWeight) ? numericWeight : null,
    eligibilityStatus: 'pending',
    medicalScreening: { status: 'not_screened' },
    verification: {
      ...cleanVerification,
      certificateFileName: savedCertFilename,
    },
    homeLocality: homeLocality || 'Mangaluru',
    coordinates: coordinates || null,
    locationSharingEnabled: false,
    preferredRadius: Number.isFinite(numericRadius) ? Math.max(5, Math.min(50, numericRadius)) : 15,
    availabilityStatus: 'available',
    heroStats: {
      totalEmergencyResponses: 0,
      totalDonations: 0,
      averageResponseTime: 0,
      badges: ['life_pulse_hero'],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  (await insert<Donor>('donors', newDonor));
  (await update<User>('users', req.user!.uid, { donorId: newDonor.id, role: 'donor', name: cleanName, phone: cleanPhone }));

  sendPendingReviewNotification({ name: cleanName, email: req.user?.email, role: 'donor' })
    .catch((err) => console.warn('[ADMIN DONOR REVIEW NOTIFICATION ERROR]', err.message));

  res.status(201).json(newDonor);
});

// POST /api/donors/register - Minimal self-service donor registration (email, GPS & certificate optional)
router.post('/register', authenticate, async (req: AuthenticatedRequest, res) => {
  if (req.user!.role !== 'donor') {
    return res.status(403).json({ error: 'Only donor accounts can submit donor registration details.' });
  }
  const {
    fullName,
    phone,
    email,
    dateOfBirth,
    bloodGroup,
    gender,
    state,
    district,
    city,
    homeLocality,
    pincode,
    hasDonatedBefore,
    lastDonationDate,
    preferredLanguage,
    preferredContactMethod,
    availabilityStatus,
    doNotSendRequests,
    preferredContactTime,
    receiveCampAnnouncements,
    consentAccepted,
    coordinates,
    certificateFileName,
    certificateFileBase64,
  } = req.body;

  const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
  const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : (req.user!.email || '');
  const rawBloodGroup = typeof bloodGroup === 'string' ? bloodGroup.trim() : 'unknown';
  const isUnknownBlood = rawBloodGroup === 'unknown' || rawBloodGroup === '';
  if (!isUnknownBlood && !VALID_BLOOD_GROUPS.includes(rawBloodGroup as BloodGroup)) {
    return res.status(400).json({ error: 'Choose a valid blood group or select "I don\'t know".' });
  }
  const cleanBloodGroup: BloodGroup | 'unknown' = isUnknownBlood ? 'unknown' : (rawBloodGroup as BloodGroup);

  const cleanGender: 'male' | 'female' | undefined = gender === 'male' || gender === 'female' ? gender : undefined;
  if (gender != null && gender !== '' && !cleanGender) {
    return res.status(400).json({ error: 'Choose Male or Female.' });
  }
  const intervalDays: 90 | 120 = cleanGender === 'female' ? 120 : 90;

  if (!cleanName || !cleanPhone) {
    return res.status(400).json({ error: 'Full name and mobile number are required.' });
  }
  if (typeof pincode !== 'string' || !/^\d{6}$/.test(pincode.trim())) {
    return res.status(400).json({ error: 'PIN Code must contain exactly 6 digits.' });
  }
  const hasValidCoordinates = Boolean(
    coordinates
    && typeof coordinates.latitude === 'number'
    && typeof coordinates.longitude === 'number'
    && coordinates.latitude >= -90 && coordinates.latitude <= 90
    && coordinates.longitude >= -180 && coordinates.longitude <= 180
  );
  if (coordinates != null && !hasValidCoordinates) {
    return res.status(400).json({ error: 'Provide a valid GPS location or register without GPS access.' });
  }
  const donationDate = typeof lastDonationDate === 'string' && lastDonationDate
    ? new Date(`${lastDonationDate.slice(0, 10)}T00:00:00.000Z`)
    : null;
  if (lastDonationDate && (!donationDate || !Number.isFinite(donationDate.getTime()) || donationDate.getTime() > Date.now())) {
    return res.status(400).json({ error: 'Last donation date must be a valid date in the past.' });
  }
  const cleanDob = typeof dateOfBirth === 'string' && dateOfBirth ? dateOfBirth.slice(0, 10) : undefined;
  const cleanHasDonated: 'yes' | 'no' | 'not_sure' | undefined =
    hasDonatedBefore === 'yes' || hasDonatedBefore === 'no' || hasDonatedBefore === 'not_sure'
      ? hasDonatedBefore
      : undefined;
  const cleanContactMethod: 'whatsapp' | 'phone' | 'sms' | undefined =
    preferredContactMethod === 'whatsapp' || preferredContactMethod === 'phone' || preferredContactMethod === 'sms'
      ? preferredContactMethod
      : undefined;
  const cleanContactTime: 'anytime' | 'morning' | 'afternoon' | 'evening' =
    preferredContactTime === 'morning' || preferredContactTime === 'afternoon' || preferredContactTime === 'evening'
      ? preferredContactTime
      : 'anytime';
  const cleanDoNotSend = Boolean(doNotSendRequests);
  const cleanAvailability: 'available' | 'unavailable' | 'emergency_only' = cleanDoNotSend
    ? 'unavailable'
    : availabilityStatus === 'unavailable' || availabilityStatus === 'emergency_only'
      ? availabilityStatus
      : 'available';
  const cleanCampAnnouncements = receiveCampAnnouncements !== false;
  const cleanLanguage = typeof preferredLanguage === 'string' && preferredLanguage.trim()
    ? preferredLanguage.trim().slice(0, 40)
    : undefined;
  const cleanState = typeof state === 'string' && state.trim() ? state.trim().slice(0, 60) : 'Karnataka';
  const cleanDistrict = typeof district === 'string' && district.trim() ? district.trim().slice(0, 60) : 'Dakshina Kannada';
  const cleanCity = typeof city === 'string' && city.trim() ? city.trim().slice(0, 60) : 'Mangaluru';
  const formattedLocality = homeLocality ? `${String(homeLocality).trim()} (${pincode.trim()})`.trim() : `${cleanCity} (${pincode.trim()})`;
  const normalizedCoords = hasValidCoordinates
    ? {
        latitude: Math.round(coordinates.latitude * 100000) / 100000,
        longitude: Math.round(coordinates.longitude * 100000) / 100000,
      }
    : null;

  const existingDonor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid));
  // Certificate upload is optional during minimal registration.
  const certificateImage = certificateFileBase64
    ? parseCertificateImage(certificateFileName, certificateFileBase64)
    : null;
  if (certificateFileBase64 && !certificateImage) return certificateImageError(res);

  let savedCertFilename: string | undefined = undefined;
  if (certificateImage) {
    savedCertFilename = await storeCertificate(req.user!.uid, `registration_${Date.now()}`, certificateImage);
  }

  const aiReview = savedCertFilename
    ? await reviewCertificateWithAi({
        file: certificateImage!.buffer,
        fileName: certificateFileName || savedCertFilename.split('/').at(-1),
        donorName: cleanName,
        bloodGroup: cleanBloodGroup,
      })
    : existingDonor?.verification.aiReview;

  if (existingDonor) {
    const medicalDetailsChanged = existingDonor.bloodGroup !== cleanBloodGroup || Boolean(savedCertFilename);
    const updated = (await update<Donor>('donors', existingDonor.id, {
      fullName: cleanName,
      phone: cleanPhone,
      ...(cleanEmail ? { email: cleanEmail } : {}),
      ...(cleanDob ? { dateOfBirth: cleanDob } : {}),
      state: cleanState,
      district: cleanDistrict,
      city: cleanCity,
      pincode: pincode.trim(),
      bloodGroup: cleanBloodGroup,
      bloodGroupStatus: isUnknownBlood ? 'unknown' : 'self_reported',
      ...(cleanGender ? { gender: cleanGender } : {}),
      ...(cleanHasDonated ? { hasDonatedBefore: cleanHasDonated } : {}),
      ...(cleanLanguage ? { preferredLanguage: cleanLanguage } : {}),
      ...(cleanContactMethod ? { preferredContactMethod: cleanContactMethod } : {}),
      preferredContactTime: cleanContactTime,
      availabilityStatus: cleanAvailability,
      doNotSendRequests: cleanDoNotSend,
      receiveCampAnnouncements: cleanCampAnnouncements,
      ...(consentAccepted ? { consentAcceptedAt: new Date().toISOString() } : {}),
      rhType: isUnknownBlood ? 'unknown' : (cleanBloodGroup.includes('-') ? 'negative' : 'positive'),
      homeLocality: formattedLocality || existingDonor.homeLocality,
      coordinates: normalizedCoords || existingDonor.coordinates || null,
      lastDonationDate: lastDonationDate || existingDonor.lastDonationDate,
      donationIntervalDays: intervalDays,
      ...(donationDate && donationDate.toISOString() !== existingDonor.lastDonationDate ? {
        donationHistory: [...(existingDonor.donationHistory || []), {
          id: `donation_${uuidv4().slice(0, 10)}`,
          donatedAt: donationDate.toISOString(),
          source: 'external' as const,
          component: 'whole_blood' as const,
        }],
      } : {}),
      verification: {
        ...existingDonor.verification,
        certificateFileName: savedCertFilename || existingDonor.verification.certificateFileName,
        verifiedAt: new Date().toISOString(),
        ...(savedCertFilename ? { expiryDate: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString() } : {}),
        aiReview,
      },
      ...(medicalDetailsChanged ? { eligibilityStatus: 'pending' as const } : {}),
    }));
    (await update<User>('users', req.user!.uid, { donorId: existingDonor.id, role: 'donor', name: cleanName, phone: cleanPhone, ...(cleanEmail ? { email: cleanEmail } : {}) }));
    if (medicalDetailsChanged) {
      for (const match of await filter<Match>('matches', (match) => match.donorId === existingDonor.id && ['pending_alert', 'alerted'].includes(match.status))) {
        await update<Match>('matches', match.id, { status: 'expired' });
      }
    } else if (updated) {
      await expireStaleDonorAlerts(updated);
    }
    return res.status(200).json({ donor: updated || existingDonor });
  }

  const donorId = `donor_${uuidv4().substring(0, 8)}`;
  const certId = savedCertFilename
    ? `LP-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
    : `SCR-REQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newDonor: Donor = {
    id: donorId,
    uid: req.user!.uid,
    fullName: cleanName,
    phone: cleanPhone,
    ...(cleanEmail ? { email: cleanEmail } : {}),
    ...(cleanDob ? { dateOfBirth: cleanDob } : {}),
    state: cleanState,
    district: cleanDistrict,
    city: cleanCity,
    pincode: pincode.trim(),
    aadhaarVerified: false,
    bloodGroup: cleanBloodGroup,
    bloodGroupStatus: isUnknownBlood ? 'unknown' : 'self_reported',
    ...(cleanGender ? { gender: cleanGender } : {}),
    ...(cleanHasDonated ? { hasDonatedBefore: cleanHasDonated } : {}),
    ...(cleanLanguage ? { preferredLanguage: cleanLanguage } : {}),
    ...(cleanContactMethod ? { preferredContactMethod: cleanContactMethod } : {}),
    ...(consentAccepted ? { consentAcceptedAt: new Date().toISOString() } : {}),
    rhType: isUnknownBlood ? 'unknown' : (cleanBloodGroup.includes('-') ? 'negative' : 'positive'),
    bloodComponentEligibility: ['whole_blood'],
    lastDonationDate: lastDonationDate || null,
    donationIntervalDays: intervalDays,
    donationHistory: donationDate ? [{
      id: `donation_${uuidv4().slice(0, 10)}`,
      donatedAt: donationDate.toISOString(),
      source: 'external',
      component: 'whole_blood',
    }] : [],
    hemoglobinLevel: null,
    weight: null,
    // Always require hospital/blood bank medical screening before marking eligible.
    eligibilityStatus: 'pending',
    medicalScreening: { status: 'not_screened' },
    verification: {
      hospitalId: 'pending',
      hospitalName: 'Pending Hospital Screening',
      certificateId: certId,
      verifiedAt: new Date().toISOString(),
      verifiedBy: 'Pending Screening',
      certificateFileName: savedCertFilename,
      aiReview,
      expiryDate: savedCertFilename ? new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString() : '',
    },
    homeLocality: formattedLocality,
    coordinates: normalizedCoords,
    locationSharingEnabled: false,
    preferredRadius: 15,
    availabilityStatus: cleanAvailability,
    preferredContactTime: cleanContactTime,
    receiveCampAnnouncements: cleanCampAnnouncements,
    doNotSendRequests: cleanDoNotSend,
    heroStats: {
      totalEmergencyResponses: 0,
      totalDonations: 0,
      averageResponseTime: 0,
      badges: ['life_pulse_hero'],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  (await insert<Donor>('donors', newDonor));
  (await update<User>('users', req.user!.uid, { donorId: newDonor.id, role: 'donor', name: cleanName, phone: cleanPhone, ...(cleanEmail ? { email: cleanEmail } : {}) }));

  // Send Welcome Email & SMS via Brevo when contact details are present
  sendRegistrationNotification({
    name: cleanName,
    email: cleanEmail || undefined,
    phone: cleanPhone,
    role: 'donor',
    bloodGroup: cleanBloodGroup,
  }).catch((err) => console.warn('[DONOR REGISTRATION NOTIFICATION ERROR]', err.message));
  sendPendingReviewNotification({ name: cleanName, email: cleanEmail || undefined, role: 'donor' })
    .catch((err) => console.warn('[ADMIN DONOR REVIEW NOTIFICATION ERROR]', err.message));

  res.status(201).json({ donor: newDonor });
});

// POST /api/donors/certificate - Upload certificate base64 file for current donor
router.post('/certificate', authenticate, async (req: AuthenticatedRequest, res) => {
  const { fileName, fileData } = req.body;
  if (!fileData) {
    return res.status(400).json({ error: 'fileData (base64) is required' });
  }

  const certificateImage = parseCertificateImage(fileName, fileData);
  if (!certificateImage) return certificateImageError(res);

  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  const savedCertFilename = await storeCertificate(req.user!.uid, `certificate_${Date.now()}`, certificateImage);

  if (donor) {
    const aiReview = await reviewCertificateWithAi({
      file: certificateImage.buffer,
      fileName: fileName || savedCertFilename,
      donorName: donor.fullName,
      bloodGroup: donor.bloodGroup,
      hospitalName: donor.verification?.hospitalName,
    });
    (await update<Donor>('donors', donor.id, {
      verification: {
        ...donor.verification,
        certificateFileName: savedCertFilename,
        verifiedAt: new Date().toISOString(),
        aiReview,
      },
    }));
  }

  res.status(200).json({
    message: 'Certificate uploaded successfully',
    fileName: savedCertFilename,
  });
});

// PUT /api/donors/me/availability or /api/donors/:id/availability - Toggle emergency status
router.put('/me/availability', authenticate, async (req: AuthenticatedRequest, res) => {
  const { availabilityStatus } = req.body;
  if (!['available', 'unavailable', 'emergency_only'].includes(availabilityStatus)) {
    return res.status(400).json({ error: 'Invalid availability status. Must be available, unavailable, or emergency_only' });
  }
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });
  const updated = (await update<Donor>('donors', donor.id, { availabilityStatus }));
  res.json({ message: 'Emergency status updated', donor: updated, availabilityStatus: updated?.availabilityStatus });
});

router.put('/:id/availability', authenticate, async (req: AuthenticatedRequest, res) => {
  const { availabilityStatus } = req.body;
  if (!['available', 'unavailable', 'emergency_only'].includes(availabilityStatus)) {
    return res.status(400).json({ error: 'Invalid availability status' });
  }

  const donor = (await find<Donor>('donors', (d) => d.id === req.params.id));
  if (!donor) return res.status(404).json({ error: 'Donor not found' });
  if (req.user!.role !== 'admin' && donor.uid !== req.user!.uid) return res.status(403).json({ error: 'Forbidden' });
  const updated = (await update<Donor>('donors', req.params.id, { availabilityStatus }));
  res.json({ message: 'Availability updated', donor: updated });
});

// PUT /api/donors/:id/verify - Admin approves or defers donor eligibility
router.put('/:id/verify', authenticate, authorizeRoles('admin'), async (req: AuthenticatedRequest, res) => {
  const { eligibilityStatus, deferralReason, deferralUntil } = req.body;
  if (!['pending', 'eligible', 'temporary_deferral', 'permanent_deferral'].includes(eligibilityStatus)) {
    return res.status(400).json({ error: 'Invalid eligibility status' });
  }

  const patch: Partial<Donor> = {
    eligibilityStatus,
    deferralReason: deferralReason || null,
    deferralUntil: deferralUntil || null,
  };

  const updated = (await update<Donor>('donors', req.params.id, patch));
  if (!updated) return res.status(404).json({ error: 'Donor not found' });
  if (eligibilityStatus !== 'eligible') {
    for (const match of await filter<Match>('matches', (match) => match.donorId === updated.id && ['pending_alert', 'alerted'].includes(match.status))) {
      await update<Match>('matches', match.id, { status: 'expired' });
    }
  }
  (await insert<AuditLog>('auditLogs', { id: `audit_${uuidv4().slice(0, 10)}`, actorUid: req.user!.uid, actorRole: req.user!.role, action: 'donor.eligibility_updated', entityType: 'donor', entityId: updated.id, details: { eligibilityStatus: updated.eligibilityStatus }, createdAt: new Date().toISOString() }));
  res.json({ message: 'Donor eligibility updated', donor: updated });
});

// GET /api/donors/me/alerts - Get emergency matches for current donor
router.get('/me/alerts', authenticate, async (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const donor = (await find<Donor>('donors', (d) => d.uid === user.uid || d.id === user.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });

  const donorMatches = (await filter<Match>('matches', (m) => m.donorId === donor.id));
  const requests = (await readJson<BloodRequest>('bloodRequests'));

  const alerts = donorMatches.filter((match) => ['alerted', 'accepted', 'en_route', 'reached'].includes(match.status) && (match.status !== 'alerted' || Date.parse(match.alertExpiresAt || match.alertedAt || '') > Date.now())).map((match) => {
    const request = requests.find((r) => r.id === match.requestId);
    return {
      match,
      request: request || null,
    };
  });

  res.json(alerts);
});

// POST /api/donors/matches/:matchId/respond - Accept or Decline match
router.post('/matches/:matchId/respond', authenticate, async (req: AuthenticatedRequest, res) => {
  const { response } = req.body; // 'accepted' | 'declined'
  if (!['accepted', 'declined'].includes(response)) {
    return res.status(400).json({ error: 'Response must be accepted or declined' });
  }

  const match = (await find<Match>('matches', (m) => m.id === req.params.matchId));
  if (!match) return res.status(404).json({ error: 'Match record not found' });
  const donor = (await find<Donor>('donors', (d) => d.id === match.donorId));
  if (!donor || (req.user!.role !== 'admin' && donor.uid !== req.user!.uid)) return res.status(403).json({ error: 'This alert belongs to another donor' });
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === match.requestId));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  const acceptedCount = (await filter<Match>('matches', (m) => m.requestId === match.requestId && ['accepted', 'en_route', 'reached', 'donated'].includes(m.status))).length;
  const result = resolveDonorResponse(match, request, response, acceptedCount);
  if (!result.ok) {
    if (result.expire) (await update<Match>('matches', match.id, { status: 'expired' }));
    return res.status(409).json({ error: result.error });
  }
  const updatedMatch = (await update<Match>('matches', match.id, result.matchPatch));
  if (result.requestStatus) (await update<BloodRequest>('bloodRequests', request.id, { status: result.requestStatus }));

  res.json({ message: `Alert ${response}`, match: updatedMatch });
});

// POST /api/donors/matches/:matchId/location - Live GPS coordinates stream from donor
router.post('/matches/:matchId/location', authenticate, async (req: AuthenticatedRequest, res) => {
  const { latitude, longitude } = req.body;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return res.status(400).json({ error: 'Valid latitude and longitude required' });
  }

  const match = (await find<Match>('matches', (m) => m.id === req.params.matchId));
  if (!match) return res.status(404).json({ error: 'Match record not found' });
  const donor = (await find<Donor>('donors', (d) => d.id === match.donorId));
  if (!donor || (req.user!.role !== 'admin' && donor.uid !== req.user!.uid)) return res.status(403).json({ error: 'This tracking session belongs to another donor' });
  if (!['accepted', 'en_route'].includes(match.status)) return res.status(409).json({ error: 'Location sharing is available only after accepting an active request' });
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return res.status(400).json({ error: 'Coordinates are outside valid bounds' });
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === match.requestId));
  if (!request || !['searching', 'matched'].includes(request.status)) return res.status(409).json({ error: 'Request is closed; tracking has stopped' });
  const journey = updateJourney(match, request, { latitude, longitude });
  const updatedMatch = (await update<Match>('matches', match.id, journey.matchPatch));

  res.json({ message: journey.message, match: updatedMatch, trackingActive: journey.trackingActive });
});

router.get('/me/matches/:requestId', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });
  const match = (await find<Match>('matches', (m) => m.requestId === req.params.requestId && m.donorId === donor.id));
  if (!match || !['accepted', 'en_route', 'reached', 'donated'].includes(match.status)) return res.status(404).json({ error: 'Active match not found' });
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === match.requestId));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  res.json({ match, request: { id: request.id, hospitalName: request.hospitalName, hospitalLocation: request.hospitalLocation, status: request.status } });
});

router.put('/me/preferences', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });
  const {
    preferredRadius,
    notificationPreferences,
    homeLocality,
    coordinates,
    gender,
    availabilityStatus,
    doNotSendRequests,
    lastDonationDate,
    preferredContactTime,
    receiveCampAnnouncements,
    preferredLanguage,
    preferredContactMethod,
  } = req.body;
  const patch: Partial<Donor> = {};
  if (gender != null && gender !== '') {
    if (gender !== 'male' && gender !== 'female') return res.status(400).json({ error: 'Choose Male or Female.' });
    patch.gender = gender;
    patch.donationIntervalDays = gender === 'female' ? 120 : 90;
  }
  if (availabilityStatus && ['available', 'unavailable', 'emergency_only'].includes(availabilityStatus)) {
    patch.availabilityStatus = availabilityStatus;
  }
  if (typeof doNotSendRequests === 'boolean') {
    patch.doNotSendRequests = doNotSendRequests;
    if (doNotSendRequests) patch.availabilityStatus = 'unavailable';
  }
  if (preferredContactTime && ['anytime', 'morning', 'afternoon', 'evening'].includes(preferredContactTime)) {
    patch.preferredContactTime = preferredContactTime;
  }
  if (typeof receiveCampAnnouncements === 'boolean') {
    patch.receiveCampAnnouncements = receiveCampAnnouncements;
  }
  if (typeof preferredLanguage === 'string' && preferredLanguage.trim()) {
    patch.preferredLanguage = preferredLanguage.trim().slice(0, 40);
  }
  if (preferredContactMethod && ['whatsapp', 'phone', 'sms'].includes(preferredContactMethod)) {
    patch.preferredContactMethod = preferredContactMethod;
  }
  if (typeof lastDonationDate === 'string' && lastDonationDate) {
    const parsedTime = Date.parse(`${lastDonationDate.slice(0, 10)}T00:00:00.000Z`);
    if (Number.isFinite(parsedTime) && parsedTime <= Date.now()) {
      patch.lastDonationDate = lastDonationDate.slice(0, 10);
    }
  }
  if (preferredRadius != null) patch.preferredRadius = Math.max(5, Math.min(50, Number(preferredRadius) || 15));
  if (homeLocality) patch.homeLocality = String(homeLocality).trim();
  if (coordinates && typeof coordinates.latitude === 'number' && typeof coordinates.longitude === 'number') {
    if (coordinates.latitude >= -90 && coordinates.latitude <= 90 && coordinates.longitude >= -180 && coordinates.longitude <= 180) {
      patch.coordinates = {
        latitude: Math.round(coordinates.latitude * 100000) / 100000,
        longitude: Math.round(coordinates.longitude * 100000) / 100000,
      };
    }
  }
  if (notificationPreferences && typeof notificationPreferences === 'object') {
    patch.notificationPreferences = {
      push: Boolean(notificationPreferences.push),
      sms: Boolean(notificationPreferences.sms),
      email: notificationPreferences.email !== undefined ? Boolean(notificationPreferences.email) : true,
      criticalOnly: Boolean(notificationPreferences.criticalOnly),
    };
  }
  const updated = (await update<Donor>('donors', donor.id, patch));
  if (updated) await expireStaleDonorAlerts(updated);
  res.json({ message: 'Donor preferences updated', donor: updated });
});

router.post('/me/donation-history', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = await find<Donor>('donors', (entry) => entry.uid === req.user!.uid || entry.id === req.user!.donorId);
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });
  const donatedAtInput = typeof req.body?.donatedAt === 'string' ? req.body.donatedAt : '';
  const donatedAtTime = Date.parse(`${donatedAtInput}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(donatedAtInput) || !Number.isFinite(donatedAtTime) || donatedAtTime > Date.now()) {
    return res.status(400).json({ error: 'Choose a valid donation date that is not in the future.' });
  }
  const requestedGender = req.body?.gender;
  if (requestedGender != null && requestedGender !== 'male' && requestedGender !== 'female') return res.status(400).json({ error: 'Choose Male or Female.' });
  const gender = requestedGender || donor.gender;
  const interval = gender === 'female' ? 120 : gender === 'male' ? 90 : donor.donationIntervalDays || 90;
  const component = ['whole_blood', 'RBC', 'platelets', 'plasma'].includes(req.body?.component) ? req.body.component : 'whole_blood';
  const entry = {
    id: `donation_${uuidv4().slice(0, 10)}`,
    donatedAt: new Date(donatedAtTime).toISOString(),
    source: 'external' as const,
    component,
  };
  const donationHistory = (donor.donationHistory || []).some((item) => item.donatedAt.slice(0, 10) === donatedAtInput && item.component === entry.component)
    ? [...(donor.donationHistory || [])]
    : [...(donor.donationHistory || []), entry];
  donationHistory.sort((a, b) => Date.parse(a.donatedAt) - Date.parse(b.donatedAt));
  const mostRecent = donationHistory.at(-1)!;
  const updated = await update<Donor>('donors', donor.id, {
    donationHistory,
    lastDonationDate: mostRecent.donatedAt,
    donationIntervalDays: interval,
    ...(gender ? { gender } : {}),
  });
  if (updated) await expireStaleDonorAlerts(updated);
  return res.status(201).json({ message: 'Donation date saved. The app will use it to estimate your next eligible date.', donor: updated });
});

// POST /api/donors/me/test-notifications - Dispatch a test alert across donor's active channels
router.post('/me/test-notifications', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });

  const prefs = donor.notificationPreferences || {
    push: true,
    sms: true,
    email: true,
    criticalOnly: false,
  };

  const results: any[] = [];
  const testMessage = `[RaktaRun Emergency Broadcast Test]\nHello ${donor.fullName}! Your emergency alert routing is operational.\nPriority: CODE RED (Trauma)\nBase: ${donor.homeLocality || 'Manipal'}\nStatus: Verified Responder`;

  if (prefs.push) {
    results.push({
      channel: 'push',
      recipient: donor.id,
      success: true,
      provider: 'browser_push',
      message: 'In-browser desktop push alert trigger ready',
    });
  }

  if (prefs.sms && donor.phone) {
    const smsRes = await sendSmsAlert(donor.phone, testMessage);
    results.push(smsRes);
  }

  const donorEmail = donor.email || (await find<User>('users', (u) => u.uid === donor.uid))?.email || req.user?.email;
  if (prefs.email !== false && donorEmail) {
    const emailRes = await sendEmailAlert(
      donorEmail,
      donor.fullName,
      `[RaktaRun TEST] Emergency Channel Verification`,
      `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 12px; border: 1px solid #1e293b;">
        <h2 style="color: #f43f5e; margin: 0 0 10px 0;">RaktaRun Emergency Network</h2>
        <p style="font-size: 15px; color: #cbd5e1;">Hello <strong>${donor.fullName}</strong>,</p>
        <p style="font-size: 14px; color: #cbd5e1;">This is a verification test of your emergency email alert channel powered by Brevo.</p>
        <div style="background: #1e293b; padding: 14px; border-radius: 8px; margin: 16px 0; border: 1px solid #334155;">
          <p style="margin: 4px 0; font-size: 13px;"><strong>Status:</strong> Verified Active Responder</p>
          <p style="margin: 4px 0; font-size: 13px;"><strong>Base Locality:</strong> ${donor.homeLocality || 'Manipal'}</p>
          <p style="margin: 4px 0; font-size: 13px;"><strong>Delivery Gateway:</strong> Brevo Transactional SMTP</p>
        </div>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">RaktaRun Emergency Dispatch Network • Udupi & Dakshina Kannada</p>
      </div>`
    );
    results.push(emailRes);
  }

  (await insert<AuditLog>('auditLogs', {
    id: `audit_testnotif_${uuidv4().slice(0, 8)}`,
    actorUid: req.user!.uid,
    actorRole: req.user!.role,
    action: 'donor.notification_channels_tested',
    entityType: 'donor',
    entityId: donor.id,
    details: {
      recipientPhone: donor.phone,
      recipientEmail: donorEmail,
      channelsTested: results.map((r) => `${r.channel}:${r.provider}:${r.success ? 'sent' : 'failed'}`),
    },
    createdAt: new Date().toISOString(),
  }));

  res.json({
    message: 'Test notification dispatches processed',
    recipientPhone: donor.phone,
    recipientEmail: donorEmail,
    preferences: prefs,
    results,
  });
});

router.put('/me/public-hero-consent', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });
  if (typeof req.body.enabled !== 'boolean') return res.status(400).json({ error: 'enabled must be a boolean' });
  const updated = (await update<Donor>('donors', donor.id, { publicHeroConsent: req.body.enabled }));
  res.json({ publicHeroConsent: updated?.publicHeroConsent || false });
});

// GET /api/donors/me/export - Download the donor's own entered profile details as CSV
router.get('/me/export', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found for current user' });
  const csvContent = donorsToCsv([donor]);
  const safeName = (donor.fullName || 'donor').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'donor';
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="raktarun-donor-${safeName}.csv"`);
  res.send(csvContent);
});

// GET /api/donors/me/history - Detailed donation & emergency response log
router.get('/me/history', authenticate, async (req: AuthenticatedRequest, res) => {
  const donor = (await find<Donor>('donors', (d) => d.uid === req.user!.uid || d.id === req.user!.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor profile not found' });

  const matches = (await filter<Match>('matches', (m) => m.donorId === donor.id));
  const requests = (await readJson<BloodRequest>('bloodRequests'));
  const hospitals = (await readJson<Hospital>('hospitals'));

  const realHistory = matches.map((m) => {
    const r = requests.find((req) => req.id === m.requestId);
    const hosp = r ? hospitals.find((h) => h.id === r.hospitalId) : null;
    return {
      id: m.id,
      requestId: m.requestId,
      matchStatus: m.status,
      response: m.response,
      alertedAt: m.alertedAt,
      respondedAt: m.respondedAt,
      donationCompletedAt: m.donationCompletedAt || (m.status === 'donated' ? m.updatedAt : null),
      bloodGroup: r?.bloodGroup || donor.bloodGroup,
      component: r?.component || 'whole_blood',
      urgency: r?.urgency || 'critical',
      hospitalName: r?.hospitalName || hosp?.name || donor.verification?.hospitalName || 'Kasturba Hospital, Manipal',
      hospitalDistrict: hosp?.district || 'Udupi',
      type: 'Emergency Alert Response',
      verifiedBy: donor.verification?.verifiedBy || 'Dr. Anand Kumar',
      certificateId: donor.verification?.certificateId,
    };
  });

  const historyList = [...realHistory];

  for (const entry of donor.donationHistory || []) {
    if (entry.source !== 'external') continue;
    historyList.push({
      id: entry.id,
      requestId: entry.id,
      matchStatus: 'donated',
      response: 'accepted',
      alertedAt: entry.donatedAt,
      respondedAt: entry.donatedAt,
      donationCompletedAt: entry.donatedAt,
      bloodGroup: donor.bloodGroup,
      component: entry.component,
      urgency: 'standard',
      hospitalName: 'Recorded outside RaktaRun',
      hospitalDistrict: '',
      type: 'Self-reported external donation',
      selfReported: true,
      verifiedBy: 'Donor update',
    });
  }

  historyList.sort((a, b) => new Date(b.donationCompletedAt || b.alertedAt || 0).getTime() - new Date(a.donationCompletedAt || a.alertedAt || 0).getTime());

  res.json({
    summary: {
      totalDonations: donor.heroStats?.totalDonations || 0,
      totalEmergencyResponses: donor.heroStats?.totalEmergencyResponses || 0,
      badges: donor.heroStats?.badges || [],
      bloodGroup: donor.bloodGroup,
      certificateId: donor.verification?.certificateId,
      hospitalName: donor.verification?.hospitalName,
      lastDonationDate: donor.lastDonationDate || donor.heroStats?.lastResponseDate,
    },
    history: historyList,
  });
});

export default router;

