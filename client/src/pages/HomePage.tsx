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
  Activity,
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
  { label: 'Avg Response', value: '7.2 min', detail: 'Alert to donor acceptance', icon: Clock, iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/25' },
  { label: 'Screened Donors', value: '1,420+', detail: 'Partner blood bank verified', icon: Users, iconBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25' },
  { label: 'Trauma Centers', value: '38 Units', detail: 'Kasturba, AJ, Wenlock & grid', icon: Building2, iconBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25' },
  { label: 'GPS Transit', value: '100% Live', detail: 'Turn-by-turn dispatch sync', icon: Navigation, iconBg: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25' },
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
      <div className="mx-auto max-w-7xl space-y-12 py-1 sm:space-y-16 sm:py-4">
        {/* Flagship iOS 26 Liquid Glass Hero */}
        <section className="home-hero relative overflow-hidden rounded-[36px] px-6 py-12 sm:px-12 sm:py-18 lg:px-16 lg:py-22">
          <div className="relative z-10 grid items-center gap-12 lg:grid-cols-[1.18fr_0.82fr]">
            <div className="space-y-6">
              {/* Floating Liquid Glass Status Pills */}
              <div className="inline-flex flex-wrap items-center gap-2.5">
                <span className="ios-tile inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#249c6e]" />
                  Coastal Karnataka · Live Grid
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-700 backdrop-blur-md dark:border-rose-400/30 dark:text-rose-300">
                  <Activity className="h-3.5 w-3.5" /> Emergency Network
                </span>
              </div>

              {/* Monumental iOS 26 SF Pro Display Headline */}
              <h1 className="max-w-3xl text-[2.85rem] font-semibold leading-[0.98] tracking-[-0.04em] text-slate-950 dark:text-white sm:text-6xl lg:text-[4.85rem]">
                Every second
                <br />
                <span className="bg-gradient-to-r from-amber-600 via-amber-400 to-rose-500 bg-clip-text text-transparent dark:from-amber-200 dark:via-amber-300 dark:to-rose-400">
                  engineered
                </span>{' '}
                to
                <br />
                save a life.
              </h1>

              <p className="text-sm font-semibold tracking-[0.04em] text-slate-800 dark:text-slate-200 sm:text-base">
                {BRAND_TAGLINE}
              </p>

              <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300/90 sm:text-base">
                <span className="font-semibold text-slate-950 dark:text-white">Making Emergency Donor Discovery Faster and Easier.</span>{' '}
                When trauma strikes, RaktaRun brings nearby hospital-screened donors and emergency blood banks together inside one calm, instant interface.
              </p>

              {/* Liquid Glass Capsule CTAs */}
              <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:items-center">
                <Link
                  to="/register"
                  className="luxury-btn-primary luxury-btn-sheen inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
                >
                  <span>Join Donor Network</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/hero-wall"
                  className="luxury-btn-glass inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold"
                >
                  <span>Explore Heroes</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Hospital-screened
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Live GPS dispatch
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-rose-600 dark:text-rose-400" /> Udupi & Mangaluru
                </span>
              </div>
            </div>

            {/* Right: iOS 26 Optical Liquid Glass Lens Pedestal SVG Graphic */}
            <div className="relative mx-auto hidden w-full max-w-md flex-col items-center justify-center lg:flex">
              <div className="relative flex aspect-square w-full items-center justify-center">
                {/* Ambient halo behind lens */}
                <div className="ios-pulse-halo pointer-events-none absolute inset-10 rounded-full bg-gradient-to-tr from-rose-500/25 via-amber-400/20 to-sky-400/15 blur-2xl" />

                {/* Precision Optical SVG Rings */}
                <svg className="ios-ring-spin pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 400 400" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="iosLensGradA" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#f0daa3" stopOpacity="0.85" />
                      <stop offset="0.5" stopColor="#ee5961" stopOpacity="0.55" />
                      <stop offset="1" stopColor="#83c2ff" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  <circle cx="200" cy="200" r="186" stroke="url(#iosLensGradA)" strokeWidth="1.2" strokeDasharray="8 10" />
                  <circle cx="200" cy="200" r="160" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
                </svg>

                <svg className="ios-ring-spin-reverse pointer-events-none absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)]" viewBox="0 0 360 360" fill="none" aria-hidden="true">
                  <circle cx="180" cy="180" r="164" stroke="url(#iosLensGradA)" strokeWidth="1.5" strokeDasharray="60 180" strokeLinecap="round" />
                </svg>

                {/* Central Frosted Liquid Glass Disc */}
                <div className="ios-glass relative z-10 flex h-72 w-72 items-center justify-center rounded-full p-9 dark:bg-black/45">
                  <RaktaRunLogo size="hero" theme="auto" className="transition-transform duration-700 hover:scale-105" />
                </div>

                {/* Floating Glass Telemetry Widget Capsules */}
                <div className="ios-glass absolute -left-6 top-6 z-20 flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 shadow-xl">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-600 dark:text-rose-300">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <p className="font-mono-tech text-sm font-semibold text-slate-950 dark:text-white">7.2 min</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">Avg Dispatch</p>
                  </div>
                </div>

                <div className="ios-glass absolute -right-4 bottom-8 z-20 flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 shadow-xl">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                    <Navigation className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-slate-950 dark:text-white">GPS Locked</p>
                    <p className="font-mono-tech text-[11px] text-slate-600 dark:text-slate-300">13.34°N · 74.74°E</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="crimson-lightbar pointer-events-none absolute inset-x-10 bottom-0 opacity-80 rounded-full" />
        </section>

        {/* Floating Liquid Glass Metrics Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ label, value, detail, icon: Icon, iconBg }) => (
            <div
              key={label}
              className="ios-glass ios-glass-interactive flex flex-col justify-between rounded-[28px] p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-2xl border backdrop-blur-md ${iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-5 font-mono-tech text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                {value}
              </p>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                {detail}
              </p>
            </div>
          ))}
        </section>

        {/* Response Architecture Liquid Glass Sheet with SVG Waveform */}
        <section className="ios-glass relative overflow-hidden rounded-[36px] p-7 sm:p-12 lg:p-14">
          <div className="relative z-10 grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
            <div className="space-y-5">
              <span className="ios-tile inline-flex rounded-full px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                Response Architecture
              </span>
              <h2 className="text-3xl font-semibold leading-[1.06] tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                Built for speed.
                <br />
                <span className="text-rose-600 dark:text-rose-400">Guided with calm.</span>
              </h2>
              <p className="max-w-md text-sm leading-7 text-slate-600 dark:text-slate-300">
                Every stage from emergency requisition to hospital handover is designed with unmistakable iOS clarity when minutes matter.
              </p>

              {/* Inline SVG Live Pulse Graphic */}
              <div className="ios-tile overflow-hidden rounded-2xl p-4">
                <svg viewBox="0 0 360 64" className="h-14 w-full" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="ecgGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#e5c67d" stopOpacity="0.2" />
                      <stop offset="0.35" stopColor="#ee5961" />
                      <stop offset="0.65" stopColor="#f0daa3" />
                      <stop offset="1" stopColor="#4da3ff" stopOpacity="0.25" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 36 H70 L86 36 L98 14 L112 54 L126 6 L140 58 L152 30 L166 36 H225 L238 22 L252 46 L266 12 L280 50 L292 36 H360"
                    stroke="url(#ecgGrad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="mt-1 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span>Dispatch Telemetry</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Nominal · Active</span>
                </div>
              </div>
            </div>

            <div className="space-y-3.5">
              {protocolSteps.map((step) => (
                <div key={step.index} className="ios-tile ios-glass-interactive flex items-start gap-5 rounded-[24px] p-5 sm:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-400/20 border border-white/40 dark:border-white/15 font-mono-tech text-sm font-semibold text-amber-800 dark:text-amber-300">
                    {step.index}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-950 dark:text-white">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Blood Compatibility Matrix (iOS 26 Segmented Glass Control) */}
        <section className="ios-glass rounded-[36px] px-6 py-12 sm:px-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="ios-tile inline-flex rounded-full px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              Compatibility Matrix
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Verify Who Your Blood Group Saves
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
              Select a blood group to preview emergency red-cell compatibility.
            </p>

            {/* iOS 26 Glass Segmented Control */}
            <div className="mt-8 grid grid-cols-4 gap-1.5 rounded-[22px] border border-slate-200/70 bg-black/[0.04] p-1.5 backdrop-blur-xl sm:grid-cols-8 sm:rounded-full dark:border-white/12 dark:bg-white/[0.05]">
              {Object.keys(COMPATIBILITY_DATA).map((grp) => {
                const active = selectedGroup === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setSelectedGroup(grp)}
                    className={`h-11 rounded-full font-mono-tech text-sm font-semibold transition-all active:scale-95 ${
                      active
                        ? 'luxury-btn-primary text-white shadow-lg'
                        : 'text-slate-700 hover:bg-black/[0.05] dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {grp}
                  </button>
                );
              })}
            </div>

            {/* Concentric Glass Readout Tile */}
            <div className="ios-tile mt-7 rounded-[26px] p-6 text-left sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-5 sm:flex-row sm:items-center dark:border-white/10">
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Selected Blood Group</span>
                  <p className="mt-1 font-mono-tech text-4xl font-semibold text-slate-950 dark:text-white">
                    {selectedGroup}
                  </p>
                </div>
                {compInfo.isUniversal && (
                  <span className="inline-flex self-start items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-800 dark:border-amber-300/40 dark:text-amber-200">
                    <Award className="h-4 w-4" /> Universal Emergency Donor
                  </span>
                )}
              </div>

              <div className="mt-5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Compatible Recipients</span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {compInfo.canGiveTo.map((target) => (
                    <span
                      key={target}
                      className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-1.5 font-mono-tech text-xs font-semibold text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/16 dark:text-rose-200"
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

        {/* Hall of Fame Liquid Glass Banner */}
        <section className="ios-glass relative overflow-hidden rounded-[36px] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-96 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/14 px-4 py-1.5 text-xs font-semibold text-amber-800 dark:border-amber-300/30 dark:text-amber-200">
              <ShieldCheck className="h-4 w-4" />
              <span>Coastal Karnataka Hall of Fame</span>
            </span>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Honoring Verified Life Savers
            </h2>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              Every answered dispatch and completed hospital donation earns verified recognition badges and custom shareable Liquid Glass hero cards.
            </p>
            <div className="pt-2">
              <Link
                to="/hero-wall"
                className="luxury-btn-gold luxury-btn-sheen inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold"
              >
                <span>View Hero Leaderboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Meet the Team — Pratheek S Shetty FIRST (01 · Founder) */}
        <section id="meet-the-team" className="founders-teaser relative isolate overflow-hidden rounded-[36px] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="relative">
            <span className="ios-tile inline-flex rounded-full px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              Leadership & Founding Team
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              The People Behind RaktaRun
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-600 dark:text-slate-300">
              Building a faster, more resilient emergency blood donor network for coastal Karnataka.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {teamMembers.map((person, index) => (
                <article
                  key={person.name}
                  className={`team-card ios-tile ios-glass-interactive group overflow-hidden rounded-[28px] p-2 text-left ${
                    person.isFounder ? 'ring-1 ring-amber-400/60 dark:ring-amber-300/50' : ''
                  }`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-slate-950">
                    <img
                      src={person.image}
                      alt={person.name}
                      loading="lazy"
                      className={`team-photo ${person.cropClass || ''} h-full w-full object-cover object-top transition duration-700`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold backdrop-blur-xl ${
                        person.isFounder
                          ? 'border border-amber-200/80 bg-amber-300/90 text-slate-950 shadow-lg'
                          : 'border border-white/30 bg-black/50 text-white'
                      }`}
                    >
                      0{index + 1}{person.isFounder ? ' · Founder' : ''}
                    </span>
                  </div>
                  <div className="px-3 py-4">
                    <h3 className="text-base font-semibold tracking-tight text-slate-950 dark:text-white">
                      {person.name}
                    </h3>
                    <p
                      className={`mt-0.5 text-xs font-semibold ${
                        person.isFounder
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-rose-600 dark:text-rose-400'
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
              className="founders-glass-button mt-10 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              <Users className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <span>Discover Our Story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Floating Liquid Glass Footer */}
        <footer className="ios-glass rounded-[28px] px-6 py-5 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-3.5">
              <RaktaRunLogo size="sm" />
              <p className="max-w-52 text-xs font-medium leading-snug text-slate-700 dark:text-slate-200">
                {BRAND_TAGLINE}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
              <Link to="/about" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Heritage</Link>
              <Link to="/hero-wall" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Heroes Wall</Link>
              <Link to="/register/hospital" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Hospitals</Link>
              <Link to="/login" className="hover:text-amber-700 dark:hover:text-amber-300 transition">Sign In</Link>
            </div>
            <p className="font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
              © 2026 RaktaRun
            </p>
          </div>
        </footer>
      </div>
    </AppLayout>
  );
}
