import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ShieldAlert, ArrowRight, Activity, ArrowLeft } from 'lucide-react';
import { RaktaRunLogo } from '../components/RaktaRunLogo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, role, firebaseUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && firebaseUser && role) {
      if (role === 'admin') navigate('/admin', { replace: true });
      else if (role === 'hospital') navigate('/hospital', { replace: true });
      else if (role === 'donor') navigate('/donor', { replace: true });
    }
  }, [firebaseUser, role, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const userProfile = await login(email, password);
      const targetRole = userProfile?.role;

      if (targetRole === 'admin') {
        navigate('/admin', { replace: true });
      } else if (targetRole === 'hospital') {
        navigate('/hospital', { replace: true });
      } else if (targetRole === 'donor') {
        navigate('/donor', { replace: true });
      } else {
        navigate('/unauthorized', { replace: true });
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell flex min-h-screen w-full min-w-0 text-slate-900 dark:text-slate-50 transition-colors duration-300">
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
        <ThemeToggle />
      </div>

      {/* Left Atelier Showcase Column */}
      <div className="carbon-sheen hidden lg:flex lg:w-1/2 flex-col justify-between border-r border-amber-300/15 bg-slate-950 p-12 text-slate-50 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-rose-600/20 blur-[110px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-400/10 blur-[100px]" />

        <div className="relative z-10 flex items-center justify-between">
          <RaktaRunLogo size="lg" />
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 hover:text-amber-300 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Overview
          </Link>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-sm border border-amber-300/30 bg-amber-300/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">
            <Activity className="h-3.5 w-3.5 animate-pulse" />
            Verified Emergency Network
          </div>
          <h2 className="text-4xl font-semibold tracking-tight leading-[1.05] text-white sm:text-5xl">
            Every minute matters.
            <br />
            <span className="text-amber-300">Connect. Dispatch. Save.</span>
          </h2>
          <p className="text-sm text-slate-300/85 leading-7">
            A real-time emergency blood coordination platform synchronizing hospital-screened donors with trauma care units across coastal Karnataka.
          </p>

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 pt-0">
            <div className="bg-[#0b0c0f] p-5">
              <span className="font-mono-tech text-2xl font-semibold text-rose-400">7.2 min</span>
              <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400 mt-1.5">Avg Dispatch Response</p>
            </div>
            <div className="bg-[#0b0c0f] p-5">
              <span className="font-mono-tech text-2xl font-semibold text-amber-300">100%</span>
              <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400 mt-1.5">Screened Certificates</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
          <span>RaktaRun Portal</span>
          <span className="h-px flex-1 bg-white/10" />
          <span>KA-UD / DK</span>
        </div>
        <div className="crimson-lightbar pointer-events-none absolute inset-x-0 bottom-0" />
      </div>

      {/* Right Sign-In Console */}
      <div className="flex min-w-0 flex-1 items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="ui-card atelier-frame w-full max-w-md rounded-md border p-7 sm:p-10 space-y-6">
          <div className="text-center lg:text-left">
            <div className="lg:hidden flex justify-center mb-5">
              <RaktaRunLogo size="md" />
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-amber-700 dark:text-amber-300">
              Authorized Access
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Sign In to RaktaRun
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Enter your credentials to open your command dashboard.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-3 rounded-sm border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-800 dark:text-rose-300">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
                Email Address
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@raktarun.in"
                  className="w-full py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
                Password
              </label>
              <div className="mt-2">
                <PasswordInput
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  leadingIcon={<Lock className="h-4 w-4" />}
                  className="w-full py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-700 hover:underline dark:text-amber-300">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" isLoading={submitting} size="lg" className="w-full">
              Sign In <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="heritage-rule opacity-50" />

          <div className="text-center text-xs text-slate-600 dark:text-slate-400">
            New to RaktaRun?{' '}
            <Link to="/register" className="font-semibold uppercase tracking-[0.12em] text-amber-700 hover:underline dark:text-amber-300">
              Enlist Here →
            </Link>
          </div>

          <div className="text-center">
            <Link to="/" className="text-[11px] uppercase tracking-[0.16em] text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3 w-3" /> Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
