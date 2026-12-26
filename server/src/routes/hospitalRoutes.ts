import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authenticate, authorizeRoles, AuthenticatedRequest, optionalAuthenticate } from '../middleware/auth.js';
import { readJson, find, filter, insert, update } from '../utils/db.js';
import type { Hospital, BloodRequest, Match, Donor, BloodGroup, BloodComponent, User, AuditLog, BuddyReferral, BuddyConcernCategory } from '../types.js';
import { findCandidates } from '../services/matching.js';
import { completeDonation } from '../services/journey.js';
import { getSystemConfig } from '../services/configService.js';
import { dispatchAlertNotifications, sendRegistrationNotification, sendPendingReviewNotification } from '../services/notificationService.js';
import { donorsToCsv } from '../utils/donorExport.js';

const router = Router();

function publicHospitalDetails(hospital: Hospital) {
  return {
    id: hospital.id,
    name: hospital.name,
    address: hospital.address,
    district: hospital.district,
    coordinates: hospital.coordinates,
    verificationStatus: hospital.verificationStatus,
    bloodBankContact: {
      name: hospital.bloodBankContact?.name || '',
      phone: hospital.bloodBankContact?.phone || '',
    },
  };
}

async function audit(req: AuthenticatedRequest, action: string, entityType: string, entityId: string, details?: Record<string, unknown>) {
  (await insert<AuditLog>('auditLogs', { id: `audit_${uuidv4().slice(0, 10)}`, actorUid: req.user!.uid, actorRole: req.user!.role, action, entityType, entityId, details, createdAt: new Date().toISOString() }));
}

// Hospital accounts see their own record; other users get the public donor directory.
router.get('/', optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  const hospitals = (await readJson<Hospital>('hospitals'));
  if (req.user?.role === 'hospital') {
    return res.json(hospitals.filter((hospital) => hospital.uid === req.user!.uid || hospital.id === req.user!.hospitalId));
  }
  if (req.user?.role === 'admin') return res.json(hospitals);
  return res.json(hospitals.map(publicHospitalDetails));
});

// Hospital accounts can access full details only for their connected record.
router.get('/:id', optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  if (req.user?.role === 'hospital' && hospital.uid !== req.user.uid && hospital.id !== req.user.hospitalId) {
    return res.status(404).json({ error: 'Hospital not found' });
  }
  if (req.user?.role === 'admin' || (req.user?.role === 'hospital' && (hospital.uid === req.user.uid || hospital.id === req.user.hospitalId))) {
    return res.json(hospital);
  }
  return res.json(publicHospitalDetails(hospital));
});

