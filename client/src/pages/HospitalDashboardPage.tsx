import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, History, X, Building2, Calendar, Users, Stethoscope, ShieldCheck, Clock, AlertCircle, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { AppLayout } from '../components/AppLayout';
import { BloodCampManager } from '../components/BloodCampPanels';

export const HospitalDashboardPage: React.FC = () => {
  const { roleData } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const hospitalId = roleData?.id;

  // History states
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyData, setHistoryData] = useState<{ summary?: any; history: any[] }>({ history: [] });
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'fulfilled' | 'unfulfilled'>('all');

  // Donor screening states (hospitals/blood banks update eligibility after medical screening)
  const [donors, setDonors] = useState<any[]>([]);
  const [screeningDonor, setScreeningDonor] = useState<any | null>(null);
  const [screeningForm, setScreeningForm] = useState({
    eligibilityStatus: 'pending' as 'pending' | 'eligible' | 'temporary_deferral' | 'permanent_deferral',
    bloodGroup: '',
    hemoglobinLevel: '',
    weight: '',
    deferralReason: '',
    deferralUntil: '',
    screenedBy: '',
    notes: '',
  });
  const [savingScreening, setSavingScreening] = useState(false);
  const [screeningNotice, setScreeningNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [exportingDonors, setExportingDonors] = useState(false);

  const exportBloodBankDonors = async () => {
    if (!hospitalId) return;
    setExportingDonors(true);
    try {
      const { data } = await api.get(`/hospitals/${hospitalId}/donors/export`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `raktarun-blood-bank-donors-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: any) {
      window.alert(err.response?.data?.error || 'Could not download blood bank copy of donor profiles.');
    } finally {
      setExportingDonors(false);
    }
  };

  const fetchHistory = async () => {
    if (!hospitalId) return;
    setLoadingHistory(true);
    try {
      const res = await api.get(`/hospitals/${hospitalId}/history`);
      setHistoryData(res.data);
    } catch (error) {
      console.error('Could not load hospital history', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (showHistoryModal) {
      fetchHistory();
    }
  }, [showHistoryModal, hospitalId]);

  const refresh = useCallback(async () => {
    if (!hospitalId) return;
    try {
      const [{ data: reqData }, { data: donorData }] = await Promise.all([
        api.get(`/hospitals/${hospitalId}/requests`),
        api.get('/donors').catch(() => ({ data: [] })),
      ]);
      setRequests(reqData);
      if (Array.isArray(donorData)) setDonors(donorData);
    } catch (error) {
      console.error('Could not load requests', error);
    }
  }, [hospitalId]);

  const openScreeningModal = (donor: any) => {
    setScreeningNotice(null);
    setScreeningDonor(donor);
    setScreeningForm({
      eligibilityStatus: donor.eligibilityStatus || 'pending',
      bloodGroup: donor.bloodGroup && donor.bloodGroup !== 'unknown' ? donor.bloodGroup : '',
      hemoglobinLevel: donor.hemoglobinLevel != null ? String(donor.hemoglobinLevel) : '',
      weight: donor.weight != null ? String(donor.weight) : '',
      deferralReason: donor.deferralReason || '',
      deferralUntil: donor.deferralUntil ? String(donor.deferralUntil).slice(0, 10) : '',
      screenedBy: roleData?.bloodBankContact?.name || '',
      notes: donor.medicalScreening?.notes || '',
    });
  };

  const submitScreening = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalId || !screeningDonor) return;
    setSavingScreening(true);
    setScreeningNotice(null);
    try {
      await api.put(`/hospitals/${hospitalId}/donors/${screeningDonor.id}/screening`, {
        eligibilityStatus: screeningForm.eligibilityStatus,
        bloodGroup: screeningForm.bloodGroup || undefined,
        hemoglobinLevel: screeningForm.hemoglobinLevel !== '' ? Number(screeningForm.hemoglobinLevel) : undefined,
        weight: screeningForm.weight !== '' ? Number(screeningForm.weight) : undefined,
        deferralReason: screeningForm.deferralReason || undefined,
        deferralUntil: screeningForm.deferralUntil || undefined,
        screenedBy: screeningForm.screenedBy || undefined,
        notes: screeningForm.notes || undefined,
      });
      setScreeningNotice({ type: 'success', text: `Medical screening updated for ${screeningDonor.fullName}.` });
      await refresh();
      setTimeout(() => setScreeningDonor(null), 800);
    } catch (err: any) {
      setScreeningNotice({ type: 'error', text: err.response?.data?.error || 'Could not update donor screening.' });
    } finally {
      setSavingScreening(false);
    }
  };

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  return (
    <AppLayout
      title="Emergency Dispatches"
      subtitle={roleData?.name ? `${roleData.name} • Clinical Blood Bank Operations` : 'Create emergency requests and monitor donor responses.'}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition shadow-sm active:scale-95"
          >
            <History className="h-3.5 w-3.5 text-rose-500" />
            <span>Archive</span>
          </button>
          <Link
            to="/hospital/request/new"
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-950/20 hover:bg-rose-500 transition active:scale-95"
          >
            <Send className="h-3.5 w-3.5" />
            <span>New Emergency Request</span>
          </Link>
        </div>
      }
    >
      <div className="mx-auto max-w-7xl space-y-6">

        <BloodCampManager />

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Active & Recent Dispatches</h3>
            <span className="text-xs text-slate-500 font-mono">Live synchronization every 10s</span>
          </div>

          {requests.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              No emergency requests active currently. Create one when your clinical blood bank needs verified donors.
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {requests.slice().reverse().map((request: any) => (
              <article key={request.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xl font-black text-rose-600 dark:text-rose-300">{request.bloodGroup}</p>
                    <h4 className="mt-1 font-bold text-slate-900 dark:text-white">{request.unitsRequired} units · {request.component?.replace('_', ' ')}</h4>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs uppercase font-bold ${
                    request.status === 'fulfilled' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20' :
                    request.status === 'matched' ? 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20' :
                    'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20'
                  }`}>
                    {request.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {request.urgency} · {request.radiusKm} km radius · {new Date(request.createdAt).toLocaleString()}
                </p>
                <Link
                  to={`/live-tracking/${request.id}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition dark:border-transparent dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <Send className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" /> View matches & live tracking →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Donor Medical Screening & Eligibility Section */}
        <section className="mt-8">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-rose-500" /> Donor Medical Screening & Eligibility
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Health parameters like haemoglobin change over time. Always verify eligibility via pre-donation medical screening before marking a donor as cleared.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={exportingDonors || !hospitalId}
                onClick={exportBloodBankDonors}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-60 transition"
              >
                <Download className="h-3.5 w-3.5" /> {exportingDonors ? 'Preparing…' : 'Download Blood Bank Copy (CSV)'}
              </button>
              <span className="text-xs text-slate-500 font-mono">{donors.length} registered donor(s)</span>
            </div>
          </div>

          {donors.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              No donors loaded for medical screening.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {donors.map((d: any) => {
                const status = d.eligibilityStatus || 'pending';
                const isCleared = status === 'eligible' && d.medicalScreening?.status === 'cleared';
                return (
                  <article key={d.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{d.fullName}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{d.homeLocality || d.city || 'Coastal Karnataka'}</p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 text-xs font-black text-rose-600 dark:text-rose-300">
                          {d.bloodGroup && d.bloodGroup !== 'unknown' ? d.bloodGroup : '?'}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {isCleared ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" /> Cleared by Screening
                          </span>
                        ) : status === 'temporary_deferral' || status === 'permanent_deferral' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                            <AlertCircle className="h-3 w-3" /> {status === 'temporary_deferral' ? 'Temporarily Deferred' : 'Permanently Deferred'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            <Clock className="h-3 w-3" /> Screening Required
                          </span>
                        )}
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                          {d.bloodGroupStatus === 'verified' ? 'Group confirmed' : 'Self-reported'}
                        </span>
                      </div>

                      <div className="mt-2.5 text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5">
                        <p>Last donation: <strong className="text-slate-800 dark:text-slate-200">{d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString('en-IN') : 'Not recorded'}</strong></p>
                        <p>Last screened: <strong className="text-slate-800 dark:text-slate-200">{d.medicalScreening?.screenedAt ? new Date(d.medicalScreening.screenedAt).toLocaleDateString('en-IN') : 'Not screened yet'}</strong></p>
                        {d.hemoglobinLevel != null && <p>Last Hb: <strong className="text-slate-800 dark:text-slate-200">{d.hemoglobinLevel} g/dL</strong></p>}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openScreeningModal(d)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 transition"
                    >
                      <Stethoscope className="h-3.5 w-3.5" /> Update Screening Eligibility
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <Link to="/hospital/profile" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition font-medium">
            <Building2 className="h-4 w-4 text-rose-500 dark:text-rose-400" /> Manage hospital accreditation profile
          </Link>
          <span className="text-slate-500">RaktaRun Emergency Network · Coastal Karnataka</span>
        </div>
      </div>

      {/* Donor Medical Screening Modal */}
      {screeningDonor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white p-6 shadow-2xl my-8">
            <button
              type="button"
              onClick={() => setScreeningDonor(null)}
              className="absolute top-5 right-5 rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3 pr-10">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Update Medical Screening</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {screeningDonor.fullName} · Record current pre-donation screening outcome.
                </p>
              </div>
            </div>

            {screeningNotice && (
              <div className={`mt-4 rounded-xl border p-3 text-xs font-medium ${
                screeningNotice.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}>
                {screeningNotice.text}
              </div>
            )}

            <form onSubmit={submitScreening} className="mt-5 space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Eligibility Decision</label>
                <select
                  value={screeningForm.eligibilityStatus}
                  onChange={(e) => setScreeningForm((f) => ({ ...f, eligibilityStatus: e.target.value as any }))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                >
                  <option value="pending">Pending Screening (Not Cleared)</option>
                  <option value="eligible">Cleared for Donation</option>
                  <option value="temporary_deferral">Temporarily Deferred</option>
                  <option value="permanent_deferral">Permanently Deferred</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Confirmed Group</label>
                  <select
                    value={screeningForm.bloodGroup}
                    onChange={(e) => setScreeningForm((f) => ({ ...f, bloodGroup: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="">Unchanged</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Hb (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={screeningForm.hemoglobinLevel}
                    onChange={(e) => setScreeningForm((f) => ({ ...f, hemoglobinLevel: e.target.value }))}
                    placeholder="e.g. 13.5"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={screeningForm.weight}
                    onChange={(e) => setScreeningForm((f) => ({ ...f, weight: e.target.value }))}
                    placeholder="e.g. 60"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {screeningForm.eligibilityStatus === 'temporary_deferral' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Deferral Until</label>
                    <input
                      type="date"
                      value={screeningForm.deferralUntil}
                      onChange={(e) => setScreeningForm((f) => ({ ...f, deferralUntil: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Reason</label>
                    <input
                      type="text"
                      value={screeningForm.deferralReason}
                      onChange={(e) => setScreeningForm((f) => ({ ...f, deferralReason: e.target.value }))}
                      placeholder="e.g. Low haemoglobin"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Screened By</label>
                <input
                  type="text"
                  value={screeningForm.screenedBy}
                  onChange={(e) => setScreeningForm((f) => ({ ...f, screenedBy: e.target.value }))}
                  placeholder="Medical officer name"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Screening Notes (optional)</label>
                <textarea
                  rows={2}
                  value={screeningForm.notes}
                  onChange={(e) => setScreeningForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Brief clinical note…"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingScreening}
                  className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50 transition"
                >
                  {savingScreening ? 'Saving…' : 'Save Screening Update'}
                </button>
                <button
                  type="button"
                  onClick={() => setScreeningDonor(null)}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hospital Dispatch History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 dark:bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95 my-8">
            <button
              onClick={() => setShowHistoryModal(false)}
              className="absolute top-5 right-5 rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
              title="Close history modal"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="flex items-start gap-4 pr-10">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                <History className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider mb-1">
                  Clinical Audit Trail
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Emergency Dispatch & Fulfillment History</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Detailed record of blood emergency broadcasts, fulfilled units, and donor completions at {roleData?.name || 'this facility'}.
                </p>
              </div>
            </div>

            {/* Summary Statistics Cards */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Dispatches</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{historyData.summary?.totalRequests ?? requests.length}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Broadcasted to donors</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Fulfilled Requests</span>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{historyData.summary?.totalFulfilled ?? 0}</p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-300 mt-0.5">Successful transfusions</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Units Received</span>
                <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{historyData.summary?.totalUnitsCollected ?? 0}</p>
                <p className="text-[10px] text-rose-600 dark:text-rose-300 mt-0.5">Completed by hero donors</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Requests</span>
                <p className="text-2xl font-black text-sky-600 dark:text-sky-400 mt-1">{historyData.summary?.activeRequests ?? 0}</p>
                <p className="text-[10px] text-sky-600 dark:text-sky-300 mt-0.5">Currently in matching</p>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="mt-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`rounded-lg px-3 py-1.5 transition ${statusFilter === 'all' ? 'bg-rose-600 text-white shadow-sm' : 'border border-slate-200 bg-slate-100 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-white'}`}
                >
                  All ({historyData.history.length})
                </button>
                <button
                  onClick={() => setStatusFilter('fulfilled')}
                  className={`rounded-lg px-3 py-1.5 transition ${statusFilter === 'fulfilled' ? 'bg-rose-600 text-white shadow-sm' : 'border border-slate-200 bg-slate-100 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-white'}`}
                >
                  Fulfilled ({historyData.history.filter((h: any) => h.status === 'fulfilled').length})
                </button>
                <button
                  onClick={() => setStatusFilter('unfulfilled')}
                  className={`rounded-lg px-3 py-1.5 transition ${statusFilter === 'unfulfilled' ? 'bg-rose-600 text-white shadow-sm' : 'border border-slate-200 bg-slate-100 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-white'}`}
                >
                  Unfulfilled / Expired ({historyData.history.filter((h: any) => ['unfulfilled', 'expired', 'cancelled'].includes(h.status)).length})
                </button>
              </div>

              <button
                onClick={fetchHistory}
                className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-1"
              >
                Refresh Log
              </button>
            </div>

            {/* History Table / Cards */}
            <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
              {loadingHistory && (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading hospital dispatch history…</div>
              )}

              {!loadingHistory && historyData.history.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  No historical dispatch records found for this hospital.
                </div>
              )}

              {!loadingHistory && historyData.history
                .filter((r: any) => {
                  if (statusFilter === 'fulfilled') return r.status === 'fulfilled';
                  if (statusFilter === 'unfulfilled') return ['unfulfilled', 'expired', 'cancelled'].includes(r.status);
                  return true;
                })
                .map((r: any) => (
                  <article
                    key={r.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 hover:border-slate-300 transition dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-slate-700"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-rose-600 dark:text-rose-400 text-lg">{r.bloodGroup}</span>
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            {r.unitsRequired} {r.unitsRequired === 1 ? 'unit' : 'units'} · {r.component?.replace('_', ' ')}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            r.status === 'fulfilled' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20' :
                            r.status === 'unfulfilled' ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20' :
                            'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20'
                          }`}>
                            {r.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          <span>{new Date(r.createdAt).toLocaleString()}</span>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span>Ward: {r.patientInfo?.ward || 'ICU / Emergency'}</span>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span>Doctor: {r.patientInfo?.doctor || 'Clinical In-Charge'}</span>
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {r.totalDonated || 0} / {r.unitsRequired} Units Donated
                        </span>
                        <div className="mt-1">
                          <Link
                            to={`/live-tracking/${r.id}`}
                            className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:underline"
                          >
                            View Tracking Details →
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Donors who fulfilled */}
                    {r.donors && r.donors.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-slate-500 flex items-center gap-1 font-semibold">
                          <Users className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> Donors Donated:
                        </span>
                        {r.donors.map((d: any, idx: number) => (
                          <span
                            key={d.donorId || idx}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium"
                          >
                            <span>✓ {d.fullName} ({d.bloodGroup})</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
            </div>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Hospital Clinical Record • RaktaRun Karnataka
              </span>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="rounded-xl border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 text-xs font-semibold px-4 py-2 transition dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white dark:border-slate-700"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default HospitalDashboardPage;
