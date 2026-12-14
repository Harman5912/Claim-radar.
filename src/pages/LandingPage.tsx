import React from 'react';
import { ClaimRadarLogo } from '../components/ClaimRadarLogo';
import { useDemo } from '../context/DemoContext';
import {
  ArrowRight,
  ShieldAlert,
  Flame,
  Clock,
  TrendingUp,
  FileCheck2,
  CheckCircle2,
  Lock,
  ChevronRight,
} from 'lucide-react';

interface Props {
  onLaunch: () => void;
  onLoginClick: () => void;
}

export const LandingPage: React.FC<Props> = ({ onLaunch, onLoginClick }) => {
  const { summary } = useDemo();

  const recoverableLakhs = summary ? (summary.totalRecoverable / 100000).toFixed(1) : '12.8';
  const atRiskLakhs = summary ? (summary.atRiskValue / 100000).toFixed(1) : '3.4';
  const expiringCount = summary ? summary.expiringTodayCount : 47;

  return (
    <div className="min-h-screen bg-[#0B101B] text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Header */}
      <header className="h-20 px-6 sm:px-12 border-b border-slate-800/80 flex items-center justify-between z-20">
        <ClaimRadarLogo size="md" animate={true} />
        <div className="flex items-center gap-4">
          <button
            onClick={onLoginClick}
            className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 transition-colors"
          >
            Demo Sign In
          </button>
          <button
            onClick={onLaunch}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all flex items-center gap-1.5"
          >
            Launch Control Tower
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 sm:px-12 py-16 lg:py-24 flex flex-col items-center text-center overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Hero Tagline Kicker */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span>Vendor Return Claim Recovery Control Tower</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl text-balance">
          Never Let Recoverable <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">Money Expire.</span>
        </h1>

        {/* Subheading */}
        <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl text-balance font-normal leading-relaxed">
          ClaimRadar AI monitors vendor-fault returns, identifies recoverable claims, prioritizes deadlines, and helps teams act before money is lost.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={onLaunch}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-[0_0_25px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
          >
            Launch Control Tower
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onLaunch}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-900 border border-slate-700 hover:border-amber-500/50 hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            Explore Interactive Demo
            <ChevronRight className="w-4 h-4 text-amber-400" />
          </button>
        </div>

        {/* Hero KPIs Grid */}
        <div className="mt-14 w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-left font-mono">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/30 shadow-lg">
            <span className="text-xs text-slate-400 block uppercase font-sans">Total Recoverable</span>
            <div className="text-3xl font-bold text-amber-400 mt-1">₹{recoverableLakhs}L</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block font-sans">Eligible vendor returns</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-orange-500/30 shadow-lg">
            <span className="text-xs text-slate-400 block uppercase font-sans">At Risk Capital</span>
            <div className="text-3xl font-bold text-orange-400 mt-1">₹{atRiskLakhs}L</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block font-sans">Under 72-hour window</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-rose-500/30 shadow-lg">
            <span className="text-xs text-slate-400 block uppercase font-sans">Expiring Today</span>
            <div className="text-3xl font-bold text-rose-400 mt-1">{expiringCount}</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block font-sans">Imminent SLA cutoff</span>
          </div>
        </div>
      </section>

      {/* Control Tower Visual Showcase Card */}
      <section className="px-6 sm:px-12 py-10 max-w-6xl mx-auto w-full">
        <div className="relative rounded-2xl overflow-hidden border border-amber-500/30 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
          <img
            src="/src/assets/images/hero_radar_control_tower_1790265839331.jpg"
            alt="ClaimRadar Control Tower"
            className="w-full h-80 sm:h-96 object-cover object-center filter brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/40 to-transparent flex flex-col justify-end p-6 sm:p-10">
            <div className="max-w-xl">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                Mission-Critical Operations
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Turn deadline-driven claims into an actionable recovery queue.
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-300">
                Sellers lose up to 34% of eligible vendor return compensation because portal deadlines pass unnoticed. ClaimRadar provides second-by-second radar precision.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Step Core Engine Architecture */}
      <section className="px-6 sm:px-12 py-16 max-w-6xl mx-auto w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest block">
            End-To-End Automation Pipeline
          </span>
          <h3 className="text-2xl sm:text-3xl font-bold text-white mt-2">
            DETECT · VERIFY · PRIORITIZE · ALERT · RECOVER
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { step: '01', title: 'Detect Claim', desc: 'Identifies return arrivals across warehouse hubs instantly.' },
            { step: '02', title: 'Verify Fault', desc: 'Distinguishes vendor defect from customer remorse.' },
            { step: '03', title: 'Prioritize AI', desc: 'Transparent 0-100 scoring based on capital & urgency.' },
            { step: '04', title: 'Alert SLA', desc: 'Live second-by-second deadline countdown monitoring.' },
            { step: '05', title: 'Recover Money', desc: 'One-click claim package generation & settlement credit.' },
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-xs font-mono font-bold text-amber-400">{item.step}</span>
              <h4 className="text-sm font-bold text-white mt-1">{item.title}</h4>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto px-6 sm:px-12 py-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <div>CLAIMRADAR AI · Never Let Recoverable Money Expire.</div>
        <div className="mt-2 sm:mt-0 font-mono">Control Tower v2.4 · Built for Enterprise Logistics</div>
      </footer>
    </div>
  );
};
