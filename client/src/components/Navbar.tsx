import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BRAND_TAGLINE } from '../constants/brand';
import { RaktaRunLogo } from './RaktaRunLogo';
import { ThemeToggle } from './ui/ThemeToggle';
import {
  Menu,
  X,
  LogOut,
  PlusCircle,
  Award,
  ChevronRight,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
  showSidebarToggle?: boolean;
  sidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  showSidebarToggle = false,
  sidebarOpen = false,
}) => {
  const { profile, role, roleData, logout, firebaseUser } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = Boolean(firebaseUser && role);

  const getDashboardLink = () => {
    if (role === 'admin') return '/admin';
    if (role === 'hospital') return '/hospital';
    return '/donor';
  };

  const isActive = (path: string) => location.pathname === path;

  const pillClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 ${
      isActive(path)
        ? 'ios-lens-active font-semibold'
        : 'text-slate-700 hover:bg-black/[0.04] hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      {/* Signature iOS 26 Detached Floating Liquid Glass Capsule */}
      <div className="ios-nav-capsule mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full px-3 py-2 sm:px-4">
        {/* Left: Brand Emblem */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-expanded={sidebarOpen}
              className="luxury-btn-glass inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
              aria-label="Toggle navigation sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <div className="pl-1">
            <RaktaRunLogo size="nav" />
          </div>

          <div className="hidden h-7 w-px bg-slate-300/60 dark:bg-white/15 md:block" />

          <div className="hidden min-w-0 md:block">
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300/95">
              Coastal Karnataka
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300/80 leading-tight">
              {BRAND_TAGLINE}
            </p>
          </div>
        </div>

        {/* Center: Floating Glass Lens Nav Group */}
        <nav className="hidden xl:flex items-center gap-1 rounded-full border border-slate-200/60 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04]">
          {!isAuthenticated ? (
            <>
              <Link to="/" className={pillClass('/')}>Overview</Link>
              <Link to="/about" className={pillClass('/about')}>Heritage & Team</Link>
              <Link to="/hero-wall" className={pillClass('/hero-wall')}>
                <Award className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                <span>Heroes</span>
              </Link>
            </>
          ) : (
            <>
              {role === 'donor' && (
                <>
                  <Link to="/donor" className={pillClass('/donor')}>Hero Portal</Link>
                  <Link to="/donor/hero-card" className={pillClass('/donor/hero-card')}>Card Studio</Link>
                  <Link to="/hero-wall" className={pillClass('/hero-wall')}>Heroes</Link>
                </>
              )}

              {role === 'hospital' && (
                <>
                  <Link to="/hospital" className={pillClass('/hospital')}>Command Hub</Link>
                  <Link
                    to="/hospital/request/new"
                    className="luxury-btn-primary luxury-btn-sheen mx-1 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold text-white"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Dispatch</span>
                  </Link>
                  <Link to="/hospital/profile" className={pillClass('/hospital/profile')}>Facility</Link>
                </>
              )}

              {role === 'admin' && (
                <>
                  <Link to="/admin" className={pillClass('/admin')}>Control</Link>
                  <Link to="/admin/hospitals" className={pillClass('/admin/hospitals')}>Hospitals</Link>
                  <Link to="/admin/donors" className={pillClass('/admin/donors')}>Donors</Link>
                </>
              )}
            </>
          )}
        </nav>

        {/* Right: Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden 2xl:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Grid Live</span>
          </div>

          <ThemeToggle />

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col text-right pr-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                  {role === 'admin'
                    ? 'Admin'
                    : roleData?.fullName || roleData?.name || profile?.name || 'Authorized User'}
                </span>
                <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  {role === 'donor'
                    ? `Hero · ${roleData?.bloodGroup && roleData.bloodGroup !== 'unknown' ? roleData.bloodGroup : 'Donor'}`
                    : role === 'hospital'
                    ? 'Blood Bank Officer'
                    : 'Admin'}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                title="Sign out of RaktaRun"
                className="luxury-btn-glass inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:text-rose-700 active:scale-95 dark:text-slate-200 dark:hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="luxury-btn-glass hidden px-4 py-2.5 text-[13px] font-semibold sm:inline-flex"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="luxury-btn-primary luxury-btn-sheen hidden px-5 py-2.5 text-[13px] font-semibold text-white sm:inline-flex"
              >
                Enlist Now
              </Link>
            </div>
          )}

          {(!showSidebarToggle || !isAuthenticated) && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="luxury-btn-glass inline-flex h-10 w-10 items-center justify-center rounded-full xl:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Floating iOS 26 Liquid Glass Mobile Sheet */}
      {mobileMenuOpen && (
        <div className="ios-nav-capsule mx-auto mt-2.5 max-w-7xl rounded-[28px] p-3 xl:hidden space-y-1.5">
          {!isAuthenticated ? (
            <>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/10"
              >
                <span>Overview</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/10"
              >
                <span>Heritage & Team</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/hero-wall"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Community Heroes
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
              <div className="pt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="luxury-btn-glass py-2.5 text-center text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="luxury-btn-primary py-2.5 text-center text-sm font-semibold text-white"
                >
                  Enlist Now
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="px-4 py-2 border-b border-slate-200/70 dark:border-white/10">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {role === 'admin'
                    ? 'Admin'
                    : roleData?.fullName || roleData?.name || profile?.name}
                </p>
                {role !== 'admin' && (
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-300 capitalize">{role}</p>
                )}
              </div>
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/10"
              >
                <span>Dashboard Overview</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
              {role === 'donor' && (
                <Link
                  to="/donor/hero-card"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/10"
                >
                  <span>Hero Card Studio</span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Link>
              )}
              {role === 'hospital' && (
                <Link
                  to="/hospital/request/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-rose-500/15 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300"
                >
                  <span>+ Emergency Dispatch</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                to="/hero-wall"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/10"
              >
                <span>Community Hero Wall</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full text-left flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
