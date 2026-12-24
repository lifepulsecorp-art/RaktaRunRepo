import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Share2, Camera, Sparkles, Lock, MapPin, HeartPulse, ShieldCheck, Users, ArrowUpRight, Droplets } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../components/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

type Hero = { id: string; displayName: string; district: string; bloodGroup: string; donations: number; responses: number; badges: string[]; profilePhotoUrl?: string | null };

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, "Helvetica Neue", Arial, sans-serif';

const BADGE_LABELS: Record<string, { label: string; icon: string }> = {
  life_pulse_hero: { label: 'RaktaRun Hero', icon: '✦' },
  rapid_responder: { label: 'Rapid Responder', icon: '›' },
  repeat_hero: { label: 'Repeat Hero', icon: '◆' },
  rare_blood_hero: { label: 'Rare Blood Hero', icon: '◇' },
  community_champion: { label: 'Community Champion', icon: '✧' },
};

function makeLandscapeCard(hero: Hero) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
  gradient.addColorStop(0, '#07080a');
  gradient.addColorStop(0.55, '#12080a');
  gradient.addColorStop(1, '#26090c');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 630);

  // Brass double border frame
  ctx.strokeStyle = 'rgba(223, 192, 123, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 1144, 574);

  // Crimson lightbar accent
  const bar = ctx.createLinearGradient(0, 0, 1200, 0);
  bar.addColorStop(0, 'transparent');
  bar.addColorStop(0.5, '#e0242e');
  bar.addColorStop(1, 'transparent');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 616, 1200, 4);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#dfc07b';
  ctx.font = `600 22px ${SF_FONT}`;
  ctx.fillText('RAKTARUN  ·  EMERGENCY HERO CREDENTIAL', 72, 92);

  ctx.fillStyle = '#f6f4ef';
  ctx.font = `600 70px ${SF_FONT}`;
  ctx.fillText(hero.displayName, 72, 232);

  ctx.font = `500 30px ${SF_FONT}`;
  ctx.fillStyle = '#c2bab0';
  ctx.fillText(`${hero.district.toUpperCase()} DISTRICT  ·  ${hero.bloodGroup} DONOR`, 72, 294);

  ctx.fillStyle = '#dfc07b';
  ctx.font = `600 44px ${SF_FONT}`;
  ctx.fillText(`${hero.donations} Verified Life-Saving Donations`, 72, 412);

  ctx.fillStyle = '#99938a';
  ctx.font = `400 24px ${SF_FONT}`;
  ctx.fillText('“Right Donor. Right Time. More Lives.”', 72, 526);
  return canvas;
}

