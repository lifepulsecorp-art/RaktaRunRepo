import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  BellRing,
  PlusCircle,
  Building2,
  Users,
  Shield,
  LogOut,
  Activity,
  Sparkles,
  Flag,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  highlight?: boolean;
}

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen = false,
  onClose,
  className = '',
}) => {
  const { role, roleData, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const donorNav: NavItem[] = [
    { label: 'Emergency Dashboard', path: '/donor', icon: BellRing, badge: 'Live' },
    { label: 'Hero Card Studio', path: '/donor/hero-card', icon: Award, badge: 'Studio' },
    { label: 'Community Hero Wall', path: '/hero-wall', icon: Sparkles },
  ];

  const hospitalNav: NavItem[] = [
    { label: 'Blood Bank Hub', path: '/hospital', icon: Activity, badge: 'Active' },
    { label: 'Emergency Dispatch', path: '/hospital/request/new', icon: PlusCircle, highlight: true },
    { label: 'Hospital Profile', path: '/hospital/profile', icon: Building2 },
    { label: 'Community Heroes', path: '/hero-wall', icon: Award },
  ];

  const adminNav: NavItem[] = [
    { label: 'System Overview', path: '/admin', icon: Shield, badge: 'Admin' },
    { label: 'Hospital Verifications', path: '/admin/hospitals', icon: Building2 },
    { label: 'Verified Donors', path: '/admin/donors', icon: Users },
    { label: 'Buddy Reports', path: '/admin/buddy-reports', icon: Flag },
    { label: 'Community Hero Wall', path: '/hero-wall', icon: Award },
  ];

  const currentNav = role === 'admin' ? adminNav : role === 'hospital' ? hospitalNav : donorNav;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`app-sidebar fixed top-0 bottom-0 left-0 z-40 w-64 shrink-0 overflow-y-auto border-r p-4 pt-20 transition-transform duration-300 ease-in-out lg:sticky lg:top-[76px] lg:bottom-auto lg:h-[calc(100vh-76px)] lg:pt-5 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${className}`}
      >
        <div className="flex min-h-full flex-col justify-between gap-6">
          <div>
            {/* Session Plate */}
            <div className="mb-5 rounded-sm border border-amber-600/25 bg-slate-100/70 p-3.5 dark:border-amber-300/20 dark:bg-white/[0.03]">
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300">
                {role === 'donor'
                  ? 'Responder Division'
                  : role === 'hospital'
                  ? 'Hospital Command'
                  : 'System Directorate'}
              </span>
              <p className="mt-1 truncate text-xs font-semibold text-slate-900 dark:text-slate-50">
                {roleData?.fullName || roleData?.name || 'Verified Session'}
              </p>
              {role === 'donor' && roleData?.bloodGroup && (
                <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Group {roleData.bloodGroup} · Verified</span>
                </div>
              )}
            </div>

            <nav className="space-y-1.5">
              {currentNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={`group flex items-center justify-between rounded-sm px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all ${
                      item.highlight
                        ? 'luxury-btn-primary luxury-btn-sheen text-white'
                        : active
                        ? 'border-l-2 border-rose-600 bg-rose-500/10 text-slate-950 dark:border-amber-300 dark:bg-amber-300/10 dark:text-amber-200'
                        : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-3.5 w-3.5 ${item.highlight ? 'text-white' : active ? 'text-rose-600 dark:text-amber-300' : 'text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-300'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && !item.highlight && (
                      <span className={`rounded-sm px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] ${
                        active
                          ? 'bg-rose-600/15 text-rose-700 dark:bg-amber-300/20 dark:text-amber-200'
                          : 'bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom Telemetry Box */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
            <div className="rounded-sm border border-slate-200/80 bg-white/50 p-3 dark:border-white/10 dark:bg-white/[0.02]">
              <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <span>Region</span>
                <span className="font-mono-tech font-semibold text-slate-800 dark:text-slate-200">KA-UD / DK</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <span>Telemetry</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">GPS Active</span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="mt-3 w-full flex items-center justify-center gap-2 rounded-sm border border-slate-300/80 bg-transparent py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-700 hover:border-rose-600/60 hover:bg-rose-500/5 transition active:scale-[0.99] dark:border-white/15 dark:text-rose-300 dark:hover:border-rose-400/50 dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
