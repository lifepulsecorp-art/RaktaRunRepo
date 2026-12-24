import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Share2, Camera, Sparkles, Lock, MapPin, HeartPulse, ShieldCheck, Users, ArrowUpRight, Droplets } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../components/AppLayout';
import { Badge } from '../components/ui/Badge';

type Hero = { id: string; displayName: string; district: string; bloodGroup: string; donations: number; responses: number; badges: string[]; profilePhotoUrl?: string | null };

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, "Helvetica Neue", Arial, sans-serif';

const BADGE_LABELS: Record<string, { label: string; icon: string }> = {
  life_pulse_hero: { label: 'RaktaRun Hero', icon: '✦' },
  rapid_responder: { label: 'Rapid Responder', icon: '›' },
  repeat_hero: { label: 'Repeat Hero', icon: '◆' },
  rare_blood_hero: { label: 'Rare Blood Hero', icon: '◇' },
  community_champion: { label: 'Community Champion', icon: '✧' },
};

function drawAurora(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, w, h);

  const g1 = ctx.createRadialGradient(w * 0.16, h * 0.14, 0, w * 0.16, h * 0.14, w * 0.72);
  g1.addColorStop(0, 'rgba(225,45,57,0.34)');
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w * 0.86, h * 0.24, 0, w * 0.86, h * 0.24, w * 0.65);
  g2.addColorStop(0, 'rgba(229,198,125,0.28)');
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  const g3 = ctx.createRadialGradient(w * 0.72, h * 0.86, 0, w * 0.72, h * 0.86, w * 0.65);
  g3.addColorStop(0, 'rgba(77,163,255,0.2)');
  g3.addColorStop(1, 'transparent');
  ctx.fillStyle = g3;
  ctx.fillRect(0, 0, w, h);
}

function makeLandscapeCard(hero: Hero) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawAurora(ctx, 1200, 630);

  // Liquid Glass rounded plate
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(42, 42, 1116, 546, 44);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e5c67d';
  ctx.font = `600 22px ${SF_FONT}`;
  ctx.fillText('RAKTARUN  ·  VERIFIED HERO CREDENTIAL', 96, 126);

  ctx.fillStyle = '#f7f6f4';
  ctx.font = `600 72px ${SF_FONT}`;
  ctx.fillText(hero.displayName, 96, 256);

  ctx.font = `500 30px ${SF_FONT}`;
  ctx.fillStyle = '#c7c2b9';
  ctx.fillText(`${hero.district} District  ·  ${hero.bloodGroup} Donor`, 96, 318);

  ctx.fillStyle = '#e5c67d';
  ctx.font = `600 44px ${SF_FONT}`;
  ctx.fillText(`${hero.donations} Verified Life-Saving Donations`, 96, 426);

  ctx.fillStyle = '#9f9a91';
  ctx.font = `400 24px ${SF_FONT}`;
  ctx.fillText('“Right Donor. Right Time. More Lives.”', 96, 520);
  return canvas;
}

