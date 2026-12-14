import React, { useState } from 'react';
import { ClaimRadarLogo } from '../components/ClaimRadarLogo';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface Props {
  onSuccess: () => void;
}

export const LoginPage: React.FC<Props> = ({ onSuccess }) => {
  const { login, quickDemoLogin, isLoading } = useAuth();
  const [email, setEmail] = useState('sadhwaniharman@gmail.com');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    }
  };

  const handleQuickDemo = async () => {
    setError(null);
    try {
      await quickDemoLogin();
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B101B] flex flex-col md:flex-row select-none">
      {/* Left Column — Brand & Radar Showcase */}
      <div className="md:w-1/2 p-8 sm:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 relative overflow-hidden bg-gradient-to-br from-[#0B101B] via-[#0F172A] to-[#0B101B]">
        {/* Ambient Radar Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="z-10">
          <ClaimRadarLogo size="lg" animate={true} showTagline={false} />
        </div>

        <div className="my-16 z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Enterprise SLA Recovery Shield</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Never Let Recoverable <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">
              Money Expire.
            </span>
          </h2>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed font-normal">
            Automated vendor fault detection, second-by-second claim deadline radar, transparent priority scoring, and instant settlement filing.
          </p>
        </div>

        <div className="z-10 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>Control Tower v2.4</span>
          <span>Harman Sadhwani Operations Suite</span>
        </div>
      </div>

      {/* Right Column — Sign In Form */}
      <div className="md:w-1/2 p-8 sm:p-16 flex items-center justify-center bg-[#0B101B]">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-white">Welcome back</h3>
            <p className="text-xs text-slate-400 mt-1">
              Sign in to access your vendor return recovery queue
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-950/40 border border-rose-600/50 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="sadhwaniharman@gmail.com"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-50"
            >
              <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Demo Quick Login Shortcut */}
          <div className="mt-6 pt-6 border-t border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 font-mono block mb-2">
              Demo Environment Credentials Pre-loaded
            </span>
            <button
              type="button"
              onClick={handleQuickDemo}
              className="w-full py-2 px-3 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Instant One-Click Demo Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
