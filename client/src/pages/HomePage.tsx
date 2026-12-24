import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import {
  Navigation,
  Clock,
  Award,
  ArrowRight,
  CheckCircle2,
  Building2,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { RaktaRunLogo } from '../components/RaktaRunLogo';
import { BRAND_TAGLINE } from '../constants/brand';

const COMPATIBILITY_DATA: Record<string, { canGiveTo: string[]; isUniversal?: boolean; note: string }> = {
  'O-': { canGiveTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], isUniversal: true, note: 'Universal Red Cell Hero. Vital in immediate trauma resuscitations.' },
  'O+': { canGiveTo: ['O+', 'A+', 'B+', 'AB+'], note: 'Most requested blood type for acute emergency surgeries.' },
  'A-': { canGiveTo: ['A-', 'A+', 'AB-', 'AB+'], note: 'Essential emergency donor for A and AB emergency admissions.' },
  'A+': { canGiveTo: ['A+', 'AB+'], note: 'Critical for scheduled trauma and oncology platelet transfers.' },
  'B-': { canGiveTo: ['B-', 'B+', 'AB-', 'AB+'], note: 'Rare emergency group critical for regional multi-specialty care.' },
  'B+': { canGiveTo: ['B+', 'AB+'], note: 'Vital lifeline for emergency transfusion wards across coastal Karnataka.' },
  'AB-': { canGiveTo: ['AB-', 'AB+'], note: 'Universal plasma donor; rare cellular emergency match.' },
  'AB+': { canGiveTo: ['AB+'], note: 'Universal recipient of red cells; universal life-saving plasma donor.' },
};

const teamMembers = [
  { name: 'Pratheek S Shetty', role: 'Founder', image: '/team/pratheek-s-shetty.jpeg', cropClass: '', isFounder: true },
  { name: 'Maneesh Bailady', role: 'Co-Founder', image: '/team/maneesh-bailady.jpeg', cropClass: '', isFounder: false },
  { name: 'Sudeep Shetty', role: 'Co-Founder', image: '/team/sudeep-shetty.jpeg', cropClass: 'team-photo-sudeep', isFounder: false },
  { name: 'Banish Devadiga', role: 'Co-Founder', image: '/team/banish-devadiga.jpeg', cropClass: 'team-photo-banish', isFounder: false },
];

const metrics = [
  { spec: '01', label: 'Avg Response', value: '7.2 min', detail: 'Alert to verified donor acceptance', icon: Clock, accent: 'text-rose-600 dark:text-rose-400' },
  { spec: '02', label: 'Screened Donors', value: '1,420+', detail: 'Certified by partner blood banks', icon: Users, accent: 'text-emerald-700 dark:text-emerald-300' },
  { spec: '03', label: 'Trauma Centers', value: '38 Units', detail: 'Kasturba, AJ, Wenlock & network', icon: Building2, accent: 'text-amber-700 dark:text-amber-300' },
  { spec: '04', label: 'GPS Transit', value: '100% Live', detail: 'Precision turn-by-turn dispatch', icon: Navigation, accent: 'text-sky-700 dark:text-sky-300' },
];

const protocolSteps = [
  {
    index: '01',
    title: 'Hospital Signal',
    text: 'A verified care team dispatches the blood group, component, and trauma priority within seconds.',
  },
  {
    index: '02',
    title: 'Precision Matching',
    text: 'Eligible screened donors are ranked and alerted instantly by compatibility, readiness, and distance.',
  },
  {
    index: '03',
    title: 'Guided Arrival',
    text: 'Accepted responders navigate directly to the hospital bay with live telemetry visible to the care team.',
  },
];

