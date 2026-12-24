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

      drawAurora(ctx, 1080, 1920);

      ctx.fillStyle = '#e5c67d';
      ctx.font = `600 40px ${SF_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('RAKTARUN HERO', 540, 215);

      ctx.fillStyle = '#9f9a91';
      ctx.font = `500 24px ${SF_FONT}`;
      ctx.fillText('Coastal Karnataka Emergency Network', 540, 268);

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
      ctx.fillText(heroName, 540, 568);

      ctx.font = `600 42px ${SF_FONT}`;
      ctx.fillStyle = '#ee5961';
      ctx.fillText(`${bloodGroup} Blood Donor`, 540, 688);

      ctx.fillStyle = '#c7c2b9';
      ctx.font = `500 32px ${SF_FONT}`;
      ctx.fillText(`${district} District  ·  Verified`, 540, 768);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(220, 860);
      ctx.lineTo(860, 860);
      ctx.stroke();

      ctx.fillStyle = '#e5c67d';
      ctx.font = `600 58px ${SF_FONT}`;
      ctx.fillText(`${totalDonations} Life-Saving Donations`, 540, 985);

      ctx.fillStyle = '#a6a198';
      ctx.font = `400 30px ${SF_FONT}`;
      ctx.fillText(`${totalResponses} Emergency Dispatches Answered`, 540, 1060);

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
    } else {
      canvas.width = 1200;
      canvas.height = 630;

      drawAurora(ctx, 1200, 630);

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
      ctx.fillText(heroName, 96, 256);

      ctx.font = `500 30px ${SF_FONT}`;
      ctx.fillStyle = '#c7c2b9';
      ctx.fillText(`${district} District  ·  ${bloodGroup} Donor`, 96, 318);

      ctx.fillStyle = '#e5c67d';
      ctx.font = `600 44px ${SF_FONT}`;
      ctx.fillText(`${totalDonations} Verified Life-Saving Donations`, 96, 426);

      ctx.fillStyle = '#9f9a91';
      ctx.font = `400 24px ${SF_FONT}`;
      ctx.fillText('“Right Donor. Right Time. More Lives.”', 96, 520);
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
      subtitle="Preview & download your verified Liquid Glass hero cards"
      actions={
        <Link
          to="/hero-wall"
          className="luxury-btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> Public Hero Wall →
        </Link>
      }
      withSidebar={true}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
        <div className="ios-glass rounded-[32px] p-6 sm:p-7 flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white flex items-center gap-2">
              <Camera className="h-4 w-4 text-amber-700 dark:text-amber-300" /> Live Credential Preview
            </h2>
            <div className="flex rounded-full border border-slate-200/70 bg-black/[0.04] p-1 dark:border-white/12 dark:bg-white/[0.06] text-xs font-semibold">
              <button
                onClick={() => setFormat('story')}
                className={`rounded-full px-3.5 py-1.5 transition ${format === 'story' ? 'luxury-btn-primary text-white' : 'text-slate-600 dark:text-slate-300'}`}
              >
                Story (9:16)
              </button>
              <button
                onClick={() => setFormat('landscape')}
                className={`rounded-full px-3.5 py-1.5 transition ${format === 'landscape' ? 'luxury-btn-primary text-white' : 'text-slate-600 dark:text-slate-300'}`}
              >
                Banner
              </button>
            </div>
          </div>

          <div className="ios-tile w-full flex justify-center rounded-[26px] p-5 overflow-hidden">
            <canvas
              ref={canvasRef}
              className="rounded-3xl shadow-2xl border border-white/20"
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
              className="luxury-btn-gold luxury-btn-sheen flex-1 flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" /> Download High-Res PNG ({format === 'story' ? '1080×1920' : '1200×630'})
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center">
            Certified by RaktaRun Emergency Network for Udupi & Dakshina Kannada.
          </p>
        </div>

        <div className="space-y-6">
          <div className="ios-glass rounded-[32px] p-6 sm:p-7">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/35 bg-rose-500/15 font-mono-tech text-lg font-semibold text-rose-700 dark:text-rose-300">
                {bloodGroup}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-slate-950 dark:text-white">{heroName}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{district} · Verified Donor</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3.5 text-center">
              <div className="ios-tile rounded-[22px] p-4">
                <span className="font-mono-tech text-3xl font-semibold text-emerald-700 dark:text-emerald-300">{totalDonations}</span>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Donations</p>
              </div>
              <div className="ios-tile rounded-[22px] p-4">
                <span className="font-mono-tech text-3xl font-semibold text-amber-700 dark:text-amber-300">{totalResponses}</span>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Dispatches</p>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">Earned Honors</h4>
              <div className="space-y-2.5">
                {badges.map((b: string) => {
                  const info = BADGE_DESCRIPTIONS[b] || { label: b.replace(/_/g, ' '), icon: '✦', desc: 'Verified emergency contribution.' };
                  return (
                    <div key={b} className="ios-tile flex items-start gap-3 rounded-2xl p-3.5">
                      <span className="text-lg text-amber-700 dark:text-amber-300">{info.icon}</span>
                      <div>
                        <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">{info.label}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300/80 mt-0.5">{info.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="ios-glass rounded-[32px] p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                <Share2 className="h-4 w-4 text-amber-700 dark:text-amber-300" /> Public Hero Wall Setting
              </h4>
              {consentNotice && <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">{consentNotice}</span>}
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              When enabled, your first name, blood group, and completed donation count appear on the public RaktaRun Hero Wall. Exact location and contact details stay strictly private.
            </p>

            <div className="ios-tile mt-4 flex items-center justify-between rounded-[22px] p-4">
              <div>
                <span className="block text-xs font-semibold text-slate-950 dark:text-white">Feature profile on Public Hero Wall</span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {consent ? 'Visible to community' : 'Kept private'}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={consent}
                onClick={() => toggleConsent(!consent)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border border-white/30 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                  consent ? 'bg-emerald-500 shadow-[0_0_16px_rgba(36,156,110,0.45)]' : 'bg-slate-300/80 dark:bg-white/15'
                }`}
                title="Toggle public recognition on hero wall"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    consent ? 'translate-x-5' : 'translate-x-0.5'
                  } mt-[1px]`}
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
