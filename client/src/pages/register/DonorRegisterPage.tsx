import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { RaktaRunLogo } from '../../components/RaktaRunLogo';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { getEmailValidationMessage } from '../../utils/emailValidation';
import { getPasswordPolicyError, PASSWORD_POLICY_MESSAGE } from '../../utils/passwordPolicy';
import { COUNTRY_CALLING_CODES } from '../../utils/countryCallingCodes';
import {
  Building2,
  Phone,
  MapPin,
  X,
  FileQuestion,
  ShieldCheck,
  Info,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  LocateFixed,
  User,
  Droplets,
  Calendar,
  Globe,
  MessageSquare,
  Save,
  Users,
  FileText,
  Lock,
  Mail,
  Download,
} from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LANGUAGES = ['English', 'Kannada', 'Tulu', 'Konkani', 'Hindi', 'Malayalam'];
const STATES = ['Karnataka', 'Kerala', 'Goa', 'Maharashtra', 'Tamil Nadu', 'Other'];
const KARNATAKA_DISTRICTS = ['Dakshina Kannada', 'Udupi', 'Uttara Kannada', 'Bengaluru Urban', 'Mysuru', 'Shivamogga', 'Other'];

const DEFAULT_HOSPITALS = [
  {
    id: 'hosp_manipal_01',
    name: 'Kasturba Hospital, Manipal',
    address: 'Tiger Circle, Madhav Nagar, Manipal, Karnataka 576104',
    district: 'Udupi',
    phone: '+918202922761',
    contactPerson: 'Dr. Anand Kumar (Blood Bank Officer)',
    timing: '24/7 Transfusion Medicine & Screening Desk',
  },
  {
    id: 'hosp_aj_02',
    name: 'AJ Hospital & Research Centre',
    address: 'Kuntikana, Mangaluru, Karnataka 575004',
    district: 'Dakshina Kannada',
    phone: '+918242225533',
    contactPerson: 'Dr. Pradeep Nayak (Blood Bank Department)',
    timing: '24/7 Blood Bank & Donor Health Station',
  },
  {
    id: 'hosp_udupi_dist_03',
    name: 'District Government Hospital, Udupi',
    address: 'Court Road, Udupi, Karnataka 576101',
    district: 'Udupi',
    phone: '+918202520555',
    contactPerson: 'Blood Bank Officer',
    timing: '8:00 AM - 6:00 PM (Emergency 24/7)',
  },
  {
    id: 'hosp_father_muller_04',
    name: 'Father Muller Medical College Hospital',
    address: 'Father Muller Road, Kankanady, Mangaluru, Karnataka 575002',
    district: 'Dakshina Kannada',
    phone: '+918242238000',
    contactPerson: 'Transfusion Unit Incharge',
    timing: '24/7 Transfusion Medicine Services',
  },
];

const inputClass = 'w-full rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition shadow-sm';

