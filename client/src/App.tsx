import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AppRoutes from './routes/AppRoutes';
import { useAuth } from './context/AuthContext';
import { RaktaRunLogo } from './components/RaktaRunLogo';

function AppContent() {
  const { loading } = useAuth();
  if (loading) {
    return (
      <main className="app-shell flex min-h-screen flex-col items-center justify-center overflow-hidden text-slate-900 dark:text-slate-50">
        <div className="startup-logo-glow"><RaktaRunLogo size="lg" /></div>
        <div className="crimson-lightbar mt-8 w-44" />
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.34em] text-amber-700 dark:text-amber-300">
          Every Second Counts
        </p>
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
