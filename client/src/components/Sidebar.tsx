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
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-md lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`app-sidebar fixed top-3 bottom-3 left-3 z-40 w-64 shrink-0 overflow-y-auto rounded-[28px] border p-4 transition-transform duration-300 ease-in-out lg:sticky lg:top-[104px] lg:bottom-auto lg:my-5 lg:ml-5 lg:h-[calc(100vh-124px)] ${
          isOpen ? 'translate-x-0' : '-translate-x-[112%] lg:translate-x-0'
        } ${className}`}
      >
        <div className="flex min-h-full flex-col justify-between gap-6">
          <div>
            {/* Glass Session Tile */}
            <div className="ios-tile mb-5 p-4">
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                {role === 'donor'
                  ? 'Responder Division'
                  : role === 'hospital'
                  ? 'Hospital Command'
                  : 'Admin Panel'}
              </span>
              <p className="mt-1 truncate text-sm font-semibold text-slate-950 dark:text-slate-50">
                {role === 'admin'
                  ? 'Admin'
                  : roleData?.fullName || roleData?.name || 'Verified Session'}
              </p>
              {role === 'donor' && (
                <div className={`mt-2 flex items-center gap-1.5 text-[11px] font-semibold ${
                  roleData?.eligibilityStatus === 'eligible'
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    roleData?.eligibilityStatus === 'eligible' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`} />
                  <span>
                    {roleData?.bloodGroup && roleData.bloodGroup !== 'unknown'
                      ? `Group ${roleData.bloodGroup}`
                      : 'Group Pending'}
                    {' · '}
                    {roleData?.bloodGroupStatus === 'verified' ? 'Confirmed' : 'Screening Pending'}
                  </span>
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
                    className={`group flex items-center justify-between rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                      item.highlight
                        ? 'luxury-btn-primary luxury-btn-sheen font-semibold text-white'
                        : active
                        ? 'ios-lens-active font-semibold'
                        : 'text-slate-700 hover:bg-black/[0.04] hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${item.highlight ? 'text-white' : active ? 'text-rose-600 dark:text-amber-300' : 'text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-300'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && !item.highlight && (
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? 'bg-rose-500/15 text-rose-700 dark:bg-amber-300/20 dark:text-amber-200'
                          : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <div className="ios-tile p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Region</span>
                <span className="font-mono-tech font-semibold text-slate-900 dark:text-white">KA-UD / DK</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Telemetry</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">GPS Active</span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="luxury-btn-glass w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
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
