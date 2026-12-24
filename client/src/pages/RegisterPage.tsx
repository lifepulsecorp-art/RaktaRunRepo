import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RaktaRunLogo } from '../components/RaktaRunLogo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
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
    <div className="app-shell min-h-screen min-w-0 overflow-x-clip text-slate-900 dark:text-slate-50 flex flex-col justify-between p-4 transition-colors duration-300 sm:p-6">
      <div className="mx-auto w-full max-w-5xl flex items-center justify-between py-2">
        <RaktaRunLogo size="md" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Overview
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-4xl py-8 sm:py-12">
        <div className="mb-10 space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-sm border border-amber-600/35 bg-amber-500/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-800 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Coastal Karnataka Emergency Network
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Join the RaktaRun Network
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            Select your registration division to enter the emergency coordination grid across Udupi & Dakshina Kannada.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Donor Card */}
          <Link to="/register/donor" className="group block focus:outline-none">
            <Card className="atelier-frame h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-rose-500/60 dark:hover:border-rose-400/50 flex flex-col justify-between sm:p-8">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-400 transition-transform group-hover:scale-105">
                    <HeartPulse className="h-6 w-6" />
                  </div>
                  <Badge variant="destructive">Screened Donors</Badge>
                </div>

                <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  Register as Donor
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 mb-6 leading-relaxed">
                  Medically screened by a hospital or blood bank with a valid donor certificate.
                </p>

                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2.5 mb-6">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0" />
                    <span>Upload your hospital-issued certificate</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0" />
                    <span>Set your locality & travel radius</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0" />
                    <span>Receive real-time emergency dispatch alerts</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-400 group-hover:translate-x-1 transition-transform">
                  Donor Setup <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300 font-semibold">
                  Fast Onboarding
                </span>
              </div>
            </Card>
          </Link>

          {/* Hospital Card */}
          <Link to="/register/hospital" className="group block focus:outline-none">
            <Card className="atelier-frame h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber-600/60 dark:hover:border-amber-300/50 flex flex-col justify-between sm:p-8">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-amber-600/35 bg-amber-500/10 text-amber-700 dark:border-amber-300/35 dark:text-amber-300 transition-transform group-hover:scale-105">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <Badge variant="warning">Hospital / Blood Bank</Badge>
                </div>

                <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                  Register Authority
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 mb-6 leading-relaxed">
                  Enroll your verified hospital or blood bank into the emergency dispatch network.
                </p>

                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2.5 mb-6">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                    <span>Provide medical license & official contact info</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                    <span>Launch immediate emergency requisitions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                    <span>Track responding donors via live GPS transit</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300 group-hover:translate-x-1 transition-transform">
                  Facility Setup <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-slate-500 font-semibold">
                  License Verified
                </span>
              </div>
            </Card>
          </Link>
        </div>

        <div className="text-center mt-10 text-xs text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300 hover:underline">
            Sign In →
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl py-4 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-500">
        RaktaRun Emergency Portal · Udupi & Dakshina Kannada
      </div>
    </div>
  );
}
