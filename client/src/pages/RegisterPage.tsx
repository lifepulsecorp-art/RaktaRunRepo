import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RaktaRunLogo } from '../components/RaktaRunLogo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Badge } from '../components/ui/Badge';
import { ArrowRight, ArrowLeft, HeartPulse, Building2, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function RegisterPage() {
  const { role, firebaseUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && firebaseUser && role) {
      if (role === 'admin') navigate('/admin', { replace: true });
      else if (role === 'hospital') navigate('/hospital', { replace: true });
      else if (role === 'donor') navigate('/donor', { replace: true });
    }
  }, [loading, firebaseUser, role, navigate]);

  return (
    <div className="app-shell relative min-h-screen min-w-0 overflow-x-clip text-slate-900 dark:text-slate-50 transition-colors duration-300">
      <div className="ios-wallpaper" aria-hidden="true">
        <div className="ios-orb ios-orb-crimson" />
        <div className="ios-orb ios-orb-gold" />
        <div className="ios-orb ios-orb-azure" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col justify-between p-4 sm:p-6">
        <div className="ios-nav-capsule mx-auto w-full max-w-5xl flex items-center justify-between rounded-full px-4 py-2">
          <RaktaRunLogo size="nav" />
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/"
              className="luxury-btn-glass hidden sm:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Overview
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-4xl py-8 sm:py-12">
          <div className="mb-10 space-y-3 text-center">
            <div className="ios-tile inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Coastal Karnataka Emergency Network
            </div>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Join the RaktaRun Network
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              Select your registration division to enter the emergency coordination grid across Udupi & Dakshina Kannada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link to="/register/donor" className="group block focus:outline-none">
              <div className="ios-glass ios-glass-interactive h-full rounded-[32px] p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-300 transition-transform group-hover:scale-105">
                      <HeartPulse className="h-6 w-6" />
                    </div>
                    <Badge variant="destructive">Quick Sign-Up</Badge>
                  </div>

                  <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors">
                    Register as Donor
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 mb-6 leading-relaxed">
                    Simple registration using your mobile number. Email and certificate uploads are optional.
                  </p>

                  <ul className="text-sm text-slate-700 dark:text-slate-200 space-y-2.5 mb-6">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Sign up with just basic details & mobile number</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>No certificate upload — download your entered details anytime</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Medical screening is done by hospitals before donation</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 dark:text-rose-300 group-hover:translate-x-1 transition-transform">
                    Donor Setup <ArrowRight className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                    Fast Onboarding
                  </span>
                </div>
              </div>
            </Link>

            <Link to="/register/hospital" className="group block focus:outline-none">
              <div className="ios-glass ios-glass-interactive h-full rounded-[32px] p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300 transition-transform group-hover:scale-105">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <Badge variant="warning">Hospital / Blood Bank</Badge>
                  </div>

                  <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                    Register Authority
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 mb-6 leading-relaxed">
                    Enroll your verified hospital or blood bank into the emergency dispatch network.
                  </p>

                  <ul className="text-sm text-slate-700 dark:text-slate-200 space-y-2.5 mb-6">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0" />
                      <span>Provide medical license & official contact info</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0" />
                      <span>Launch immediate emergency requisitions</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0" />
                      <span>Track responding donors via live GPS transit</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300 group-hover:translate-x-1 transition-transform">
                    Facility Setup <ArrowRight className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    License Verified
                  </span>
                </div>
              </div>
            </Link>
          </div>

          <div className="text-center mt-10 text-sm text-slate-600 dark:text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-amber-700 dark:text-amber-300 hover:underline">
              Sign In →
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-5xl py-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          RaktaRun Emergency Portal · Udupi & Dakshina Kannada
        </div>
      </div>
    </div>
  );
}
