import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, HeartPulse, MapPin, ShieldCheck, Users } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';

const founders = [
  { name: 'Pratheek S Shetty', role: 'Founder', number: '01', image: '/team/pratheek-s-shetty.jpeg', cropClass: '' },
  { name: 'Maneesh Bailady', role: 'Co-Founder', number: '02', image: '/team/maneesh-bailady.jpeg', cropClass: '' },
  { name: 'Sudeep Shetty', role: 'Co-Founder', number: '03', image: '/team/sudeep-shetty.jpeg', cropClass: 'team-photo-sudeep' },
  { name: 'Banish Devadiga', role: 'Co-Founder', number: '04', image: '/team/banish-devadiga.jpeg', cropClass: 'team-photo-banish' },
];

export default function AboutPage() {
  const [activeFounder, setActiveFounder] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActiveFounder((current) => (current + 1) % founders.length), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const founder = founders[activeFounder];

  return (
    <AppLayout withSidebar={false}>
      <div className="mx-auto max-w-6xl space-y-12 py-2 sm:py-6">
        <section className="carbon-sheen atelier-frame relative overflow-hidden rounded-md border border-amber-300/20 bg-slate-950 px-6 py-14 text-white shadow-2xl sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-12 -top-24 h-80 w-80 rounded-full bg-rose-600/20 blur-[100px]" />
          <div className="relative max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-sm border border-amber-300/30 bg-amber-300/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300">
              <HeartPulse className="h-3.5 w-3.5" /> Heritage & Mission
            </span>
            <h1 className="text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
              A nearby donor can change everything.
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300/90 sm:text-base">
              RaktaRun connects hospitals, blood banks, and screened donors across coastal Karnataka. The network helps care teams share urgent needs with eligible donors close to the facility—faster, clearer, and verified.
            </p>
            <Link
              to="/register"
              className="luxury-btn-primary luxury-btn-sheen inline-flex items-center gap-2.5 rounded-sm px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
            >
              Join the Network <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="crimson-lightbar pointer-events-none absolute inset-x-0 bottom-0" />
        </section>

        <section className="grid gap-px overflow-hidden rounded-md border border-slate-300/70 bg-slate-300/70 sm:grid-cols-3 dark:border-amber-300/20 dark:bg-white/10">
          {[
            { icon: MapPin, index: '01', title: 'Local by Design', text: 'Location-based matching keeps urgent requests tightly focused on the responders closest to the facility.' },
            { icon: ShieldCheck, index: '02', title: 'Screened & Verified', text: 'Every donor and healthcare authority undergoes structured verification before accessing live dispatch.' },
            { icon: Users, index: '03', title: 'Community Powered', text: 'Hospitals, blood banks, donors, and neighbors operate as one coordinated coastal network.' },
          ].map(({ icon: Icon, index, title, text }) => (
            <article key={title} className="bg-slate-50/95 p-7 dark:bg-[#0c0d10]">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-700 dark:text-amber-300">
                  PILLAR // {index}
                </span>
                <Icon className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              </div>
              <h2 className="mt-5 text-base font-semibold uppercase tracking-[0.14em] text-slate-950 dark:text-white">{title}</h2>
              <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-400">{text}</p>
            </article>
          ))}
        </section>

        <section className="founder-carousel atelier-frame relative overflow-hidden rounded-md p-6 sm:p-12">
          <div className="relative mb-8 max-w-2xl">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-amber-700 dark:text-amber-300">
              The Founding Team
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Founder & Co-Founders
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Meet the student team behind a faster, more connected blood donor network.
            </p>
          </div>
          <div className="relative grid gap-8 sm:grid-cols-[0.8fr_1.2fr] sm:items-center">
            <div className="founder-portrait mx-auto aspect-[4/5] w-full max-w-[18rem] overflow-hidden rounded-sm">
              <img src={founder.image} alt={founder.name} className={`team-photo ${founder.cropClass || ''} h-full w-full object-cover object-top transition duration-500`} />
            </div>
            <div key={founder.name} className="founder-slide py-2 sm:py-6" aria-live="polite" aria-atomic="true">
              <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-700 dark:text-amber-300">
                {founder.role} · {founder.number} / 04
              </span>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                {founder.name}
              </h3>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                NMAMIT · {founder.role}
              </p>
              <div className="heritage-rule my-5 max-w-xs" />
              <p className="max-w-lg text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                Part of the founding team engineering RaktaRun to connect nearby screened donors with trauma care hospitals across coastal Karnataka.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Previous founder"
                  onClick={() => setActiveFounder((activeFounder + founders.length - 1) % founders.length)}
                  className="founder-control"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next founder"
                  onClick={() => setActiveFounder((activeFounder + 1) % founders.length)}
                  className="founder-control"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="ml-2 flex items-center gap-2" aria-label={`Team member ${activeFounder + 1} of ${founders.length}`}>
                  {founders.map((person, index) => (
                    <button
                      key={person.name}
                      type="button"
                      aria-label={`Show ${person.name}`}
                      aria-current={index === activeFounder ? 'true' : undefined}
                      onClick={() => setActiveFounder(index)}
                      className={`founder-dot ${index === activeFounder ? 'is-active' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-md border border-amber-600/30 bg-gradient-to-br from-amber-50 via-slate-50 to-rose-50/50 p-8 text-center dark:border-amber-300/25 dark:from-[#12100b] dark:via-[#0a0b0e] dark:to-[#17090b] sm:p-12">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Every verified responder strengthens the grid.
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Register as a medically screened donor or enroll your healthcare authority to join RaktaRun.
          </p>
          <Link
            to="/register"
            className="luxury-btn-gold luxury-btn-sheen mt-6 inline-flex items-center gap-2.5 rounded-sm px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
          >
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </AppLayout>
  );
}
