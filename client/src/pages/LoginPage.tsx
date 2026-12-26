import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Phone, ShieldAlert, ArrowRight, Activity, ArrowLeft } from 'lucide-react';
import { RaktaRunLogo } from '../components/RaktaRunLogo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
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
      const userProfile = await login(identifier, password);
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
    <div className="app-shell relative flex min-h-screen w-full min-w-0 text-slate-900 dark:text-slate-50 transition-colors duration-300">
      <div className="ios-wallpaper" aria-hidden="true">
        <div className="ios-orb ios-orb-crimson" />
        <div className="ios-orb ios-orb-gold" />
        <div className="ios-orb ios-orb-azure" />
      </div>

      <div className="relative z-10 flex min-h-screen w-full flex-col lg:flex-row">
        <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
          <ThemeToggle />
        </div>

        {/* Left Liquid Glass Showcase Column */}
        <div className="hidden lg:flex lg:w-1/2 p-8">
          <div className="ios-glass flex w-full flex-col justify-between rounded-[36px] p-12 relative overflow-hidden">
            <div className="relative z-10 flex items-center justify-between">
              <RaktaRunLogo size="lg" />
              <Link
                to="/"
                className="luxury-btn-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Overview
              </Link>
            </div>

            <div className="relative z-10 max-w-lg space-y-6">
              <div className="ios-tile inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Activity className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
                Verified Emergency Network
              </div>
              <h2 className="text-4xl font-semibold tracking-tight leading-[1.04] text-slate-950 dark:text-white sm:text-5xl">
                Every minute matters.
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-rose-500 bg-clip-text text-transparent dark:from-amber-200 dark:to-rose-400">
                  Connect. Dispatch. Save.
                </span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-7">
                A real-time emergency blood coordination platform synchronizing hospital-screened donors with trauma care units across coastal Karnataka.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="ios-tile rounded-[22px] p-5">
                  <span className="font-mono-tech text-2xl font-semibold text-rose-600 dark:text-rose-400">7.2 min</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Avg Dispatch Response</p>
                </div>
                <div className="ios-tile rounded-[22px] p-5">
                  <span className="font-mono-tech text-2xl font-semibold text-amber-700 dark:text-amber-300">100%</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Screened Certificates</p>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>RaktaRun Portal</span>
              <span className="ios-specular-rule flex-1" />
              <span>KA-UD / DK</span>
            </div>
          </div>
        </div>

        {/* Right Liquid Glass Sign-In Console */}
        <div className="flex min-w-0 flex-1 items-center justify-center p-5 sm:p-8 lg:p-12">
          <div className="ios-glass w-full max-w-md rounded-[34px] p-7 sm:p-10 space-y-6">
            <div className="text-center lg:text-left">
              <div className="lg:hidden flex justify-center mb-5">
                <RaktaRunLogo size="md" />
              </div>
              <span className="ios-tile inline-flex rounded-full px-3.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                Authorized Access
              </span>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Sign In to RaktaRun
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Donors can sign in with their mobile number and password. Hospitals and admins can use email.
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/12 p-3.5 text-xs text-rose-800 dark:text-rose-200 backdrop-blur-md">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Mobile Number (or Email)
                </label>
                <div className="relative mt-2">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter mobile number or email"
                    className="w-full py-3 pl-11 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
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
                    className="w-full py-3 text-sm"
                  />
                </div>
              </div>

              <div className="text-right">
                <Link to="/forgot-password" className="text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" isLoading={submitting} size="lg" className="w-full">
                Sign In <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="ios-specular-rule opacity-60" />

            <div className="text-center text-xs text-slate-600 dark:text-slate-300">
              New to RaktaRun?{' '}
              <Link to="/register" className="font-semibold text-amber-700 hover:underline dark:text-amber-300">
                Enlist Here →
              </Link>
            </div>

            <div className="text-center">
              <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