export default function HomePage() {
  const [selectedGroup, setSelectedGroup] = useState<string>('O-');
  const compInfo = COMPATIBILITY_DATA[selectedGroup] || COMPATIBILITY_DATA['O-'];

  return (
    <AppLayout withSidebar={false}>
      <div className="mx-auto max-w-7xl space-y-20 py-2 sm:space-y-24 sm:py-6">
        {/* Flagship Bugatti x Royal Enfield Hero Stage */}
        <section className="home-hero atelier-frame carbon-sheen relative overflow-hidden rounded-md px-6 py-14 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
          {/* Ambient radial showroom spotlights */}
          <div className="pointer-events-none absolute -right-24 top-1/2 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-rose-600/12 blur-[110px] dark:bg-rose-600/18" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-amber-500/10 blur-[90px] dark:bg-amber-400/12" />

          <div className="relative z-10 grid items-center gap-12 lg:grid-cols-[1.22fr_0.78fr]">
            <div className="space-y-7">
              {/* Top status strip */}
              <div className="inline-flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-sm border border-amber-600/35 bg-amber-500/8 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-800 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Coastal Karnataka · Est. 2025
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-rose-700 dark:text-rose-400">
                  Emergency Dispatch Grid
                </span>
              </div>

              {/* Monumental iOS SF Pro Display Headline */}
              <h1 className="max-w-3xl text-[2.9rem] font-semibold leading-[0.98] tracking-[-0.042em] text-slate-950 dark:text-slate-50 sm:text-6xl lg:text-[5rem]">
                Every second
                <br />
                <span className="text-amber-700 dark:text-amber-300">engineered</span> to
                <br />
                save a life.
              </h1>

              {/* Signature tagline bar */}
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-rose-600 dark:bg-amber-300" />
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-800 dark:text-slate-200 sm:text-sm">
                  {BRAND_TAGLINE}
                </p>
              </div>

              <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300/90 sm:text-base">
                <span className="font-semibold text-slate-950 dark:text-white">Making Emergency Donor Discovery Faster and Easier.</span>{' '}
                When trauma strikes, RaktaRun synchronizes hospital-screened donors and emergency blood banks with calm precision and zero friction.
              </p>

              {/* Sculpted CTAs */}
              <div className="flex flex-col items-stretch gap-3.5 pt-2 sm:flex-row sm:items-center">
                <Link
                  to="/register"
                  className="luxury-btn-primary luxury-btn-sheen inline-flex items-center justify-center gap-3 rounded-sm px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
                >
                  <span>Join Donor Network</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/hero-wall"
                  className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-slate-400/60 bg-white/50 px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-900 backdrop-blur transition hover:border-amber-600/70 hover:text-amber-800 dark:border-amber-300/35 dark:bg-white/[0.03] dark:text-amber-100 dark:hover:border-amber-300 dark:hover:bg-amber-300/10"
                >
                  <span>Explore Heroes</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Verified specifications strip */}
              <div className="flex flex-wrap items-center gap-x-7 gap-y-2.5 border-t border-slate-300/60 pt-5 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:border-white/10 dark:text-slate-400">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" /> Hospital-Screened
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" /> Live GPS Dispatch
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" /> Udupi & Mangaluru
                </span>
              </div>
            </div>

            {/* Right Emblem Pedestal */}
            <div className="relative mx-auto hidden w-full max-w-md flex-col items-center justify-center lg:flex">
              <div className="relative flex aspect-square w-full items-center justify-center rounded-full border border-amber-600/20 bg-white/40 p-10 backdrop-blur-sm dark:border-amber-300/15 dark:bg-white/[0.02]">
                <div className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-slate-400/25 dark:border-amber-300/15" />
                <div className="pointer-events-none absolute inset-0 rounded-full bg-radial from-rose-500/10 via-transparent to-transparent" />
                <RaktaRunLogo size="hero" theme="auto" className="relative z-10 transition-transform duration-700 hover:scale-[1.03]" />
              </div>
              <div className="mt-5 flex items-center gap-3 text-[10px] font-mono-tech font-medium uppercase tracking-[0.26em] text-slate-500 dark:text-slate-400">
                <span>13.3409° N</span>
                <span className="h-1 w-1 rounded-full bg-amber-600 dark:bg-amber-300" />
                <span>74.7421° E</span>
              </div>
            </div>
          </div>

          {/* Signature Bugatti taillight bottom bar */}
          <div className="crimson-lightbar pointer-events-none absolute inset-x-0 bottom-0" />
        </section>

        {/* Instrument Cluster Telemetry Strip */}
        <section>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-slate-300/70 bg-slate-300/70 sm:grid-cols-2 lg:grid-cols-4 dark:border-amber-300/18 dark:bg-white/10">
            {metrics.map(({ spec, label, value, detail, icon: Icon, accent }) => (
              <div
                key={label}
                className="group relative bg-slate-50/95 p-6 transition-colors duration-300 hover:bg-white dark:bg-[#0c0d10] dark:hover:bg-[#121419]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400 dark:text-amber-300/60">
                    SPEC // {spec}
                  </span>
                  <Icon className={`h-4 w-4 ${accent}`} />
                </div>
                <p className="mt-5 font-mono-tech text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50 sm:text-[2.15rem]">
                  {value}
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-200">
                  {label}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {detail}
                </p>
                <div className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-rose-600 via-amber-400 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
              </div>
            ))}
          </div>
        </section>

        {/* Three-Stage Dispatch Architecture */}
        <section className="carbon-sheen relative overflow-hidden rounded-md border border-slate-800/20 bg-slate-950 px-6 py-14 text-slate-50 sm:px-12 sm:py-16 lg:px-16 dark:border-amber-300/20">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-rose-600/18 blur-[100px]" />
          <div className="relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="space-y-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-amber-300">
                01 // Response Architecture
              </p>
              <h2 className="text-3xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl">
                Built for speed.
                <br />
                <span className="text-amber-300">Guided with calm.</span>
              </h2>
              <p className="max-w-md text-sm leading-7 text-slate-300/85">
                Every stage from emergency requisition to hospital handover is orchestrated with unmistakable clarity—zero noise when minutes decide outcomes.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {protocolSteps.map((step) => (
                <div key={step.index} className="grid gap-4 py-6 sm:grid-cols-[4rem_1fr] sm:items-start">
                  <span className="font-mono-tech text-2xl font-semibold text-amber-300/90">
                    {step.index}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300/80">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Blood Compatibility Console */}
        <section className="ui-card atelier-frame rounded-md border px-6 py-12 sm:px-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-amber-700 dark:text-amber-300">
              02 // Compatibility Matrix
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50 sm:text-4xl">
              Verify Who Your Blood Group Saves
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
              Select a blood group below to inspect live emergency red-cell compatibility.
            </p>

            {/* Precision Selector Keys */}
            <div className="mt-8 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {Object.keys(COMPATIBILITY_DATA).map((grp) => {
                const active = selectedGroup === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setSelectedGroup(grp)}
                    className={`h-12 rounded-sm font-mono-tech text-sm font-semibold tracking-wide transition-all active:scale-[0.98] ${
                      active
                        ? 'luxury-btn-primary text-white'
                        : 'border border-slate-300/80 bg-white/60 text-slate-800 hover:border-amber-600/60 hover:text-amber-800 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-amber-300/60 dark:hover:text-amber-200'
                    }`}
                  >
                    {grp}
                  </button>
                );
              })}
            </div>

            {/* Readout Plate */}
            <div className="mt-8 rounded-sm border border-amber-600/25 bg-slate-100/75 p-6 text-left sm:p-8 dark:border-amber-300/20 dark:bg-[#08090c]">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-300/60 pb-5 sm:flex-row sm:items-center dark:border-white/10">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                    Selected Profile
                  </span>
                  <p className="mt-1 font-mono-tech text-4xl font-semibold text-slate-950 dark:text-white">
                    {selectedGroup}
                  </p>
                </div>
                {compInfo.isUniversal && (
                  <span className="inline-flex self-start items-center gap-2 rounded-sm border border-amber-600/40 bg-amber-500/12 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-800 dark:border-amber-300/40 dark:bg-amber-300/10 dark:text-amber-300">
                    <Award className="h-3.5 w-3.5" /> Universal Emergency Donor
                  </span>
                )}
              </div>

              <div className="mt-5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  Compatible Recipient Groups
                </span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {compInfo.canGiveTo.map((target) => (
                    <span
                      key={target}
                      className="rounded-sm border border-rose-600/30 bg-white px-3.5 py-1.5 font-mono-tech text-xs font-semibold text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300"
                    >
                      {target}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {compInfo.note}
              </p>
            </div>
          </div>
        </section>

        {/* Community Hall of Fame Monolith */}
        <section className="relative overflow-hidden rounded-md border border-amber-600/30 bg-gradient-to-br from-amber-50 via-slate-50 to-rose-50/60 px-6 py-14 text-center sm:px-12 sm:py-16 dark:border-amber-300/25 dark:from-[#12100b] dark:via-[#0a0b0e] dark:to-[#17090b]">
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-sm border border-amber-600/35 bg-amber-500/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-800 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Coastal Karnataka Hall of Fame</span>
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Honoring Verified Life Savers
            </h2>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              Every answered dispatch and completed hospital donation earns verified recognition badges and custom shareable hero credentials.
            </p>
            <div className="pt-2">
              <Link
                to="/hero-wall"
                className="luxury-btn-gold luxury-btn-sheen inline-flex items-center gap-2.5 rounded-sm px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
              >
                <span>View Hero Leaderboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Meet the Founders — Pratheek S Shetty FIRST (01) */}
        <section id="meet-the-team" className="founders-teaser atelier-frame relative isolate overflow-hidden rounded-md px-6 py-14 text-center sm:px-12 sm:py-18">
          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-amber-700 dark:text-amber-300">
              03 // Leadership & Founding Team
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              The People Behind RaktaRun
            </h2>
            <div className="heritage-rule mx-auto mt-5 max-w-xs" />
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-slate-600 dark:text-slate-300">
              Architecting a faster, more resilient emergency blood donor network for coastal Karnataka.
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {teamMembers.map((person, index) => (
                <article
                  key={person.name}
                  className={`team-card group relative overflow-hidden rounded-sm border text-left transition-all duration-500 hover:-translate-y-1.5 ${
                    person.isFounder
                      ? 'border-amber-600/55 bg-white shadow-xl shadow-amber-900/10 dark:border-amber-300/50 dark:bg-[#0d0e12] dark:shadow-2xl dark:shadow-black/80'
                      : 'border-slate-300/80 bg-white/90 shadow-lg shadow-slate-900/5 dark:border-white/12 dark:bg-[#0b0c0f]'
                  }`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-slate-950">
                    <img
                      src={person.image}
                      alt={person.name}
                      loading="lazy"
                      className={`team-photo ${person.cropClass || ''} h-full w-full object-cover object-top transition duration-700`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <span
                      className={`absolute left-3 top-3 rounded-sm px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md ${
                        person.isFounder
                          ? 'border border-amber-300/70 bg-amber-300/90 text-slate-950'
                          : 'border border-white/25 bg-black/65 text-slate-100'
                      }`}
                    >
                      0{index + 1}{person.isFounder ? ' · Founder' : ''}
                    </span>
                  </div>
                  <div className="border-t border-slate-200/80 p-5 dark:border-white/10">
                    <h3 className="text-base font-semibold tracking-tight text-slate-950 dark:text-white">
                      {person.name}
                    </h3>
                    <p
                      className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${
                        person.isFounder
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {person.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <Link
              to="/about"
              className="founders-glass-button mt-10 inline-flex items-center gap-2.5 rounded-sm px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.2em]"
            >
              <Users className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <span>Discover Our Story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Minimal Atelier Footer */}
        <footer className="space-y-6 pt-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="heritage-rule opacity-70" />
          <div className="flex flex-col items-center justify-between gap-6 py-4 sm:flex-row">
            <div className="flex items-center gap-4">
              <RaktaRunLogo size="sm" />
              <p className="max-w-52 text-[10px] font-semibold uppercase tracking-[0.18em] leading-relaxed text-slate-600 dark:text-slate-300">
                {BRAND_TAGLINE}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-semibold uppercase tracking-[0.2em]">
              <Link to="/about" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Heritage</Link>
              <Link to="/hero-wall" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Heroes Wall</Link>
              <Link to="/register/hospital" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Hospitals</Link>
              <Link to="/login" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Sign In</Link>
            </div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-500">
              © 2026 RaktaRun
            </p>
          </div>
        </footer>
      </div>
    </AppLayout>
  );
}