function makeInstagramStoryCard(hero: Hero) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
  gradient.addColorStop(0, '#050507');
  gradient.addColorStop(0.42, '#14080a');
  gradient.addColorStop(0.75, '#0b0c10');
  gradient.addColorStop(1, '#040405');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1920);

  // Outer brass hairline frame
  ctx.strokeStyle = 'rgba(223, 192, 123, 0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 996, 1836);

  // Top crimson lightbar
  const bar = ctx.createLinearGradient(42, 0, 1038, 0);
  bar.addColorStop(0, 'transparent');
  bar.addColorStop(0.5, '#e0242e');
  bar.addColorStop(1, 'transparent');
  ctx.fillStyle = bar;
  ctx.fillRect(42, 42, 996, 5);

  ctx.fillStyle = '#dfc07b';
  ctx.font = `600 42px ${SF_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('RAKTARUN HERO', 540, 215);

  ctx.fillStyle = '#99938a';
  ctx.font = `500 24px ${SF_FONT}`;
  ctx.fillText('COASTAL KARNATAKA EMERGENCY GRID', 540, 272);

  // Central obsidian plate
  ctx.fillStyle = 'rgba(15, 16, 20, 0.9)';
  ctx.beginPath();
  ctx.roundRect(100, 365, 880, 960, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(223, 192, 123, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#dfc07b';
  ctx.font = `600 26px ${SF_FONT}`;
  ctx.fillText('VERIFIED EMERGENCY RESPONDER', 540, 465);

  ctx.fillStyle = '#f6f4ef';
  ctx.font = `600 72px ${SF_FONT}`;
  ctx.fillText(hero.displayName, 540, 565);

  ctx.font = `600 42px ${SF_FONT}`;
  ctx.fillStyle = '#e05258';
  ctx.fillText(`${hero.bloodGroup} Blood Donor`, 540, 685);

  ctx.fillStyle = '#c2bab0';
  ctx.font = `500 32px ${SF_FONT}`;
  ctx.fillText(`${hero.district} District  ·  Verified`, 540, 765);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 860);
  ctx.lineTo(860, 860);
  ctx.stroke();

  ctx.fillStyle = '#dfc07b';
  ctx.font = `600 58px ${SF_FONT}`;
  ctx.fillText(`${hero.donations} Life-Saving Donations`, 540, 985);

  ctx.fillStyle = '#a49e94';
  ctx.font = `400 30px ${SF_FONT}`;
  ctx.fillText(`${hero.responses} Emergency Dispatches Answered`, 540, 1060);

  ctx.fillStyle = '#706a61';
  ctx.font = `500 24px ${SF_FONT}`;
  ctx.fillText('OPT-IN COMMUNITY RECOGNITION', 540, 1230);

  ctx.fillStyle = '#f6f4ef';
  ctx.font = `500 48px ${SF_FONT}`;
  ctx.fillText('“He didn’t just receive an alert.', 540, 1465);
  ctx.fillText('He responded.”', 540, 1538);

  ctx.fillStyle = '#e05258';
  ctx.font = `600 38px ${SF_FONT}`;
  ctx.fillText('RAKTARUN', 540, 1690);

  ctx.fillStyle = '#99938a';
  ctx.font = `400 26px ${SF_FONT}`;
  ctx.fillText('Right Donor. Right Time. More Lives.', 540, 1748);

  return canvas;
}

export default function HeroWallPage() {
  const { profile, role } = useAuth();
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/heroes')
      .then(({ data }) => setHeroes(data.heroes))
      .catch(() => setError('Hero profiles are temporarily unavailable.'))
      .finally(() => setIsLoading(false));
  }, []);

  const totals = heroes.reduce((sum, hero) => ({ donations: sum.donations + hero.donations, responses: sum.responses + hero.responses }), { donations: 0, responses: 0 });

  const downloadCard = (hero: Hero, format: 'landscape' | 'story') => {
    if (!profile) {
      window.alert('Please log in to download verified RaktaRun recognition cards.');
      return;
    }
    const canvas = format === 'story' ? makeInstagramStoryCard(hero) : makeLandscapeCard(hero);
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `raktarun-hero-${hero.displayName.toLowerCase().replace(/\s+/g, '-')}-${format}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const headerActions = (
    <div className="flex flex-wrap items-center gap-3">
      {role === 'donor' && (
        <Link
          to="/donor/hero-card"
          className="luxury-btn-primary luxury-btn-sheen inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
        >
          <Camera className="h-3.5 w-3.5" /> Card Studio →
        </Link>
      )}
      <Badge variant="outline">
        <Sparkles className="h-3 w-3 text-amber-600 dark:text-amber-300" /> Opt-In Recognition
      </Badge>
    </div>
  );

  return (
    <AppLayout
      title="RaktaRun Hero Wall"
      subtitle="Celebrating coastal Karnataka donors who responded when seconds counted"
      actions={headerActions}
      withSidebar={Boolean(profile)}
    >
      <div className="relative mx-auto max-w-7xl space-y-10 py-1">
        {/* Luxury Obsidian Hero Header */}
        <section className="carbon-sheen atelier-frame relative overflow-hidden rounded-md border border-amber-600/25 bg-slate-950 p-6 text-slate-50 shadow-2xl sm:p-12 dark:border-amber-300/22">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-rose-600/18 blur-[100px]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="max-w-3xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-sm border border-amber-300/30 bg-amber-300/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Hall of Verified Responders
              </div>
              <h2 className="text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">
                Real people.
                <br />
                <span className="text-amber-300">Extraordinary impact.</span>
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-300/85 sm:text-base">
                Meet screened donors whose verified donations and emergency responses have saved lives across coastal Karnataka. Every profile is published strictly with donor consent.
              </p>
              <div className="flex flex-wrap gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/[0.04] px-3 py-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Verified Impact
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/[0.04] px-3 py-2">
                  <Lock className="h-3.5 w-3.5 text-amber-300" /> Privacy First
                </span>
              </div>
            </div>

            <div className="rounded-sm border border-amber-300/25 bg-[#0a0b0e]/90 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-rose-500/40 bg-rose-600/15 text-rose-400">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">Network Totals</p>
                  <p className="mt-0.5 text-lg font-semibold text-white">Verified Community Output</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-sm border border-white/10 bg-white/[0.02] p-4">
                  <Droplets className="h-4 w-4 text-rose-400" />
                  <p className="mt-3 font-mono-tech text-2xl font-semibold text-white">{totals.donations.toLocaleString()}</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Donations</p>
                </div>
                <div className="rounded-sm border border-white/10 bg-white/[0.02] p-4">
                  <Users className="h-4 w-4 text-amber-300" />
                  <p className="mt-3 font-mono-tech text-2xl font-semibold text-white">{totals.responses.toLocaleString()}</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Dispatches</p>
                </div>
              </div>
            </div>
          </div>
          <div className="crimson-lightbar pointer-events-none absolute inset-x-0 bottom-0" />
        </section>

        {role === 'donor' && (
          <div className="ui-card flex flex-col items-center justify-between gap-4 rounded-md border p-5 sm:flex-row">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-300/30 dark:text-amber-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">Verified Donor Recognition Studio</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Generate high-resolution obsidian story and banner credentials.</p>
              </div>
            </div>
            <Link
              to="/donor/hero-card"
              className="luxury-btn-gold luxury-btn-sheen shrink-0 rounded-sm px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
            >
              Open Card Studio →
            </Link>
          </div>
        )}

        {!profile && (
          <div className="ui-card flex flex-wrap items-center justify-between gap-3 rounded-sm border px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
            <span>Public recognition view. Sign in to download verified high-resolution share credentials.</span>
            <Link to="/login" className="font-semibold uppercase tracking-[0.14em] text-amber-700 hover:underline dark:text-amber-300">Sign In →</Link>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-700 dark:text-amber-300">Verified Roster</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Community Heroes</h3>
          </div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Consent-Verified Entries</p>
        </div>

        {error && <p role="alert" className="rounded-sm border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-300">{error}</p>}
        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading community heroes">
            {[0, 1, 2].map((item) => <div key={item} className="ui-card h-64 animate-pulse rounded-md border" />)}
          </div>
        )}
        {!isLoading && !error && heroes.length === 0 && (
          <div className="ui-card atelier-frame rounded-md border p-12 text-center sm:p-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-sm border border-amber-600/35 bg-amber-500/10 text-amber-700 dark:border-amber-300/30 dark:text-amber-300">
              <Award className="h-7 w-7" />
            </div>
            <h4 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">The roster awaits its first entry.</h4>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">
              Donors who complete a verified donation and opt in for recognition will be honored here.
            </p>
            {!profile && (
              <Link to="/register/donor" className="luxury-btn-primary luxury-btn-sheen mt-6 inline-flex items-center gap-2 rounded-sm px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                Become a Donor <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {heroes.map((hero) => (
            <Card key={hero.id} className="group flex flex-col justify-between overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1">
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative h-16 w-16 shrink-0 rounded-sm border border-amber-600/40 bg-slate-900 p-0.5 dark:border-amber-300/40">
                      <div className="h-full w-full overflow-hidden rounded-[2px] bg-slate-800">
                        {hero.profilePhotoUrl ? (
                          <img src={hero.profilePhotoUrl} alt={`${hero.displayName} profile`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-slate-950 text-xl font-semibold text-amber-300">
                            {hero.displayName.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-sm bg-emerald-600 text-white">
                        <ShieldCheck className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300">Verified Donor</p>
                      <h4 className="mt-1 truncate text-lg font-semibold tracking-tight text-slate-950 dark:text-white">{hero.displayName}</h4>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3" />{hero.district} District
                      </p>
                    </div>
                  </div>
                  <Badge variant="destructive" className="shrink-0 font-mono-tech">{hero.bloodGroup}</Badge>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-slate-200/80 bg-slate-200/80 dark:border-white/10 dark:bg-white/10">
                  <div className="bg-slate-50/90 p-3.5 dark:bg-[#090a0d]">
                    <p className="font-mono-tech text-2xl font-semibold text-emerald-700 dark:text-emerald-300">{hero.donations}</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Donations</p>
                  </div>
                  <div className="bg-slate-50/90 p-3.5 dark:bg-[#090a0d]">
                    <p className="font-mono-tech text-2xl font-semibold text-amber-700 dark:text-amber-300">{hero.responses}</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Responses</p>
                  </div>
                </div>

                <div className="mt-4 flex min-h-7 flex-wrap gap-1.5">
                  {hero.badges.map((badge) => {
                    const info = BADGE_LABELS[badge] || { label: badge.replace(/_/g, ' '), icon: '✦' };
                    return (
                      <span key={badge} className="inline-flex items-center gap-1 rounded-sm border border-amber-600/30 bg-amber-500/8 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-amber-800 dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200">
                        <span>{info.icon}</span>{info.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto border-t border-slate-200/80 bg-slate-100/60 p-4 dark:border-white/10 dark:bg-black/30">
                {profile ? (
                  <div className="space-y-2">
                    <button
                      onClick={() => downloadCard(hero, 'story')}
                      className="luxury-btn-primary luxury-btn-sheen flex w-full items-center justify-center gap-2 rounded-sm py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
                    >
                      <Camera className="h-3.5 w-3.5" /> Story Card (9:16)
                    </button>
                    <button
                      onClick={() => downloadCard(hero, 'landscape')}
                      className="flex w-full items-center justify-center gap-2 rounded-sm border border-slate-300/80 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-700 hover:border-amber-600/60 hover:text-amber-800 dark:border-white/15 dark:text-slate-300 dark:hover:border-amber-300/50 dark:hover:text-amber-200 transition"
                    >
                      <Share2 className="h-3.5 w-3.5" /> Landscape Banner
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-slate-300/80 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600 hover:border-amber-600/50 hover:text-slate-950 dark:border-white/12 dark:text-slate-400 dark:hover:border-amber-300/40 dark:hover:text-white transition"
                  >
                    <Lock className="h-3 w-3 text-amber-700 dark:text-amber-300" /> Login to Download Cards
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