// POST /api/hospitals - Register a hospital
router.post('/', authenticate, async (req: AuthenticatedRequest, res) => {
  const { name, address, district, coordinates, bloodBankContact, licenseNumber, registrationNumber } = req.body;

  if (req.user?.role === 'hospital') {
    const existing = await find<Hospital>('hospitals', (hospital) => hospital.uid === req.user!.uid || hospital.id === req.user!.hospitalId);
    if (existing) return res.status(409).json({ error: 'This hospital account is already connected to a facility.', hospitalId: existing.id });
  }

  if (!name || !address || !district || !coordinates || !bloodBankContact || !licenseNumber) {
    return res.status(400).json({ error: 'Missing required hospital fields' });
  }

  const newHospital: Hospital = {
    id: `hosp_${uuidv4().substring(0, 8)}`,
    uid: req.user?.uid,
    name,
    address,
    district,
    coordinates,
    verificationStatus: 'pending',
    bloodBankContact,
    licenseNumber,
    registrationNumber: registrationNumber || `REG-${Date.now().toString().slice(-4)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  (await insert<Hospital>('hospitals', newHospital));
  sendPendingReviewNotification({
    name: newHospital.bloodBankContact.name || newHospital.name,
    email: req.user?.email,
    role: 'hospital',
    organizationName: newHospital.name,
    facilityType: newHospital.facilityType,
  }).catch((err) => console.warn('[ADMIN HEALTHCARE REVIEW NOTIFICATION ERROR]', err.message));
  res.status(201).json(newHospital);
});

// POST /api/hospitals/register - Self-service registration from public onboarding
router.post('/register', authenticate, async (req: AuthenticatedRequest, res) => {
  if (req.user!.role !== 'hospital') {
    return res.status(403).json({ error: 'Only hospital accounts can submit hospital registration details.' });
  }
  const {
    name,
    facilityType,
    registrationNumber,
    address,
    locality,
    pincode,
    contactPerson,
    bloodBankContact,
    location,
  } = req.body;

  if (!name || !address) {
    return res.status(400).json({ error: 'Hospital name and address are required' });
  }
  if (!location || typeof location.latitude !== 'number' || typeof location.longitude !== 'number'
    || location.latitude < -90 || location.latitude > 90 || location.longitude < -180 || location.longitude > 180) {
    return res.status(400).json({ error: 'Capture a valid facility GPS location before registering.' });
  }
  if (typeof pincode !== 'string' || !/^\d{6}$/.test(pincode.trim())) {
    return res.status(400).json({ error: 'PIN Code must contain exactly 6 digits.' });
  }

  // Check if hospital already exists for this UID
  let existing = (await find<Hospital>('hospitals', (h) => h.uid === req.user!.uid));
  if (req.user!.hospitalId && existing?.id !== req.user!.hospitalId) {
    return res.status(409).json({ error: 'Your account is already connected to a different hospital.' });
  }
  if (existing) {
    const updated = (await update<Hospital>('hospitals', existing.id, {
      name,
      facilityType: facilityType === 'blood-bank' ? 'blood-bank' : 'hospital',
      registrationNumber: registrationNumber || existing.registrationNumber,
      address: `${address}, ${locality || ''} - ${pincode || ''}`.trim(),
      district: locality?.toLowerCase().includes('mangal') ? 'Dakshina Kannada' : 'Udupi',
      coordinates: {
        latitude: Math.round(location.latitude * 100000) / 100000,
        longitude: Math.round(location.longitude * 100000) / 100000,
      },
      bloodBankContact: {
        name: bloodBankContact?.name || contactPerson?.name || existing.bloodBankContact.name,
        phone: bloodBankContact?.phone || contactPerson?.phone || existing.bloodBankContact.phone,
        email: req.user!.email || existing.bloodBankContact.email,
      },
    }));
    (await update<User>('users', req.user!.uid, { hospitalId: existing.id, role: 'hospital', name }));
    sendPendingReviewNotification({ name, email: req.user?.email, role: 'hospital', organizationName: name, facilityType })
      .catch((err) => console.warn('[ADMIN HEALTHCARE REVIEW NOTIFICATION ERROR]', err.message));
    return res.status(200).json({ hospital: updated || existing });
  }

  const hospitalId = `hosp_${uuidv4().substring(0, 8)}`;
  const district = locality?.toLowerCase().includes('mangal') ? 'Dakshina Kannada' : 'Udupi';

  const newHospital: Hospital = {
    id: hospitalId,
    uid: req.user!.uid,
    name,
    facilityType: facilityType === 'blood-bank' ? 'blood-bank' : 'hospital',
    address: `${address}, ${locality || ''} ${pincode ? '- ' + pincode : ''}`.trim(),
    district,
    coordinates: {
      latitude: Math.round(location.latitude * 100000) / 100000,
      longitude: Math.round(location.longitude * 100000) / 100000,
    },
    verificationStatus: 'pending',
    bloodBankContact: {
      name: bloodBankContact?.name || contactPerson?.name || 'Blood Bank In-Charge',
      phone: bloodBankContact?.phone || contactPerson?.phone || '',
      email: req.user!.email || '',
    },
    licenseNumber: registrationNumber || `LIC-${Date.now().toString().slice(-4)}`,
    registrationNumber: registrationNumber || `REG-${Date.now().toString().slice(-4)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  (await insert<Hospital>('hospitals', newHospital));
  (await update<User>('users', req.user!.uid, { hospitalId: newHospital.id, role: 'hospital', name }));

  sendRegistrationNotification({
    name: newHospital.bloodBankContact.name || name,
    email: newHospital.bloodBankContact.email || req.user!.email,
    phone: newHospital.bloodBankContact.phone,
    role: 'hospital',
    hospitalName: name,
  }).catch((err) => console.warn('[HOSPITAL REGISTRATION NOTIFICATION ERROR]', err.message));
  sendPendingReviewNotification({ name, email: req.user?.email, role: 'hospital', organizationName: name, facilityType })
    .catch((err) => console.warn('[ADMIN HEALTHCARE REVIEW NOTIFICATION ERROR]', err.message));

  res.status(201).json({ hospital: newHospital });
});

// PUT /api/hospitals/:id - Update hospital profile
router.put('/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });

  // Only allow admin or the hospital themselves
  if (req.user?.role !== 'admin' && req.user?.uid !== hospital.uid && req.user?.hospitalId !== hospital.id) {
    return res.status(403).json({ error: 'Forbidden: Cannot update this hospital' });
  }

  const { name, address, district, coordinates, bloodBankContact, licenseNumber, registrationNumber } = req.body;
  const patch: Partial<Hospital> = {};
  if (name) patch.name = name;
  if (address) patch.address = address;
  if (district) patch.district = district;
  if (coordinates) patch.coordinates = coordinates;
  if (bloodBankContact) patch.bloodBankContact = bloodBankContact;
  if (licenseNumber) patch.licenseNumber = licenseNumber;
  if (registrationNumber) patch.registrationNumber = registrationNumber;

  const updated = (await update<Hospital>('hospitals', hospital.id, patch));
  if (hospital.uid) {
    const userPatch: Partial<User> = {};
    if (name) userPatch.name = String(name).trim();
    if (bloodBankContact?.phone) userPatch.phone = String(bloodBankContact.phone).trim();
    if (Object.keys(userPatch).length) (await update<User>('users', hospital.uid, userPatch));
  }
  res.json({ message: 'Hospital profile updated', hospital: updated });
});

// PUT /api/hospitals/:id/verify - Admin verifies hospital
router.put('/:id/verify', authenticate, authorizeRoles('admin'), async (req: AuthenticatedRequest, res) => {
  const { status } = req.body; // 'verified' | 'rejected'
  const updated = (await update<Hospital>('hospitals', req.params.id, {
    verificationStatus: status || 'verified',
    verifiedBy: req.user?.uid,
    verifiedAt: new Date().toISOString(),
  }));

  if (!updated) return res.status(404).json({ error: 'Hospital not found' });
  (await insert<AuditLog>('auditLogs', { id: `audit_${uuidv4().slice(0, 10)}`, actorUid: req.user!.uid, actorRole: req.user!.role, action: 'hospital.accreditation_updated', entityType: 'hospital', entityId: updated.id, details: { status: updated.verificationStatus }, createdAt: new Date().toISOString() }));
  res.json({ message: 'Hospital verification updated', hospital: updated });
});

// PUT /api/hospitals/:id/donors/:donorId/screening - Update donor eligibility after medical screening
router.put('/:id/donors/:donorId/screening', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  if (req.user!.role !== 'admin' && hospital.uid !== req.user!.uid && req.user!.hospitalId !== hospital.id) {
    return res.status(403).json({ error: 'Forbidden: cannot update screening for this hospital' });
  }
  if (req.user!.role === 'hospital' && hospital.verificationStatus !== 'verified') {
    return res.status(403).json({ error: 'Hospital accreditation must be verified before updating donor screening' });
  }

  const donor = (await find<Donor>('donors', (d) => d.id === req.params.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor not found' });

  const {
    eligibilityStatus,
    bloodGroup,
    hemoglobinLevel,
    weight,
    deferralReason,
    deferralUntil,
    notes,
    screenedBy,
  } = req.body || {};

  if (!['pending', 'eligible', 'temporary_deferral', 'permanent_deferral'].includes(eligibilityStatus)) {
    return res.status(400).json({ error: 'Choose a valid screening eligibility status.' });
  }

  const validGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  const confirmedGroup = typeof bloodGroup === 'string' && validGroups.includes(bloodGroup as BloodGroup)
    ? (bloodGroup as BloodGroup)
    : undefined;
  const parsedHb = hemoglobinLevel != null && hemoglobinLevel !== '' ? Number(hemoglobinLevel) : undefined;
  const parsedWeight = weight != null && weight !== '' ? Number(weight) : undefined;
  const screenedAt = new Date().toISOString();
  const officerName = typeof screenedBy === 'string' && screenedBy.trim()
    ? screenedBy.trim().slice(0, 100)
    : (hospital.bloodBankContact?.name || req.user!.name || 'Medical Officer');

  const screeningStatus = eligibilityStatus === 'eligible'
    ? 'cleared'
    : eligibilityStatus === 'temporary_deferral'
      ? 'temporarily_deferred'
      : eligibilityStatus === 'permanent_deferral'
        ? 'permanently_deferred'
        : 'not_screened';

  const patch: Partial<Donor> = {
    eligibilityStatus,
    deferralReason: eligibilityStatus === 'eligible' ? null : (deferralReason || null),
    deferralUntil: eligibilityStatus === 'temporary_deferral' ? (deferralUntil || null) : null,
    ...(confirmedGroup ? {
      bloodGroup: confirmedGroup,
      bloodGroupStatus: 'verified' as const,
      rhType: confirmedGroup.endsWith('-') ? 'negative' as const : 'positive' as const,
    } : {}),
    ...(parsedHb != null && Number.isFinite(parsedHb) ? { hemoglobinLevel: parsedHb } : {}),
    ...(parsedWeight != null && Number.isFinite(parsedWeight) ? { weight: parsedWeight } : {}),
    medicalScreening: {
      status: screeningStatus,
      hemoglobinLevel: parsedHb != null && Number.isFinite(parsedHb) ? parsedHb : donor.hemoglobinLevel ?? null,
      weight: parsedWeight != null && Number.isFinite(parsedWeight) ? parsedWeight : donor.weight ?? null,
      ...(confirmedGroup ? { bloodGroupConfirmed: confirmedGroup } : {}),
      notes: typeof notes === 'string' ? notes.trim().slice(0, 500) : undefined,
      screenedAt,
      screenedBy: officerName,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      deferralUntil: eligibilityStatus === 'temporary_deferral' ? (deferralUntil || null) : null,
    },
    verification: {
      ...donor.verification,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      verifiedBy: officerName,
      verifiedAt: screenedAt,
      ...(eligibilityStatus === 'eligible' ? {
        expiryDate: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
      } : {}),
    },
  };

  const updated = (await update<Donor>('donors', donor.id, patch));
  if (eligibilityStatus !== 'eligible') {
    for (const match of await filter<Match>('matches', (m) => m.donorId === donor.id && ['pending_alert', 'alerted'].includes(m.status))) {
      await update<Match>('matches', match.id, { status: 'expired' });
    }
  }

  await audit(req, 'donor.medical_screening_updated', 'donor', donor.id, {
    hospitalId: hospital.id,
    eligibilityStatus,
    bloodGroupConfirmed: confirmedGroup || null,
    hemoglobinLevel: parsedHb ?? null,
  });

  res.json({
    message: 'Donor medical screening updated.',
    donor: updated,
  });
});

// GET /api/hospitals/:id/donors/export - Download blood bank copy of donor profiles (CSV)
router.get('/:id/donors/export', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  if (req.user!.role !== 'admin' && hospital.uid !== req.user!.uid && req.user!.hospitalId !== hospital.id) {
    return res.status(403).json({ error: 'Forbidden: cannot export donor profiles for this facility' });
  }
  if (req.user!.role === 'hospital' && hospital.verificationStatus !== 'verified') {
    return res.status(403).json({ error: 'Your facility must be verified before downloading the blood bank copy of donor profiles.' });
  }
  const donors = (await readJson<Donor>('donors'))
    .sort((a, b) => Date.parse(b.createdAt || '') - Date.parse(a.createdAt || ''));
  const csvContent = donorsToCsv(donors);
  await audit(req, 'donor_profiles.exported_by_blood_bank', 'hospital', hospital.id, { count: donors.length });
  const dateStamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="raktarun-blood-bank-donors-${dateStamp}.csv"`);
  res.send(csvContent);
});

// GET /api/hospitals/:id/requests - List requests for this hospital
router.get('/:id/requests', authenticate, async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  if (req.user!.role !== 'admin' && hospital.uid !== req.user!.uid && req.user!.hospitalId !== hospital.id) return res.status(403).json({ error: 'Forbidden' });
  const requests = (await filter<BloodRequest>('bloodRequests', (r) => r.hospitalId === req.params.id));
  res.json(requests);
});

// POST /api/hospitals/:id/requests - Create emergency blood request & trigger matching
router.post('/:id/requests', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  if (req.user!.role !== 'admin' && hospital.uid !== req.user!.uid && req.user!.hospitalId !== hospital.id) return res.status(403).json({ error: 'Forbidden: cannot dispatch for this hospital' });
  if (hospital.verificationStatus !== 'verified') return res.status(403).json({ error: 'Hospital accreditation must be verified before dispatch' });

  const { bloodGroup, component, unitsRequired, urgency, radiusKm, patientInfo, contactPerson, requiredBy } = req.body;

  const validGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  const validComponents: BloodComponent[] = ['whole_blood', 'RBC', 'platelets', 'plasma'];
  if (!validGroups.includes(bloodGroup) || !Number.isInteger(Number(unitsRequired)) || Number(unitsRequired) < 1 || Number(unitsRequired) > 10) {
    return res.status(400).json({ error: 'Choose a valid blood group and request between 1 and 10 units' });
  }
  if (component && !validComponents.includes(component)) return res.status(400).json({ error: 'Invalid blood component' });
  if (urgency && !['critical', 'urgent', 'standard'].includes(urgency)) return res.status(400).json({ error: 'Invalid urgency' });

  const requestId = `req_${uuidv4().substring(0, 8)}`;
  const searchRadius = Math.min(50, Math.max(5, Number(radiusKm) || 25));

  const newRequest: BloodRequest = {
    id: requestId,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    hospitalLocation: hospital.coordinates,
    patientInfo: patientInfo || {},
    bloodGroup,
    component: component || 'whole_blood',
    unitsRequired: Number(unitsRequired) || 1,
    urgency: urgency || 'critical',
    requiredBy: requiredBy || new Date(Date.now() + 1000 * 3600 * 4).toISOString(),
    radiusKm: searchRadius,
    status: 'searching',
    escalationLevel: 0,
    lastEscalatedAt: null,
    createdBy: req.user!.uid,
    contactPerson: contactPerson || hospital.bloodBankContact,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  (await insert<BloodRequest>('bloodRequests', newRequest));

  const candidates = findCandidates(newRequest, (await readJson<Donor>('donors')));
  const topMatches = candidates.slice(0, newRequest.unitsRequired * 5);
  const createdMatches: Match[] = [];
  const config = await getSystemConfig();
  for (const [index, c] of topMatches.entries()) {
      const match: Match = {
        id: `match_${uuidv4().substring(0, 8)}`,
        requestId,
        donorId: c.donor.id,
        distance: c.distance,
        score: c.score,
        rank: index + 1,
        status: 'alerted',
        alertedAt: new Date().toISOString(),
        respondedAt: null,
        response: null,
        alertExpiresAt: new Date(Date.now() + config.alertTimeoutSeconds * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      (await insert<Match>('matches', match));
      createdMatches.push(match);
      await dispatchAlertNotifications(c.donor, newRequest, match).catch((err) => {
        console.warn(`[NOTIF DISPATCH ERROR] donor ${c.donor.id}:`, err);
      });
  }

  await audit(req, 'request.dispatched', 'bloodRequest', requestId, { matchedCount: createdMatches.length, radiusKm: searchRadius });

  res.status(201).json({
    request: newRequest,
    matchedCount: createdMatches.length,
    matches: createdMatches,
  });
});

// GET /api/hospitals/:id/requests/:requestId/matches - Get matches for a request
router.get('/:id/requests/:requestId/matches', authenticate, async (req, res) => {
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === req.params.requestId && r.hospitalId === req.params.id));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === request.hospitalId));
  const authReq = req as AuthenticatedRequest;
  if (authReq.user!.role !== 'admin' && authReq.user!.uid !== hospital?.uid && authReq.user!.hospitalId !== hospital?.id) return res.status(403).json({ error: 'Forbidden' });
  const matches = (await filter<Match>('matches', (m) => m.requestId === req.params.requestId));
  const donors = (await readJson<Donor>('donors'));

  const detailedMatches = matches.map((m) => {
    const donor = donors.find((d) => d.id === m.donorId);
    return {
      ...m,
      donor: donor
        ? {
            id: donor.id,
            fullName: donor.fullName,
            bloodGroup: donor.bloodGroup,
            homeLocality: donor.homeLocality,
            heroStats: donor.heroStats,
            verification: donor.verification,
          }
        : null,
    };
  });

  res.json(detailedMatches);
});

// Hospital teams can review no-signup buddy interests for their own requests.
router.get('/:id/requests/:requestId/buddy-referrals', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const request = (await find<BloodRequest>('bloodRequests', (item) => item.id === req.params.requestId && item.hospitalId === req.params.id));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  const hospital = (await find<Hospital>('hospitals', (item) => item.id === request.hospitalId));
  if (req.user!.role !== 'admin' && hospital?.uid !== req.user!.uid && req.user!.hospitalId !== hospital?.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const referrals = (await filter<BuddyReferral>('buddyReferrals', (lead) => lead.requestId === request.id))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  res.json(referrals);
});

// Reports are limited to operational concerns; do not submit diagnoses or private medical details.
router.post('/:id/buddy-referrals/:referralId/report', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const referral = (await find<BuddyReferral>('buddyReferrals', (lead) => lead.id === req.params.referralId));
  if (!referral) return res.status(404).json({ error: 'Buddy referral not found' });
  const request = (await find<BloodRequest>('bloodRequests', (item) => item.id === referral.requestId && item.hospitalId === req.params.id));
  if (!request) return res.status(404).json({ error: 'Referral is not associated with this hospital request' });
  const hospital = (await find<Hospital>('hospitals', (item) => item.id === request.hospitalId));
  if (req.user!.role !== 'admin' && hospital?.uid !== req.user!.uid && req.user!.hospitalId !== hospital?.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (referral.hospitalReport) return res.status(409).json({ error: 'A report has already been submitted for this referral.' });

  const validCategories: BuddyConcernCategory[] = ['certificate_unavailable', 'identity_not_verified', 'not_available', 'screening_concern', 'other'];
  const category = req.body?.category as BuddyConcernCategory;
  if (!validCategories.includes(category)) return res.status(400).json({ error: 'Choose a valid report category.' });
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 240) : '';
  const updated = (await update<BuddyReferral>('buddyReferrals', referral.id, {
    status: 'reported',
    hospitalReport: {
      id: `buddy_report_${uuidv4().slice(0, 10)}`,
      hospitalId: hospital?.id || req.params.id,
      actorUid: req.user!.uid,
      category,
      notes: notes || undefined,
      reportedAt: new Date().toISOString(),
    },
  }));
  const referrer = (await find<User>('users', (user) => user.uid === referral.referrerUid));
  if (referrer && referrer.trustStatus !== 'flagged') (await update<User>('users', referrer.uid, { trustStatus: 'under_review' }));
  await audit(req, 'buddy_referral.hospital_reported', 'buddyReferral', referral.id, { category, requestId: request.id });
  res.status(201).json({ message: 'Report sent to RaktaRun administrators for review.', referral: updated });
});

router.post('/:id/requests/:requestId/cancel', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === req.params.requestId && r.hospitalId === req.params.id));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === request.hospitalId));
  if (req.user!.role !== 'admin' && req.user!.uid !== hospital?.uid && req.user!.hospitalId !== hospital?.id) return res.status(403).json({ error: 'Forbidden' });
  if (['fulfilled', 'cancelled'].includes(request.status)) return res.status(409).json({ error: 'Request is already closed' });
  (await update<BloodRequest>('bloodRequests', request.id, { status: 'cancelled' }));
  for (const match of (await readJson<Match>('matches')).filter((m) => m.requestId === request.id && !['donated', 'reached'].includes(m.status))) {
    await update<Match>('matches', match.id, { status: 'cancelled', donorCurrentLocation: null, etaSeconds: null, distanceRemaining: null });
  }
  await audit(req, 'request.cancelled', 'bloodRequest', request.id);
  res.json({ message: 'Request cancelled' });
});

router.post('/:id/requests/:requestId/matches/:matchId/complete', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === req.params.requestId && r.hospitalId === req.params.id));
  const hospital = request && (await find<Hospital>('hospitals', (h) => h.id === request.hospitalId));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (req.user!.role !== 'admin' && req.user!.uid !== hospital?.uid && req.user!.hospitalId !== hospital?.id) return res.status(403).json({ error: 'Forbidden' });
  const match = (await find<Match>('matches', (m) => m.id === req.params.matchId && m.requestId === request.id));
  if (!match || !['accepted', 'en_route', 'reached'].includes(match.status)) return res.status(409).json({ error: 'Only an accepted donor can be marked as donated' });
  const donor = (await find<Donor>('donors', (d) => d.id === match.donorId));
  if (!donor) return res.status(404).json({ error: 'Donor not found' });
  const completion = completeDonation(match, donor, request.component);
  const updated = (await update<Match>('matches', match.id, completion.matchPatch));
  (await update<Donor>('donors', donor.id, completion.donorPatch));
  // Remove any other open alerts immediately; new requests are also filtered by lastDonationDate.
  for (const pending of await filter<Match>('matches', (entry) => entry.donorId === donor.id
    && entry.id !== match.id && ['pending_alert', 'alerted'].includes(entry.status))) {
    await update<Match>('matches', pending.id, {
      status: 'expired',
      donorCurrentLocation: null,
      etaSeconds: null,
      distanceRemaining: null,
    });
  }
  const stillNeeded = (await filter<Match>('matches', (m) => m.requestId === request.id && m.status === 'donated')).length;
  if (stillNeeded >= request.unitsRequired) (await update<BloodRequest>('bloodRequests', request.id, { status: 'fulfilled' }));
  await audit(req, 'donation.completed', 'match', match.id, { requestId: request.id });
  res.json({ message: 'Donation marked complete; donor record updated and other open alerts expired', match: updated });
});

router.post('/:id/requests/:requestId/unfulfilled', authenticate, authorizeRoles('hospital', 'admin'), async (req: AuthenticatedRequest, res) => {
  const { reason } = req.body;
  const request = (await find<BloodRequest>('bloodRequests', (r) => r.id === req.params.requestId && r.hospitalId === req.params.id));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === request.hospitalId));
  if (req.user!.role !== 'admin' && req.user!.uid !== hospital?.uid && req.user!.hospitalId !== hospital?.id) return res.status(403).json({ error: 'Forbidden' });
  if (['fulfilled', 'cancelled', 'unfulfilled'].includes(request.status)) return res.status(409).json({ error: 'Request is already closed' });
  (await update<BloodRequest>('bloodRequests', request.id, { status: 'unfulfilled' }));
  for (const match of (await readJson<Match>('matches')).filter((m) => m.requestId === request.id && m.status !== 'donated')) {
    await update<Match>('matches', match.id, { status: 'expired', donorCurrentLocation: null, etaSeconds: null, distanceRemaining: null });
  }
  await audit(req, 'request.unfulfilled', 'bloodRequest', request.id, { reason: reason || 'Donor quota not met within time window' });
  res.json({ message: 'Request recorded as unfulfilled', status: 'unfulfilled' });
});

// GET /api/hospitals/:id/history - Hospital dispatch & fulfillment history
router.get('/:id/history', authenticate, async (req: AuthenticatedRequest, res) => {
  const hospital = (await find<Hospital>('hospitals', (h) => h.id === req.params.id));
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  if (req.user!.role !== 'admin' && hospital.uid !== req.user!.uid && req.user!.hospitalId !== hospital.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const requests = (await filter<BloodRequest>('bloodRequests', (r) => r.hospitalId === hospital.id));
  const matches = (await readJson<Match>('matches'));
  const donors = (await readJson<Donor>('donors'));

  const history = requests.map((r) => {
    const reqMatches = matches.filter((m) => m.requestId === r.id);
    const donatedMatches = reqMatches.filter((m) => m.status === 'donated');
    const acceptedMatches = reqMatches.filter((m) => ['accepted', 'en_route', 'reached', 'donated'].includes(m.status));

    return {
      ...r,
      totalAlerted: reqMatches.length,
      totalAccepted: acceptedMatches.length,
      totalDonated: donatedMatches.length,
      donors: donatedMatches.map((m) => {
        const d = donors.find((donor) => donor.id === m.donorId);
        return {
          matchId: m.id,
          donorId: m.donorId,
          fullName: d?.fullName || 'Verified Donor',
          bloodGroup: d?.bloodGroup,
          donatedAt: m.donationCompletedAt || m.updatedAt,
        };
      }),
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalFulfilled = history.filter((r) => r.status === 'fulfilled').length;
  const totalUnitsCollected = history.reduce((sum, r) => sum + r.totalDonated, 0);

  res.json({
    summary: {
      hospitalName: hospital.name,
      district: hospital.district,
      totalRequests: history.length,
      totalFulfilled,
      totalUnitsCollected,
      activeRequests: history.filter((r) => ['searching', 'matched'].includes(r.status)).length,
    },
    history,
  });
});

export default router;

