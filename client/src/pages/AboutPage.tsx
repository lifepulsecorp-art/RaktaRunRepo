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
      <div className="mx-auto max-w-6xl space-y-10 py-1 sm:py-4">
        <section className="home-hero relative overflow-hidden rounded-[36px] px-7 py-14 sm:px-12 sm:py-18">
          <div className="relative max-w-3xl space-y-6">
            <span className="ios-tile inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <HeartPulse className="h-3.5 w-3.5 text-rose-500" /> Heritage & Mission
            </span>
            <h1 className="text-4xl font-semibold leading-[1.02] tracking-tight text-slate-950 dark:text-white sm:text-6xl">
              A nearby donor can change everything.
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
              RaktaRun connects hospitals, blood banks, and screened donors across coastal Karnataka. The network helps care teams share urgent needs with eligible donors close to the facility—faster, clearer, and verified.
            </p>
            <Link
              to="/register"
              className="luxury-btn-primary luxury-btn-sheen inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
            >
              Join the Network <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="crimson-lightbar pointer-events-none absolute inset-x-10 bottom-0 opacity-80 rounded-full" />
        </section>

        <section className="grid gap-5 sm:grid-cols-3">
          {[
            { icon: MapPin, title: 'Local by Design', text: 'Location-based matching keeps urgent requests tightly focused on the responders closest to the facility.', tint: 'bg-rose-500/15 text-rose-600 dark:text-rose-300' },
            { icon: ShieldCheck, title: 'Screened & Verified', text: 'Every donor and healthcare authority undergoes structured verification before accessing live dispatch.', tint: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
            { icon: Users, title: 'Community Powered', text: 'Hospitals, blood banks, donors, and neighbors operate as one coordinated coastal network.', tint: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
          ].map(({ icon: Icon, title, text, tint }) => (
            <article key={title} className="ios-glass ios-glass-interactive rounded-[28px] p-7">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-lg font-semibold text-slate-950 dark:text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
            </article>
          ))}
        </section>

        <section className="founder-carousel relative overflow-hidden rounded-[36px] p-7 sm:p-12">
          <div className="relative mb-8 max-w-2xl">
            <span className="ios-tile inline-flex rounded-full px-3.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              The Founding Team
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Founder & Co-Founders
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Meet the student team behind a faster, more connected blood donor network.
            </p>
          </div>
          <div className="relative grid gap-8 sm:grid-cols-[0.8fr_1.2fr] sm:items-center">
            <div className="ios-tile mx-auto w-full max-w-[19rem] rounded-[30px] p-2">
              <div className="founder-portrait aspect-[4/5] w-full overflow-hidden rounded-[24px]">
                <img src={founder.image} alt={founder.name} className={`team-photo ${founder.cropClass || ''} h-full w-full object-cover object-top transition duration-500`} />
              </div>
            </div>
            <div key={founder.name} className="founder-slide py-2 sm:py-6" aria-live="polite" aria-atomic="true">
              <span className="inline-flex items-center rounded-full border border-amber-500/35 bg-amber-500/12 px-3.5 py-1 font-mono-tech text-xs font-semibold text-amber-800 dark:border-amber-300/35 dark:text-amber-200">
                {founder.role} · {founder.number} / 04
              </span>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                {founder.name}
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                NMAMIT · {founder.role}
              </p>
              <div className="ios-specular-rule my-5 max-w-xs" />
              <p className="max-w-lg text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                Part of the founding team engineering RaktaRun to connect nearby screened donors with trauma care hospitals across coastal Karnataka.
              </p>
              <div className="mt-8 flex items-center gap-3.5">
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

        <section className="ios-glass rounded-[36px] p-9 text-center sm:p-14">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Every verified responder strengthens the grid.
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Register as a medically screened donor or enroll your healthcare authority to join RaktaRun.
          </p>
          <Link
            to="/register"
            className="luxury-btn-gold luxury-btn-sheen mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold"
          >
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </AppLayout>
  );
}
