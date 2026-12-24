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

  const navLinkClass = (path: string) =>
    `relative px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
      isActive(path)
        ? 'text-amber-700 dark:text-amber-300'
        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50'
    }`;

  return (
    <header className="app-navbar sticky top-0 z-40 border-b transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
        {/* Left: Brand Emblem */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-expanded={sidebarOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-slate-300/80 bg-white/70 text-slate-800 hover:border-amber-600/60 lg:hidden dark:border-amber-300/20 dark:bg-slate-900/70 dark:text-slate-200"
              aria-label="Toggle navigation sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <RaktaRunLogo size="nav" />

          <div className="hidden h-7 w-px bg-slate-300/70 dark:bg-amber-300/20 sm:block" />

          <div className="hidden min-w-0 sm:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300/90">
              Coastal Karnataka Grid
            </p>
            <p className="text-[11px] font-medium tracking-[0.04em] text-slate-600 dark:text-slate-400">
              {BRAND_TAGLINE}
            </p>
          </div>
        </div>

        {/* Center: Minimal Uppercase Navigation */}
        <nav className="hidden xl:flex items-center gap-1">
          {!isAuthenticated ? (
            <>
              <Link to="/" className={navLinkClass('/')}>
                Overview
                {isActive('/') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-rose-600 dark:bg-amber-300" />}
              </Link>
              <Link to="/about" className={navLinkClass('/about')}>
                Heritage & Team
                {isActive('/about') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-rose-600 dark:bg-amber-300" />}
              </Link>
              <Link to="/hero-wall" className={`inline-flex items-center gap-1.5 ${navLinkClass('/hero-wall')}`}>
                <Award className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                <span>Heroes</span>
                {isActive('/hero-wall') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-rose-600 dark:bg-amber-300" />}
              </Link>
            </>
          ) : (
            <>
              {role === 'donor' && (
                <>
                  <Link to="/donor" className={navLinkClass('/donor')}>
                    Hero Portal
                    {isActive('/donor') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                  <Link to="/donor/hero-card" className={navLinkClass('/donor/hero-card')}>
                    Card Studio
                    {isActive('/donor/hero-card') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                  <Link to="/hero-wall" className={navLinkClass('/hero-wall')}>
                    Heroes
                    {isActive('/hero-wall') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                </>
              )}

              {role === 'hospital' && (
                <>
                  <Link to="/hospital" className={navLinkClass('/hospital')}>
                    Command Hub
                    {isActive('/hospital') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                  <Link
                    to="/hospital/request/new"
                    className="luxury-btn-primary luxury-btn-sheen mx-2 inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Emergency Dispatch</span>
                  </Link>
                  <Link to="/hospital/profile" className={navLinkClass('/hospital/profile')}>
                    Facility
                    {isActive('/hospital/profile') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                </>
              )}

              {role === 'admin' && (
                <>
                  <Link to="/admin" className={navLinkClass('/admin')}>
                    Control
                    {isActive('/admin') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                  <Link to="/admin/hospitals" className={navLinkClass('/admin/hospitals')}>
                    Hospitals
                    {isActive('/admin/hospitals') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                  <Link to="/admin/donors" className={navLinkClass('/admin/donors')}>
                    Donors
                    {isActive('/admin/donors') && <span className="absolute inset-x-3.5 -bottom-[11px] h-[2px] bg-amber-300" />}
                  </Link>
                </>
              )}
            </>
          )}
        </nav>

        {/* Right: Theme Toggle & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden 2xl:flex items-center gap-2 rounded-sm border border-emerald-600/25 bg-emerald-500/8 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Grid Live · KA-UD / DK</span>
          </div>

          <ThemeToggle />

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-50 leading-tight">
                  {roleData?.fullName || roleData?.name || profile?.name || 'Authorized User'}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
                  {role === 'donor'
                    ? `Hero · ${roleData?.bloodGroup || 'Donor'}`
                    : role === 'hospital'
                    ? 'Blood Bank Officer'
                    : 'System Admin'}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                title="Sign out of RaktaRun"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-slate-300/80 bg-white/70 text-slate-700 hover:border-rose-600/60 hover:text-rose-700 active:scale-95 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-rose-400/60 dark:hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="hidden rounded-sm border border-slate-300/80 bg-transparent px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-900 transition hover:border-amber-600/60 hover:text-amber-800 dark:border-amber-300/25 dark:text-slate-100 dark:hover:border-amber-300/60 dark:hover:text-amber-200 sm:inline-flex"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="luxury-btn-primary luxury-btn-sheen hidden rounded-sm px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:inline-flex"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-slate-300/80 bg-white/70 text-slate-800 hover:border-amber-600/60 xl:hidden dark:border-amber-300/20 dark:bg-slate-900/70 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Razor-thin signature crimson/champagne rule */}
      <div className="heritage-rule opacity-55" />

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200/80 bg-slate-50/95 px-4 py-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/95 space-y-2">
          {!isAuthenticated ? (
            <>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/5"
              >
                <span>Overview</span>
                <ChevronRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/5"
              >
                <span>Heritage & Team</span>
                <ChevronRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              </Link>
              <Link
                to="/hero-wall"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/5"
              >
                <span className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Community Heroes
                </span>
                <ChevronRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              </Link>
              <div className="pt-3 grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-sm border border-slate-300 dark:border-amber-300/30 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-900 dark:text-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="luxury-btn-primary rounded-sm py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
                >
                  Enlist Now
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="pb-2 border-b border-slate-200 dark:border-white/10">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {roleData?.fullName || roleData?.name || profile?.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">{role}</p>
              </div>
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/5"
              >
                <span>Dashboard Overview</span>
                <ChevronRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              </Link>
              {role === 'donor' && (
                <Link
                  to="/donor/hero-card"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/5"
                >
                  <span>Hero Card Studio</span>
                  <ChevronRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                </Link>
              )}
              {role === 'hospital' && (
                <Link
                  to="/hospital/request/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-sm bg-rose-600/15 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-300"
                >
                  <span>+ Emergency Dispatch</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                to="/hero-wall"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/5"
              >
                <span>Community Hero Wall</span>
                <ChevronRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full text-left flex items-center gap-2 rounded-sm px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-400 hover:bg-rose-500/10"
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