function makeInstagramStoryCard(hero: Hero) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawAurora(ctx, 1080, 1920);

  ctx.fillStyle = '#e5c67d';
  ctx.font = `600 40px ${SF_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('RAKTARUN HERO', 540, 215);

  ctx.fillStyle = '#9f9a91';
  ctx.font = `500 24px ${SF_FONT}`;
  ctx.fillText('Coastal Karnataka Emergency Network', 540, 268);

  // Concentric Liquid Glass card
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(88, 355, 904, 980, 56);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#e5c67d';
  ctx.font = `600 26px ${SF_FONT}`;
  ctx.fillText('VERIFIED EMERGENCY RESPONDER', 540, 468);

  ctx.fillStyle = '#f7f6f4';
  ctx.font = `600 72px ${SF_FONT}`;
  ctx.fillText(hero.displayName, 540, 568);

  ctx.font = `600 42px ${SF_FONT}`;
  ctx.fillStyle = '#ee5961';
  ctx.fillText(`${hero.bloodGroup} Blood Donor`, 540, 688);

  ctx.fillStyle = '#c7c2b9';
  ctx.font = `500 32px ${SF_FONT}`;
  ctx.fillText(`${hero.district} District  ·  Verified`, 540, 768);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 860);
  ctx.lineTo(860, 860);
  ctx.stroke();

  ctx.fillStyle = '#e5c67d';
  ctx.font = `600 58px ${SF_FONT}`;
  ctx.fillText(`${hero.donations} Life-Saving Donations`, 540, 985);

  ctx.fillStyle = '#a6a198';
  ctx.font = `400 30px ${SF_FONT}`;
  ctx.fillText(`${hero.responses} Emergency Dispatches Answered`, 540, 1060);

  ctx.fillStyle = '#f7f6f4';
  ctx.font = `500 48px ${SF_FONT}`;
  ctx.fillText('“He didn’t just receive an alert.', 540, 1465);
  ctx.fillText('He responded.”', 540, 1538);

  ctx.fillStyle = '#ee5961';
  ctx.font = `600 38px ${SF_FONT}`;
  ctx.fillText('RaktaRun', 540, 1690);

  ctx.fillStyle = '#9f9a91';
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
    <div className="flex flex-wrap items-center gap-2.5">
      {role === 'donor' && (
        <Link
          to="/donor/hero-card"
          className="luxury-btn-primary luxury-btn-sheen inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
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
      <div className="relative mx-auto max-w-7xl space-y-8 py-1">
        {/* iOS 26 Liquid Glass Hero Header */}
        <section className="home-hero relative overflow-hidden rounded-[36px] p-7 sm:p-12">
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="max-w-3xl space-y-5">
              <div className="ios-tile inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Hall of Verified Responders
              </div>
              <h2 className="text-4xl font-semibold leading-[1.02] tracking-tight text-slate-950 dark:text-white sm:text-6xl">
                Real people.
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-rose-500 bg-clip-text text-transparent dark:from-amber-200 dark:to-rose-400">
                  Extraordinary impact.
                </span>
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
                Meet screened donors whose verified donations and emergency responses have saved lives across coastal Karnataka. Every profile is published strictly with donor consent.
              </p>
              <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
                <span className="ios-tile inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-slate-700 dark:text-slate-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Verified Impact
                </span>
                <span className="ios-tile inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-slate-700 dark:text-slate-200">
                  <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> Privacy First
                </span>
              </div>
            </div>

            <div className="ios-tile rounded-[28px] p-6">
              <div className="flex items-center gap-3.5 border-b border-slate-200/70 pb-5 dark:border-white/10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">Network Totals</p>
                  <p className="text-lg font-semibold text-slate-950 dark:text-white">Verified Impact</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-white/50 bg-white/40 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                  <Droplets className="h-4 w-4 text-rose-500 dark:text-rose-400" />
                  <p className="mt-3 font-mono-tech text-2xl font-semibold text-slate-950 dark:text-white">{totals.donations.toLocaleString()}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Donations</p>
                </div>
                <div className="rounded-2xl border border-white/50 bg-white/40 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                  <Users className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                  <p className="mt-3 font-mono-tech text-2xl font-semibold text-slate-950 dark:text-white">{totals.responses.toLocaleString()}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Dispatches</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {role === 'donor' && (
          <div className="ios-glass flex flex-col items-center justify-between gap-4 rounded-[26px] p-5 sm:flex-row">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">Verified Donor Recognition Studio</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">Generate high-resolution Liquid Glass story and banner credentials.</p>
              </div>
            </div>
            <Link
              to="/donor/hero-card"
              className="luxury-btn-gold luxury-btn-sheen shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              Open Card Studio →
            </Link>
          </div>
        )}

        {!profile && (
          <div className="ios-glass flex flex-wrap items-center justify-between gap-3 rounded-full px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300">
            <span>Public recognition view. Sign in to download verified high-resolution share credentials.</span>
            <Link to="/login" className="font-semibold text-amber-700 hover:underline dark:text-amber-300">Sign In →</Link>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">Verified Roster</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Community Heroes</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Consent-verified entries</p>
        </div>

        {error && <p role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/12 p-4 text-sm text-rose-800 dark:text-rose-200 backdrop-blur-md">{error}</p>}
        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading community heroes">
            {[0, 1, 2].map((item) => <div key={item} className="ios-glass h-64 animate-pulse rounded-[28px]" />)}
          </div>
        )}
        {!isLoading && !error && heroes.length === 0 && (
          <div className="ios-glass rounded-[32px] p-12 text-center sm:p-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <Award className="h-7 w-7" />
            </div>
            <h4 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">The roster awaits its first entry.</h4>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
              Donors who complete a verified donation and opt in for recognition will be honored here.
            </p>
            {!profile && (
              <Link to="/register/donor" className="luxury-btn-primary luxury-btn-sheen mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white">
                Become a Donor <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {heroes.map((hero) => (
            <div key={hero.id} className="ios-glass ios-glass-interactive group flex flex-col justify-between overflow-hidden rounded-[28px]">
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative h-16 w-16 shrink-0 rounded-2xl border border-white/40 bg-slate-900 p-0.5 dark:border-white/20">
                      <div className="h-full w-full overflow-hidden rounded-[14px] bg-slate-800">
                        {hero.profilePhotoUrl ? (
                          <img src={hero.profilePhotoUrl} alt={`${hero.displayName} profile`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-slate-950 text-xl font-semibold text-amber-300">
                            {hero.displayName.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                        <ShieldCheck className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">Verified Donor</p>
                      <h4 className="mt-0.5 truncate text-lg font-semibold tracking-tight text-slate-950 dark:text-white">{hero.displayName}</h4>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3" />{hero.district} District
                      </p>
                    </div>
                  </div>
                  <Badge variant="destructive" className="shrink-0 font-mono-tech">{hero.bloodGroup}</Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="ios-tile rounded-2xl p-3.5">
                    <p className="font-mono-tech text-2xl font-semibold text-emerald-700 dark:text-emerald-300">{hero.donations}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">Donations</p>
                  </div>
                  <div className="ios-tile rounded-2xl p-3.5">
                    <p className="font-mono-tech text-2xl font-semibold text-amber-700 dark:text-amber-300">{hero.responses}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">Responses</p>
                  </div>
                </div>

                <div className="mt-4 flex min-h-7 flex-wrap gap-1.5">
                  {hero.badges.map((badge) => {
                    const info = BADGE_LABELS[badge] || { label: badge.replace(/_/g, ' '), icon: '✦' };
                    return (
                      <span key={badge} className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-300/25 dark:text-amber-200">
                        <span>{info.icon}</span>{info.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto border-t border-slate-200/70 bg-black/[0.02] p-4 dark:border-white/10 dark:bg-white/[0.02]">
                {profile ? (
                  <div className="space-y-2">
                    <button
                      onClick={() => downloadCard(hero, 'story')}
                      className="luxury-btn-primary luxury-btn-sheen flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-white"
                    >
                      <Camera className="h-3.5 w-3.5" /> Story Card (9:16)
                    </button>
                    <button
                      onClick={() => downloadCard(hero, 'landscape')}
                      className="luxury-btn-glass flex w-full items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold"
                    >
                      <Share2 className="h-3.5 w-3.5" /> Landscape Banner
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="luxury-btn-glass flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold"
                  >
                    <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> Login to Download Cards
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
