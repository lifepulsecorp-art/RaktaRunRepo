import type { Donor } from '../types.js';

function escapeCsvCell(value: unknown): string {
  if (value == null) return '""';
  let str = String(value);
  // Neutralize dangerous formula prefixes (preserve leading '+' for international phone numbers like +91...).
  if (/^[=@\t\r]/.test(str) || (/^-/.test(str) && !/^-\d+(\.\d+)?$/.test(str))) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export const DONOR_EXPORT_HEADERS = [
  'Donor ID',
  'Full Name',
  'Mobile Number',
  'Email',
  'Date of Birth',
  'Blood Group',
  'Blood Group Status',
  'Gender',
  'State',
  'District',
  'City / Town',
  'Home Locality',
  'PIN Code',
  'Donated Before',
  'Last Donation Date',
  'Availability Status',
  'Do Not Send Requests',
  'Preferred Language',
  'Preferred Contact Method',
  'Preferred Contact Time',
  'Camp Announcements',
  'Screening Status',
  'Last Screened Date',
  'Last Screened Hospital',
  'Last Screened By',
  'Last Hemoglobin (g/dL)',
  'Last Weight (kg)',
  'Deferral Reason',
  'Deferral Until',
  'Registered At',
];

export function donorsToCsv(donors: Donor[]): string {
  const rows = donors.map((d) => [
    d.id,
    d.fullName,
    d.phone,
    d.email || '',
    d.dateOfBirth || '',
    d.bloodGroup === 'unknown' ? 'Unknown' : d.bloodGroup,
    d.bloodGroupStatus === 'verified' ? 'Hospital Confirmed' : d.bloodGroupStatus === 'unknown' ? 'Unknown' : 'Self-reported',
    d.gender || '',
    d.state || '',
    d.district || '',
    d.city || '',
    d.homeLocality || '',
    d.pincode || '',
    d.hasDonatedBefore || '',
    d.lastDonationDate ? String(d.lastDonationDate).slice(0, 10) : '',
    d.availabilityStatus || 'available',
    d.doNotSendRequests ? 'Yes' : 'No',
    d.preferredLanguage || '',
    d.preferredContactMethod || '',
    d.preferredContactTime || '',
    d.receiveCampAnnouncements === false ? 'No' : 'Yes',
    d.eligibilityStatus || 'pending',
    d.medicalScreening?.screenedAt ? String(d.medicalScreening.screenedAt).slice(0, 10) : '',
    d.medicalScreening?.hospitalName || '',
    d.medicalScreening?.screenedBy || '',
    d.hemoglobinLevel ?? '',
    d.weight ?? '',
    d.deferralReason || '',
    d.deferralUntil ? String(d.deferralUntil).slice(0, 10) : '',
    d.createdAt ? String(d.createdAt).slice(0, 19).replace('T', ' ') : '',
  ]);
  return [
    DONOR_EXPORT_HEADERS.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');
}
