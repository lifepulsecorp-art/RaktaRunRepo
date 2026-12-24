import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  withSidebar?: boolean;
  title?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  containerClassName?: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  withSidebar,
  title,
  subtitle,
  badge,
  actions,
  containerClassName = '',
}) => {
  const { firebaseUser, role } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const showSidebar = withSidebar !== undefined ? withSidebar : Boolean(firebaseUser && role);

  return (
    <div className="app-shell relative min-h-screen w-full min-w-0 overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-slate-50 flex flex-col">
      {/* iOS 26 Living Aurora Refraction Wallpaper */}
      <div className="ios-wallpaper" aria-hidden="true">
        <div className="ios-orb ios-orb-crimson" />
        <div className="ios-orb ios-orb-gold" />
        <div className="ios-orb ios-orb-azure" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          showSidebarToggle={showSidebar}
          sidebarOpen={mobileSidebarOpen}
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        <div className="flex min-h-0 w-full min-w-0 flex-1">
          {showSidebar && (
            <Sidebar
              isOpen={mobileSidebarOpen}
              onClose={() => setMobileSidebarOpen(false)}
            />
          )}

          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
            {(title || actions) && (
              <div className="app-content-header px-4 pt-5 pb-2 sm:px-6 lg:px-8">
                <div className="ios-glass mx-auto flex min-w-0 max-w-7xl flex-col justify-between gap-4 rounded-[26px] px-5 py-4 sm:flex-row sm:items-center sm:px-7 sm:py-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      {title && (
                        <h1 className="min-w-0 break-words text-xl font-semibold tracking-tight text-slate-950 dark:text-slate-50 font-display sm:text-2xl">
                          {title}
                        </h1>
                      )}
                      {badge}
                    </div>
                    {subtitle && (
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300/85">
                        {subtitle}
                      </p>
                    )}
                  </div>
                  {actions && <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">{actions}</div>}
                </div>
              </div>
            )}

            <main className={`w-full min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 ${containerClassName}`}>
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