export default function DonorRegisterPage() {
  const { role, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const errorRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [phoneCountry, setPhoneCountry] = useState('IN');
  const [showHospitalModal, setShowHospitalModal] = useState(false);
  const [hospitalList, setHospitalList] = useState(DEFAULT_HOSPITALS);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    dateOfBirth: '',
    password: '',
    bloodGroup: '',
    unknownBloodGroup: false,
    state: 'Karnataka',
    district: 'Dakshina Kannada',
    city: 'Mangaluru',
    homeLocality: '',
    pincode: '',
    latitude: null as number | null,
    longitude: null as number | null,
    hasDonatedBefore: 'yes' as 'yes' | 'no' | 'not_sure',
    lastDonationDate: '',
    preferredLanguage: 'English',
    preferredContactMethod: 'whatsapp' as 'whatsapp' | 'phone' | 'sms',
    availabilityChoice: 'available' as 'available' | 'temp_unavailable' | 'do_not_send',
    preferredContactTime: 'anytime' as 'anytime' | 'morning' | 'afternoon' | 'evening',
    receiveCampAnnouncements: true,
    consentAccepted: false,
  });

  // Step 2: Complete Your Donor Profile state
  const [profilePrefs, setProfilePrefs] = useState({
    availabilityChoice: 'available' as 'available' | 'temp_unavailable' | 'do_not_send',
    lastDonationDate: '',
    preferredContactTime: 'anytime' as 'anytime' | 'morning' | 'afternoon' | 'evening',
    receiveCampAnnouncements: true,
  });

  useEffect(() => {
    api.get('/hospitals')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setHospitalList(res.data.map((h: any) => ({
            id: h.id,
            name: h.name,
            address: h.address || 'Karnataka',
            district: h.district || 'Udupi',
            phone: h.bloodBankContact?.phone || h.phone || '+918202922761',
            contactPerson: h.bloodBankContact?.name || 'Blood Bank Officer',
            timing: 'Authorized RaktaRun Screening Station',
          })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [error]);

  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [k]: v }));
  };

  const selectedCallingCode = COUNTRY_CALLING_CODES.find((country) => country.region === phoneCountry)?.callingCode || '91';
  const maxNationalNumberLength = 15 - selectedCallingCode.length;

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice('This device does not support GPS location. You can still register without GPS access.');
      return;
    }
    setLocating(true);
    setLocationNotice('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({ ...current, latitude: coords.latitude, longitude: coords.longitude }));
        setLocationNotice('Location captured for nearby donor matching.');
        setLocating(false);
      },
      () => {
        setLocationNotice('Could not access GPS. You can continue registering without GPS access.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const [downloadingCopy, setDownloadingCopy] = useState(false);

  const downloadEnteredDetails = async () => {
    setDownloadingCopy(true);
    try {
      const { data } = await api.get('/donors/me/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `raktarun-donor-details-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setError('Could not download your details copy right now.');
    } finally {
      setDownloadingCopy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanFullName = form.fullName.trim();
    const cleanPhoneDigits = form.phone.replace(/\D/g, '');
    const cleanEmail = form.email.trim();
    const cleanPincode = form.pincode.trim();

    if (!cleanFullName) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhoneDigits.length < 7) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (cleanEmail) {
      const emailValidationError = getEmailValidationMessage(cleanEmail);
      if (emailValidationError) {
        setEmailError(emailValidationError);
        setError(emailValidationError);
        return;
      }
    }
    setEmailError('');

    if (!form.dateOfBirth) {
      setError('Please select your date of birth.');
      return;
    }

    const passwordError = getPasswordPolicyError(form.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (!form.unknownBloodGroup && !form.bloodGroup) {
      setError('Please select your blood group or check "I don\'t know".');
      return;
    }

    if (!/^\d{6}$/.test(cleanPincode)) {
      setError('PIN code must contain exactly 6 digits.');
      return;
    }

    if (!form.consentAccepted) {
      setError('Please accept the consent and declaration to complete registration.');
      return;
    }

    const formattedPhone = `+${selectedCallingCode}${cleanPhoneDigits}`;

    try {
      setLoading(true);
      const authRes = await api.post('/auth/register', {
        phone: formattedPhone,
        email: cleanEmail || undefined,
        password: form.password,
        role: 'donor',
        displayName: cleanFullName,
      });

      const token = authRes.data?.token;
      if (token) {
        localStorage.setItem('lifepulse_token', token);
      }

      await api.post('/donors/register', {
        fullName: cleanFullName,
        phone: formattedPhone,
        email: cleanEmail || undefined,
        dateOfBirth: form.dateOfBirth,
        bloodGroup: form.unknownBloodGroup ? 'unknown' : form.bloodGroup,
        state: form.state,
        district: form.district,
        city: form.city.trim(),
        homeLocality: form.homeLocality.trim(),
        pincode: cleanPincode,
        hasDonatedBefore: form.hasDonatedBefore,
        lastDonationDate: form.lastDonationDate || null,
        preferredLanguage: form.preferredLanguage || undefined,
        preferredContactMethod: form.preferredContactMethod,
        availabilityStatus: form.availabilityChoice === 'available' ? 'available' : 'unavailable',
        doNotSendRequests: form.availabilityChoice === 'do_not_send',
        preferredContactTime: form.preferredContactTime,
        receiveCampAnnouncements: form.receiveCampAnnouncements,
        consentAccepted: form.consentAccepted,
        coordinates: form.latitude != null && form.longitude != null
          ? { latitude: form.latitude, longitude: form.longitude }
          : null,
      });

      await refreshProfile();
      setProfilePrefs({
        availabilityChoice: form.availabilityChoice,
        lastDonationDate: form.lastDonationDate || '',
        preferredContactTime: form.preferredContactTime,
        receiveCampAnnouncements: form.receiveCampAnnouncements,
      });
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Donor registration error:', err);
      const message = err.response?.data?.error || err.message || 'Registration failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfilePrefs = async () => {
    setLoading(true);
    setError('');
    try {
      const availabilityStatus = profilePrefs.availabilityChoice === 'available' ? 'available' : 'unavailable';
      await api.put('/donors/me/preferences', {
        availabilityStatus,
        doNotSendRequests: profilePrefs.availabilityChoice === 'do_not_send',
        lastDonationDate: profilePrefs.lastDonationDate || undefined,
        preferredContactTime: profilePrefs.preferredContactTime,
        receiveCampAnnouncements: profilePrefs.receiveCampAnnouncements,
      });
      await refreshProfile();
      navigate('/donor', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not save donor profile preferences.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Complete Your Donor Profile
  if (step === 2) {
    return (
      <div className="min-h-screen min-w-0 overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 transition-colors duration-200">
        <div className="mx-auto w-full max-w-xl flex items-center justify-between py-2">
          <RaktaRunLogo size="nav" />
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> Account registered
            </span>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto w-full max-w-xl my-4">
          <Card className="p-5 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-start gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-500/25 text-rose-600 dark:text-rose-400">
                <Droplets className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Complete Your Donor Profile
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Help hospitals coordinate with you more effectively.
                </p>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-center gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-800 dark:text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Donor availability */}
            <div className="space-y-2.5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Users className="h-4 w-4 text-rose-500" /> Donor availability
              </h2>
              <div className="space-y-2">
                {[
                  { id: 'available', label: 'Available for blood donation requests' },
                  { id: 'temp_unavailable', label: 'Temporarily unavailable' },
                  { id: 'do_not_send', label: 'Do not send requests' },
                ].map((opt) => {
                  const selected = profilePrefs.availabilityChoice === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm cursor-pointer transition ${
                        selected
                          ? 'border-rose-500/70 bg-rose-500/10 text-slate-900 dark:text-white font-medium'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="availabilityChoice"
                        checked={selected}
                        onChange={() => setProfilePrefs((p) => ({ ...p, availabilityChoice: opt.id as any }))}
                        className="accent-rose-600 h-4 w-4"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Additional information */}
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <FileText className="h-4 w-4 text-rose-500" /> Additional information
              </h2>

              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1.5">
                  Last whole blood donation date (if not already provided)
                </label>
                <input
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  value={profilePrefs.lastDonationDate}
                  onChange={(e) => setProfilePrefs((p) => ({ ...p, lastDonationDate: e.target.value }))}
                  className={inputClass}
                />
              </div>

              <div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-2">
                  Preferred time for contacting you
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'anytime', label: 'Anytime' },
                    { id: 'morning', label: 'Morning' },
                    { id: 'afternoon', label: 'Afternoon' },
                    { id: 'evening', label: 'Evening' },
                  ] as const).map((opt) => {
                    const selected = profilePrefs.preferredContactTime === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition ${
                          selected
                            ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="preferredContactTime"
                          checked={selected}
                          onChange={() => setProfilePrefs((p) => ({ ...p, preferredContactTime: opt.id }))}
                          className="accent-rose-600"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-2">
                  Would you like to receive donation camp announcements?
                </span>
                <div className="grid grid-cols-2 gap-2.5 max-w-xs">
                  {[
                    { val: true, label: 'Yes' },
                    { val: false, label: 'No' },
                  ].map((opt) => {
                    const selected = profilePrefs.receiveCampAnnouncements === opt.val;
                    return (
                      <label
                        key={opt.label}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium cursor-pointer transition ${
                          selected
                            ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="receiveCampAnnouncements"
                          checked={selected}
                          onChange={() => setProfilePrefs((p) => ({ ...p, receiveCampAnnouncements: opt.val }))}
                          className="accent-rose-600"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Privacy note */}
            <div className="flex items-start gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-4 text-xs text-slate-700 dark:text-slate-300">
              <ShieldCheck className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Your privacy is important</p>
                <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
                  Your details are kept secure and used only for blood donation coordination, emergency requests, and camp notifications. Medical screening is always performed by qualified hospital staff before every donation.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                type="button"
                isLoading={loading}
                onClick={handleSaveProfilePrefs}
                className="w-full py-3.5 text-sm font-bold gap-2"
              >
                <Save className="h-4 w-4" /> Save Donor Profile
              </Button>
              <button
                type="button"
                disabled={downloadingCopy}
                onClick={downloadEnteredDetails}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 disabled:opacity-60 transition"
              >
                <Download className="h-4 w-4" /> {downloadingCopy ? 'Preparing download…' : 'Download My Entered Details'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/donor', { replace: true })}
                className="w-full rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Complete Later
              </button>
            </div>
          </Card>
        </div>

        <div className="mx-auto w-full max-w-xl py-3 text-center text-xs text-slate-500">
          RaktaRun Emergency Medical Network • Udupi & Dakshina Kannada
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-3 sm:p-6 transition-colors duration-200">
      {/* Top Header */}
      <div className="sticky top-0 z-30 -mx-3 sm:-mx-6 px-3 sm:px-6 py-2 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-2xl flex items-center justify-between">
          <RaktaRunLogo size="md" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to={role === 'donor' ? '/donor' : '/register'}
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1"
            >
              <ArrowLeft className="h-3 w-3" /> Back
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl py-4 sm:py-6">
        <Card className="p-4 sm:p-8 shadow-xl">
          <div className="mb-6 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Donor Registration
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Quick registration using your mobile number. Email and certificate upload are optional.
                </p>
              </div>
              <Badge variant="outline" className="w-fit border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                Minimal Form
              </Badge>
            </div>
          </div>

          {error && (
            <div ref={errorRef} role="alert" className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-sm text-rose-800 dark:text-rose-200">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal information */}
            <section className="space-y-3.5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <User className="h-4 w-4 text-rose-500" /> Personal information
              </h2>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Full name <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Mobile number <span className="text-rose-500">*</span>
                </label>
                <div className="flex min-w-0 gap-2">
                  <select
                    aria-label="Country calling code"
                    autoComplete="tel-country-code"
                    value={phoneCountry}
                    onChange={(e) => setPhoneCountry(e.target.value)}
                    className="w-[38%] min-w-0 rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-xs text-slate-900 shadow-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-white sm:text-sm"
                  >
                    {COUNTRY_CALLING_CODES.map((country) => (
                      <option key={country.region} value={country.region}>
                        {country.name} (+{country.callingCode})
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={maxNationalNumberLength}
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').slice(0, maxNationalNumberLength))}
                    placeholder="Enter mobile number"
                    className={`${inputClass} min-w-0 flex-1`}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  You will use this mobile number and password to sign in.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> Email address <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      update('email', e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="Enter your email address"
                    className={inputClass}
                  />
                  {emailError && <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">{emailError}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Date of birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={form.dateOfBirth}
                    onChange={(e) => update('dateOfBirth', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <Lock className="h-3.5 w-3.5 text-slate-400" /> Create password <span className="text-rose-500">*</span>
                </label>
                <PasswordInput
                  required
                  autoComplete="new-password"
                  minLength={8}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder="Create a password for sign-in"
                  className={inputClass}
                />
                <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">{PASSWORD_POLICY_MESSAGE}</p>
              </div>
            </section>

            {/* Blood information */}
            <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Droplets className="h-4 w-4 text-rose-500" /> Blood information
              </h2>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Blood group <span className="text-rose-500">*</span>
                </label>
                <select
                  disabled={form.unknownBloodGroup}
                  required={!form.unknownBloodGroup}
                  value={form.bloodGroup}
                  onChange={(e) => update('bloodGroup', e.target.value)}
                  className={`${inputClass} disabled:opacity-50`}
                >
                  <option value="">Select your blood group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.unknownBloodGroup}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setForm((prev) => ({
                        ...prev,
                        unknownBloodGroup: checked,
                        bloodGroup: checked ? '' : prev.bloodGroup,
                      }));
                    }}
                    className="h-4 w-4 rounded accent-rose-600"
                  />
                  <span>I don&apos;t know</span>
                </label>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs text-slate-700 dark:text-slate-300">
                <Info className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                <p>
                  Your blood group will initially be recorded as <strong>self-reported</strong>. Hospital verification and medical screening are required before matching as a confirmed blood group.
                </p>
              </div>
            </section>

            {/* Location information */}
            <section className="space-y-3.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <MapPin className="h-4 w-4 text-rose-500" /> Location information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    State <span className="text-rose-500">*</span>
                  </label>
                  <select value={form.state} onChange={(e) => update('state', e.target.value)} className={inputClass}>
                    {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    District <span className="text-rose-500">*</span>
                  </label>
                  <select value={form.district} onChange={(e) => update('district', e.target.value)} className={inputClass}>
                    {KARNATAKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    City / Town <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => update('city', e.target.value)}
                    placeholder="Mangaluru"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    PIN code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    name="pincode"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => update('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit PIN code"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Home locality <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={form.homeLocality}
                  onChange={(e) => update('homeLocality', e.target.value)}
                  placeholder="Enter your locality"
                  className={inputClass}
                />
              </div>

              {/* Optional GPS location card */}
              <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-4 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <LocateFixed className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Location-based donor matching</p>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                      Allow RaktaRun to use your current location to find nearby blood requests. Your exact home location will not be publicly displayed.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={captureLocation}
                  disabled={locating}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-white dark:bg-slate-900 py-2.5 px-4 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-60 transition"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  {locating
                    ? 'Locating…'
                    : form.latitude != null
                      ? `Location saved (${form.latitude.toFixed(4)}, ${form.longitude?.toFixed(4)})`
                      : 'Use current location'}
                </button>
                <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                  Optional — you can register without GPS access.
                </p>
                {locationNotice && <p role="status" className="text-center text-[11px] font-medium text-emerald-700 dark:text-emerald-300">{locationNotice}</p>}
              </div>
            </section>

            {/* Donation history */}
            <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Calendar className="h-4 w-4 text-rose-500" /> Donation history
              </h2>

              <div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Have you donated blood before? <span className="text-rose-500">*</span>
                </span>
                <div className="space-y-1.5">
                  {([
                    { id: 'yes', label: 'Yes' },
                    { id: 'no', label: 'No, this will be my first donation' },
                    { id: 'not_sure', label: 'Not sure' },
                  ] as const).map((opt) => (
                    <label key={opt.id} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        name="hasDonatedBefore"
                        checked={form.hasDonatedBefore === opt.id}
                        onChange={() => update('hasDonatedBefore', opt.id)}
                        className="accent-rose-600 h-4 w-4"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {form.hasDonatedBefore === 'yes' && (
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    When was your last whole blood donation? <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={form.lastDonationDate}
                    onChange={(e) => update('lastDonationDate', e.target.value)}
                    className={inputClass}
                  />
                </div>
              )}
            </section>

            {/* Preferred language & contact method */}
            <section className="space-y-3.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-2">
                  <Globe className="h-4 w-4 text-rose-500" /> Preferred language <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <select
                  value={form.preferredLanguage}
                  onChange={(e) => update('preferredLanguage', e.target.value)}
                  className={inputClass}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div>
                <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-2">
                  <MessageSquare className="h-4 w-4 text-rose-500" /> Preferred contact method
                </span>
                <div className="flex flex-wrap gap-3">
                  {([
                    { id: 'whatsapp', label: 'WhatsApp' },
                    { id: 'phone', label: 'Phone call' },
                    { id: 'sms', label: 'SMS' },
                  ] as const).map((opt) => (
                    <label
                      key={opt.id}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer transition ${
                        form.preferredContactMethod === opt.id
                          ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="preferredContactMethod"
                        checked={form.preferredContactMethod === opt.id}
                        onChange={() => update('preferredContactMethod', opt.id)}
                        className="accent-rose-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* Donor Information & Availability (replaces Hospital Medical Certificate Upload) */}
            <section className="rounded-2xl border border-rose-500/20 bg-slate-50 dark:bg-slate-950/60 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-rose-500" />
                  Donor Information & Availability
                </h2>
                <button
                  type="button"
                  onClick={() => setShowHospitalModal(true)}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                >
                  <FileQuestion className="h-3.5 w-3.5" /> Partner blood banks
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Availability for donation requests
                </span>
                {([
                  { id: 'available', label: 'Available for blood donation requests' },
                  { id: 'temp_unavailable', label: 'Temporarily unavailable' },
                  { id: 'do_not_send', label: 'Do not send requests' },
                ] as const).map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer transition ${
                      form.availabilityChoice === opt.id
                        ? 'border-rose-500 bg-rose-500/10 text-slate-900 dark:text-white font-medium'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="regAvailability"
                      checked={form.availabilityChoice === opt.id}
                      onChange={() => update('availabilityChoice', opt.id)}
                      className="accent-rose-600 h-4 w-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Preferred time for contacting you
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'anytime', label: 'Anytime' },
                    { id: 'morning', label: 'Morning' },
                    { id: 'afternoon', label: 'Afternoon' },
                    { id: 'evening', label: 'Evening' },
                  ] as const).map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition ${
                        form.preferredContactTime === opt.id
                          ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="regContactTime"
                        checked={form.preferredContactTime === opt.id}
                        onChange={() => update('preferredContactTime', opt.id)}
                        className="accent-rose-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.receiveCampAnnouncements}
                  onChange={(e) => update('receiveCampAnnouncements', e.target.checked)}
                  className="h-4 w-4 rounded accent-rose-600"
                />
                <span>Receive nearby blood donation camp announcements</span>
              </label>

              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-[11px] leading-4 text-slate-700 dark:text-slate-300">
                <Info className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <p>
                  No medical certificate upload is required. Your donor profile is saved securely by <strong>Team RaktaRun</strong> and a copy is shared with partner blood banks. You can download your entered details after registering — all medical testing and screening are handled by hospitals.
                </p>
              </div>
            </section>

            {/* Consent and declaration */}
            <section className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-rose-500" /> Consent and declaration
              </h2>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  required
                  checked={form.consentAccepted}
                  onChange={(e) => update('consentAccepted', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-rose-600 shrink-0"
                />
                <span>
                  I confirm the details provided are accurate and consent to RaktaRun storing them for blood donation coordination. I understand that registration alone does not confirm medical eligibility — hospitals and blood banks will screen me before every donation.
                </span>
              </label>
            </section>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={loading}
                isLoading={loading}
                className="w-full py-3.5 text-sm font-bold shadow-lg shadow-rose-600/25"
              >
                Register as Donor
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Modal: Partner Hospitals */}
      {showHospitalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <Card className="relative w-full max-w-2xl p-6 sm:p-8 shadow-2xl my-8">
            <button
              type="button"
              onClick={() => setShowHospitalModal(false)}
              className="absolute top-5 right-5 rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-4 pr-10">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <Badge variant="warning" className="mb-1">
                  Optional Screening Centres
                </Badge>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Partner Hospitals & Blood Banks</h2>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/5 p-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
              <p className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 text-sm">
                <Info className="h-4 w-4" /> You can register right now without a certificate
              </p>
              <p>
                Health parameters like haemoglobin change over time. Before every blood donation, medical personnel at a partner hospital or blood bank will perform a quick screening and update your eligibility.
              </p>
            </div>

            <div className="mt-5 space-y-3 max-h-72 overflow-y-auto pr-1">
              {hospitalList.map((hosp) => (
                <div
                  key={hosp.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 hover:border-rose-400 transition"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <h4 className="min-w-0 break-words font-bold text-slate-900 dark:text-white text-sm">{hosp.name}</h4>
                        <span className="shrink-0 whitespace-nowrap rounded-md bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                          {hosp.district}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>{hosp.address}</span>
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Contact: <span className="text-slate-700 dark:text-slate-300 font-medium">{hosp.contactPerson}</span> · {hosp.timing}
                      </p>
                    </div>
                    <a
                      href={`tel:${hosp.phone}`}
                      className="shrink-0 flex items-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <Button type="button" onClick={() => setShowHospitalModal(false)} className="text-xs font-bold">
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="mx-auto w-full max-w-2xl py-4 text-center text-xs text-slate-500">
        RaktaRun Emergency Medical Network • Udupi & Dakshina Kannada
      </div>
    </div>
  );
}
