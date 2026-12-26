import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  ShieldCheck,
  User,
  Activity,
  CheckCircle2,
  AlertCircle,
  Download,
  Users,
  Info,
} from 'lucide-react';
import AppLayout from '../../components/AppLayout';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export const DonorRegisterPage: React.FC = () => {
  const { profile, roleData, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState(roleData?.fullName || profile?.name || '');
  const [phone, setPhone] = useState(roleData?.phone || '+91');
  const [bloodGroup, setBloodGroup] = useState<string>(roleData?.bloodGroup || 'unknown');
  const [gender, setGender] = useState<'male' | 'female' | ''>(roleData?.gender || '');
  const [components, setComponents] = useState<string[]>(roleData?.bloodComponentEligibility || ['whole_blood', 'RBC']);
  const [hemoglobinLevel, setHemoglobinLevel] = useState<string>(roleData?.hemoglobinLevel != null ? String(roleData.hemoglobinLevel) : '');
  const [weight, setWeight] = useState<string>(roleData?.weight != null ? String(roleData.weight) : '');
  const [homeLocality, setHomeLocality] = useState(roleData?.homeLocality || '');
  const [preferredRadius, setPreferredRadius] = useState<number>(roleData?.preferredRadius || 15);

  // Donor information & availability fields
  const [availabilityChoice, setAvailabilityChoice] = useState<'available' | 'temp_unavailable' | 'do_not_send'>(
    roleData?.doNotSendRequests ? 'do_not_send' : roleData?.availabilityStatus === 'unavailable' ? 'temp_unavailable' : 'available'
  );
  const [preferredContactTime, setPreferredContactTime] = useState<'anytime' | 'morning' | 'afternoon' | 'evening'>(
    roleData?.preferredContactTime || 'anytime'
  );
  const [preferredContactMethod, setPreferredContactMethod] = useState<'whatsapp' | 'phone' | 'sms'>(
    roleData?.preferredContactMethod || 'whatsapp'
  );
  const [preferredLanguage, setPreferredLanguage] = useState<string>(roleData?.preferredLanguage || 'English');
  const [receiveCampAnnouncements, setReceiveCampAnnouncements] = useState<boolean>(roleData?.receiveCampAnnouncements !== false);
  const [lastDonationDate, setLastDonationDate] = useState<string>(roleData?.lastDonationDate ? String(roleData.lastDonationDate).slice(0, 10) : '');
  const [downloadingDetails, setDownloadingDetails] = useState(false);

  const handleDownloadDetails = async () => {
    setDownloadingDetails(true);
    try {
      const { data } = await api.get('/donors/me/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `raktarun-donor-details-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setErrorMessage('Could not download your donor details right now.');
    } finally {
      setDownloadingDetails(false);
    }
  };

  useEffect(() => {
    if (roleData) {
      if (roleData.fullName) setFullName(roleData.fullName);
      if (roleData.phone) setPhone(roleData.phone);
      if (roleData.bloodGroup) setBloodGroup(roleData.bloodGroup);
      if (roleData.gender) setGender(roleData.gender);
      if (roleData.bloodComponentEligibility?.length) setComponents(roleData.bloodComponentEligibility);
      if (roleData.hemoglobinLevel != null) setHemoglobinLevel(String(roleData.hemoglobinLevel));
      if (roleData.weight != null) setWeight(String(roleData.weight));
      if (roleData.homeLocality) setHomeLocality(roleData.homeLocality);
      if (roleData.preferredRadius) setPreferredRadius(roleData.preferredRadius);
      setAvailabilityChoice(roleData.doNotSendRequests ? 'do_not_send' : roleData.availabilityStatus === 'unavailable' ? 'temp_unavailable' : 'available');
      if (roleData.preferredContactTime) setPreferredContactTime(roleData.preferredContactTime);
      if (roleData.preferredContactMethod) setPreferredContactMethod(roleData.preferredContactMethod);
      if (roleData.preferredLanguage) setPreferredLanguage(roleData.preferredLanguage);
      setReceiveCampAnnouncements(roleData.receiveCampAnnouncements !== false);
      if (roleData.lastDonationDate) setLastDonationDate(String(roleData.lastDonationDate).slice(0, 10));
    } else if (profile?.name) {
      setFullName(profile.name);
    }
  }, [roleData, profile]);

  const toggleComponent = (comp: string) => {
    if (components.includes(comp)) {
      setComponents(components.filter((c) => c !== comp));
    } else {
      setComponents([...components, comp]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const rhType = bloodGroup === 'unknown' ? 'unknown' : bloodGroup.includes('-') ? 'negative' : 'positive';

    try {
      const payload = {
        fullName,
        phone,
        bloodGroup,
        ...(gender ? { gender } : {}),
        rhType,
        bloodComponentEligibility: components,
        ...(hemoglobinLevel !== '' ? { hemoglobinLevel: Number(hemoglobinLevel) } : {}),
        ...(weight !== '' ? { weight: Number(weight) } : {}),
        homeLocality,
        preferredRadius: Number(preferredRadius),
      };
      await api.post('/donors', payload);
      await api.put('/donors/me/preferences', {
        availabilityStatus: availabilityChoice === 'available' ? 'available' : 'unavailable',
        doNotSendRequests: availabilityChoice === 'do_not_send',
        preferredContactTime,
        preferredContactMethod,
        preferredLanguage,
        receiveCampAnnouncements,
        ...(lastDonationDate ? { lastDonationDate } : {}),
      });
      await refreshProfile();
      navigate('/donor');
    } catch (err: any) {
      console.error('Registration error:', err);
      setErrorMessage(err.response?.data?.error || 'Failed to complete donor onboarding.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout
      title="Donor Information & Availability"
      subtitle="Saved by Team RaktaRun • Medical testing and screening are handled by hospitals"
      badge={<Badge variant="outline">Hospital Screened</Badge>}
      withSidebar={true}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={downloadingDetails} onClick={handleDownloadDetails}>
            <Download className="h-4 w-4 mr-1.5" /> {downloadingDetails ? 'Preparing…' : 'Download My Details'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/donor')}>
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Dashboard
          </Button>
        </div>
      }
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Info banner */}
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 dark:bg-rose-950/20">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                No Medical Certificate Upload Required
              </h2>
              <p className="text-xs text-slate-600 dark:text-rose-200/80 mt-1 leading-relaxed">
                All donor profiles are saved securely by Team RaktaRun with one copy available to partner blood banks. You can download your entered details anytime — hospitals and blood banks handle medical testing and screening before every donation.
              </p>
            </div>
          </div>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Donor Personal & Contact Details */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4 text-rose-500" /> Donor Identity & Coordinates
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Full Name (as on Aadhaar) *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rahul Shetty"
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Home Locality (Base Area) *
                  </label>
                  <input
                    type="text"
                    required
                    value={homeLocality}
                    onChange={(e) => setHomeLocality(e.target.value)}
                    placeholder="e.g. Manipal, Kadri, Brahmavar, Surathkal"
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Emergency Travel Radius (km) *
                  </label>
                  <input
                    type="number"
                    required
                    value={preferredRadius}
                    onChange={(e) => setPreferredRadius(parseInt(e.target.value))}
                    min={5}
                    max={50}
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Medical Typing & Eligibility */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-rose-500" /> Medical Typing & Health Vitals
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Blood Group *
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm font-bold text-rose-600 dark:text-rose-400 focus:border-rose-500 focus:outline-none transition"
                  >
                    <option value="unknown">I don't know / Unconfirmed</option>
                    <option value="O+">O Positive (O+)</option>
                    <option value="O-">O Negative (O-) [Universal]</option>
                    <option value="A+">A Positive (A+)</option>
                    <option value="A-">A Negative (A-)</option>
                    <option value="B+">B Positive (B+)</option>
                    <option value="B-">B Negative (B-)</option>
                    <option value="AB+">AB Positive (AB+)</option>
                    <option value="AB-">AB Negative (AB-)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Male or Female (optional)
                  </label>
                  <select value={gender} onChange={(e) => setGender(e.target.value as 'male' | 'female' | '')} className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition">
                    <option value="">Select</option>
                    <option value="male">Male · 90 days</option>
                    <option value="female">Female · 120 days</option>
                  </select>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Sets your estimated whole blood refresh interval.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Hemoglobin Level (optional)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={hemoglobinLevel}
                    onChange={(e) => setHemoglobinLevel(e.target.value)}
                    placeholder="Measured at hospital"
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Weight in kg (optional)
                  </label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    min={45}
                    placeholder="e.g. 65"
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-4 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Screened Component Eligibility
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {[
                    { id: 'whole_blood', label: 'Whole Blood' },
                    { id: 'RBC', label: 'Red Blood Cells (RBC)' },
                    { id: 'platelets', label: 'Platelets (Single Donor)' },
                    { id: 'plasma', label: 'Plasma (FFP)' },
                  ].map((comp) => {
                    const isSelected = components.includes(comp.id);
                    return (
                      <button
                        type="button"
                        key={comp.id}
                        onClick={() => toggleComponent(comp.id)}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold border transition ${
                          isSelected
                            ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 dark:bg-rose-500/20 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        {isSelected && '✓ '}
                        {comp.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Donor Information & Availability */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-rose-500" /> Donor Information & Availability
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Donation Availability
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {([
                    { id: 'available', label: 'Available for requests' },
                    { id: 'temp_unavailable', label: 'Temporarily unavailable' },
                    { id: 'do_not_send', label: 'Do not send requests' },
                  ] as const).map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium cursor-pointer transition ${
                        availabilityChoice === opt.id
                          ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="profileAvailability"
                        checked={availabilityChoice === opt.id}
                        onChange={() => setAvailabilityChoice(opt.id)}
                        className="accent-rose-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Last Donation Date
                  </label>
                  <input
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={lastDonationDate}
                    onChange={(e) => setLastDonationDate(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Preferred Contact Time
                  </label>
                  <select
                    value={preferredContactTime}
                    onChange={(e) => setPreferredContactTime(e.target.value as any)}
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition"
                  >
                    <option value="anytime">Anytime</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Preferred Contact Method
                  </label>
                  <select
                    value={preferredContactMethod}
                    onChange={(e) => setPreferredContactMethod(e.target.value as any)}
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="phone">Phone call</option>
                    <option value="sms">SMS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Preferred Language
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-2.5 px-3 text-sm text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none transition"
                  >
                    {['English', 'Kannada', 'Tulu', 'Konkani', 'Hindi', 'Malayalam'].map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={receiveCampAnnouncements}
                  onChange={(e) => setReceiveCampAnnouncements(e.target.checked)}
                  className="h-4 w-4 rounded accent-rose-600"
                />
                <span>Receive announcements for nearby blood donation camps</span>
              </label>

              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-slate-600 dark:text-slate-300">
                <Info className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <p>
                  Instead of uploading certificates here, you can download your entered details anytime. Medical testing and final donation eligibility are verified directly by hospitals and blood banks.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/donor')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              loading={loading}
              className="gap-2 px-6"
            >
              <CheckCircle2 className="h-4 w-4" /> Save & Update Profile
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default DonorRegisterPage;
