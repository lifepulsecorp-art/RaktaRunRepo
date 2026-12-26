import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AppRoutes from './routes/AppRoutes';
import { useAuth } from './context/AuthContext';
import { RaktaRunLogo } from './components/RaktaRunLogo';

function AppContent() {
  const { loading } = useAuth();
  const [splashExpired, setSplashExpired] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSplashExpired(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  if (loading && !splashExpired) {
    return (
      <main className="app-shell relative flex min-h-screen flex-col items-center justify-center overflow-hidden text-slate-900 dark:text-slate-50">
        <div className="ios-wallpaper" aria-hidden="true">
          <div className="ios-orb ios-orb-crimson" />
          <div className="ios-orb ios-orb-gold" />
          <div className="ios-orb ios-orb-azure" />
        </div>
        <div className="ios-glass relative z-10 flex flex-col items-center rounded-[36px] px-12 py-10">
          <div className="startup-logo-glow"><RaktaRunLogo size="lg" /></div>
          <div className="crimson-lightbar mt-7 w-40 rounded-full" />
          <p className="mt-4 text-xs font-semibold tracking-[0.14em] uppercase text-amber-700 dark:text-amber-300">
            Every Second Counts
          </p>
        </div>
      </main>
    );
  }
  return <AppRoutes />;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
