import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Camera, Share2, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { AppLayout } from '../../components/AppLayout';

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, "Helvetica Neue", Arial, sans-serif';

const BADGE_DESCRIPTIONS: Record<string, { label: string; icon: string; desc: string }> = {
  life_pulse_hero: { label: 'RaktaRun Hero', icon: '✦', desc: 'Responded to your first verified hospital emergency dispatch.' },
  rapid_responder: { label: 'Rapid Responder', icon: '›', desc: 'Accepted alert promptly and arrived within required trauma window.' },
  repeat_hero: { label: 'Repeat Hero', icon: '◆', desc: 'Supported 3 or more verified life-saving emergency requests.' },
  rare_blood_hero: { label: 'Rare Blood Hero', icon: '◇', desc: 'Screened donor with high-priority Rh-negative blood group.' },
  community_champion: { label: 'Community Champion', icon: '✧', desc: 'Active contributor to regional blood awareness and public mobilisation.' },
};

export const DonorHeroCardPage: React.FC = () => {
  const { roleData } = useAuth();
  const [format, setFormat] = useState<'story' | 'landscape'>('story');
  const [consent, setConsent] = useState(Boolean(roleData?.publicHeroConsent));
  const [consentNotice, setConsentNotice] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const heroName = roleData?.fullName || 'Verified Donor';
  const bloodGroup = roleData?.bloodGroup || 'O+';
  const district = roleData?.homeLocality?.toLowerCase().includes('mangal') ? 'Dakshina Kannada' : 'Udupi';
  const totalDonations = roleData?.heroStats?.totalDonations || 0;
  const totalResponses = roleData?.heroStats?.totalEmergencyResponses || 0;
  const badges = roleData?.heroStats?.badges || ['life_pulse_hero'];

  const drawCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (format === 'story') {
      canvas.width = 1080;
      canvas.height = 1920;

      const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
      gradient.addColorStop(0, '#050507');
      gradient.addColorStop(0.42, '#14080a');
      gradient.addColorStop(0.75, '#0b0c10');
      gradient.addColorStop(1, '#040405');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1920);

      ctx.strokeStyle = 'rgba(223, 192, 123, 0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, 996, 1836);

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
      ctx.fillText(heroName, 540, 565);

      ctx.font = `600 42px ${SF_FONT}`;
      ctx.fillStyle = '#e05258';
      ctx.fillText(`${bloodGroup} Blood Donor`, 540, 685);

      ctx.fillStyle = '#c2bab0';
      ctx.font = `500 32px ${SF_FONT}`;
      ctx.fillText(`${district} District  ·  Verified`, 540, 765);

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(220, 860);
      ctx.lineTo(860, 860);
      ctx.stroke();

      ctx.fillStyle = '#dfc07b';
      ctx.font = `600 58px ${SF_FONT}`;
      ctx.fillText(`${totalDonations} Life-Saving Donations`, 540, 985);

      ctx.fillStyle = '#a49e94';
      ctx.font = `400 30px ${SF_FONT}`;
      ctx.fillText(`${totalResponses} Emergency Dispatches Answered`, 540, 1060);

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
    } else {
      canvas.width = 1200;
      canvas.height = 630;

      const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
      gradient.addColorStop(0, '#07080a');
      gradient.addColorStop(0.55, '#12080a');
      gradient.addColorStop(1, '#26090c');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1200, 630);

      ctx.strokeStyle = 'rgba(223, 192, 123, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 1144, 574);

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
      ctx.fillText(heroName, 72, 232);

      ctx.font = `500 30px ${SF_FONT}`;
      ctx.fillStyle = '#c2bab0';
      ctx.fillText(`${district.toUpperCase()} DISTRICT  ·  ${bloodGroup} DONOR`, 72, 294);

      ctx.fillStyle = '#dfc07b';
      ctx.font = `600 44px ${SF_FONT}`;
      ctx.fillText(`${totalDonations} Verified Life-Saving Donations`, 72, 412);

      ctx.fillStyle = '#99938a';
      ctx.font = `400 24px ${SF_FONT}`;
      ctx.fillText('“Right Donor. Right Time. More Lives.”', 72, 526);
    }
  };

  useEffect(() => {
    drawCard();
  }, [format, heroName, bloodGroup, district, totalDonations, totalResponses]);

  const downloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `raktarun-my-hero-card-${format}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const toggleConsent = async (val: boolean) => {
    setConsent(val);
    setConsentNotice('');
    try {
      await api.put('/donors/me/public-hero-consent', { enabled: val });
      setConsentNotice(val ? 'Featured on Public Hero Wall!' : 'Set to Private.');
      setTimeout(() => setConsentNotice(''), 3000);
    } catch {
      setConsent(!val);
    }
  };

  return (
    <AppLayout
      title="My Hero Recognition Studio"
      subtitle="Preview & download your verified life-saving contribution cards"
      actions={
        <Link
          to="/hero-wall"
          className="inline-flex items-center gap-1.5 rounded-sm border border-amber-600/35 bg-amber-500/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-800 hover:border-amber-600/60 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-300 transition"
        >
          <Sparkles className="h-3.5 w-3.5" /> Public Hero Wall →
        </Link>
      }
      withSidebar={true}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
        {/* Card Preview Column */}
        <div className="ui-card atelier-frame rounded-md border p-6 flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="h-4 w-4 text-amber-700 dark:text-amber-300" /> Live Credential Preview
            </h2>
            <div className="flex rounded-sm border border-slate-300/80 bg-slate-100 p-0.5 dark:border-white/15 dark:bg-black/60 text-[10px] font-semibold uppercase tracking-[0.14em]">
              <button
                onClick={() => setFormat('story')}
                className={`rounded-[2px] px-3 py-1.5 transition ${format === 'story' ? 'luxury-btn-primary text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'}`}
              >
                Story (9:16)
              </button>
              <button
                onClick={() => setFormat('landscape')}
                className={`rounded-[2px] px-3 py-1.5 transition ${format === 'landscape' ? 'luxury-btn-primary text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'}`}
              >
                Banner
              </button>
            </div>
          </div>

          <div className="w-full flex justify-center rounded-sm border border-slate-200 bg-slate-950/90 p-5 overflow-hidden dark:border-white/10">
            <canvas
              ref={canvasRef}
              className="rounded-sm shadow-2xl border border-amber-300/20"
              style={{
                maxHeight: format === 'story' ? '540px' : '260px',
                width: 'auto',
                objectFit: 'contain',
              }}
            />
          </div>

          <div className="mt-6 w-full flex flex-col sm:flex-row gap-3">
            <button
              onClick={downloadCard}
              className="luxury-btn-gold luxury-btn-sheen flex-1 flex items-center justify-center gap-2 rounded-sm py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
            >
              <Download className="h-4 w-4" /> Download High-Res PNG ({format === 'story' ? '1080×1920' : '1200×630'})
            </button>
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Certified by RaktaRun Emergency Network for Udupi & Dakshina Kannada.
          </p>
        </div>

        {/* Donor Stats & Consent Column */}
        <div className="space-y-6">
          <div className="ui-card rounded-md border p-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-rose-500/35 bg-rose-500/10 font-mono-tech text-lg font-semibold text-rose-700 dark:text-rose-400">
                {bloodGroup}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-slate-950 dark:text-white">{heroName}</h3>
                <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{district} · Verified Donor</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-slate-200/80 bg-slate-200/80 text-center dark:border-white/10 dark:bg-white/10">
              <div className="bg-slate-50 p-4 dark:bg-[#090a0d]">
                <span className="font-mono-tech text-3xl font-semibold text-emerald-700 dark:text-emerald-300">{totalDonations}</span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mt-1">Donations</p>
              </div>
              <div className="bg-slate-50 p-4 dark:bg-[#090a0d]">
                <span className="font-mono-tech text-3xl font-semibold text-amber-700 dark:text-amber-300">{totalResponses}</span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mt-1">Dispatches</p>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-3">Earned Honors</h4>
              <div className="space-y-2">
                {badges.map((b: string) => {
                  const info = BADGE_DESCRIPTIONS[b] || { label: b.replace(/_/g, ' '), icon: '✦', desc: 'Verified emergency contribution.' };
                  return (
                    <div key={b} className="flex items-start gap-3 rounded-sm border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-black/40">
                      <span className="text-lg text-amber-700 dark:text-amber-300">{info.icon}</span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">{info.label}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{info.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="ui-card rounded-md border p-6">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-900 dark:text-white flex items-center gap-2">
                <Share2 className="h-4 w-4 text-amber-700 dark:text-amber-300" /> Public Hero Wall Setting
              </h4>
              {consentNotice && <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">{consentNotice}</span>}
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              When enabled, your first name, blood group, and completed donation count appear on the public RaktaRun Hero Wall. Exact location and contact details stay strictly private.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-sm border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-black/40">
              <div>
                <span className="block text-xs font-semibold text-slate-900 dark:text-white">Feature profile on Public Hero Wall</span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {consent ? 'Visible to community' : 'Kept private'}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={consent}
                onClick={() => toggleConsent(!consent)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                  consent ? 'bg-emerald-600' : 'bg-slate-400 dark:bg-slate-700'
                }`}
                title="Toggle public recognition on hero wall"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                    consent ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default DonorHeroCardPage;
