import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { useAuth } from '../context/AuthContext';
import { AiModelGatewaySection } from '../components/AiModelGatewaySection';
import { Settings, Save, RotateCcw, Shield, Bell, Clock, Zap, User } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const {
    demoMode,
    setDemoMode,
    speed,
    setSpeed,
    advanceHours,
    resetDemo,
    refreshSummary,
    addToast,
  } = useDemo();

  const [atRiskHours, setAtRiskHours] = useState(72);
  const [criticalHours, setCriticalHours] = useState(6);
  const [currency, setCurrency] = useState('₹');
  const [saving, setSaving] = useState(false);

  // Profile fields — prefilled with Harman Sadhwani and sadhwaniharman@gmail.com
  const [profileName, setProfileName] = useState(user?.name || 'Harman Sadhwani');
  const [profileEmail, setProfileEmail] = useState(user?.email || 'sadhwaniharman@gmail.com');
  const [profileTitle, setProfileTitle] = useState(user?.title || 'Head of Recovery Operations');

  useEffect(() => {
    if (user) {
      setProfileName(user.name || 'Harman Sadhwani');
      setProfileEmail(user.email || 'sadhwaniharman@gmail.com');
      setProfileTitle(user.title || 'Head of Recovery Operations');
    }
  }, [user]);

  useEffect(() => {
    api.getSettings().then((s) => {
      setAtRiskHours(s.atRiskHoursWindow || 72);
      setCriticalHours(s.criticalHoursWindow || 6);
      setCurrency(s.currency || '₹');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Update user profile in auth context and local storage
      updateUser({
        name: profileName.trim() || 'Harman Sadhwani',
        email: profileEmail.trim() || 'sadhwaniharman@gmail.com',
        title: profileTitle.trim() || 'Head of Recovery Operations',
      });

      await api.updateSettings({
        atRiskHoursWindow: Number(atRiskHours),
        criticalHoursWindow: Number(criticalHours),
        currency,
      });
      await refreshSummary();
      addToast({
        type: 'success',
        title: 'Settings Saved',
        description: 'Updated profile information and operational SLA thresholds.',
      });
    } catch (e: any) {
      addToast({ type: 'error', title: 'Save Failed', description: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-amber-400" />
          System Settings & Threshold Engine
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure operational SLA windows, presentation clock warping, and administrator profile.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: User Profile (No Picture) */}
        <div className="p-6 rounded-xl bg-[#111927] border border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-amber-400" />
              Active Administrator Profile
            </h3>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
              System Authorized
            </span>
          </div>

          <div className="flex items-center gap-4 pb-4 border-b border-slate-800/80">
            {/* Monogram initials badge — no picture */}
            <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 text-slate-950 font-bold text-xl flex items-center justify-center shadow-lg shadow-amber-500/20 border border-amber-400/40 select-none">
              {profileName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'HS'}
            </div>
            <div>
              <h4 className="text-base font-bold text-white">{profileName || 'Harman Sadhwani'}</h4>
              <p className="text-xs text-amber-400 font-mono">{user?.role || 'Admin'} · {profileTitle || 'Head of Recovery Operations'}</p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{profileEmail || 'sadhwaniharman@gmail.com'}</p>
            </div>
          </div>

          {/* Profile fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Administrator Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 font-medium text-white text-xs focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                placeholder="sadhwaniharman@gmail.com"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 font-mono text-white text-xs focus:border-amber-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Receives critical SLA deadline recovery alerts and audit digests</span>
            </div>
          </div>
        </div>

        {/* Section 2: AI Provider & Model Gateway (BYOK & Local Inference) */}
        <AiModelGatewaySection />

        {/* Section 3: SLA & Priority Thresholds */}
        <div className="p-6 rounded-xl bg-[#111927] border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            Claim Deadline Classification Rules
          </h3>
          <p className="text-xs text-slate-400">
            Adjusting these SLA windows updates the live countdown color states and alert dispatchers immediately.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                At-Risk SLA Window (Hours)
              </label>
              <input
                type="number"
                min="12"
                max="168"
                value={atRiskHours}
                onChange={(e) => setAtRiskHours(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 font-mono text-white text-xs focus:border-amber-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Default: 72 hours (3 days)</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Critical SLA Window (Hours)
              </label>
              <input
                type="number"
                min="1"
                max="24"
                value={criticalHours}
                onChange={(e) => setCriticalHours(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 font-mono text-white text-xs focus:border-amber-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Default: 6 hours</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Currency Symbol
              </label>
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 font-mono text-white text-xs focus:border-amber-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Default: ₹ (INR)</span>
            </div>
          </div>
        </div>

        {/* Section 3: Demo Simulation Controls */}
        <div className="p-6 rounded-xl bg-[#111927] border border-amber-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Presentation Demo Simulation Suite
            </h3>
            <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
              Interactive Testbench
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Speed multiplier accelerates the in-memory application clock to demonstrate SAFE → AT RISK → EXPIRING → LAPSED transitions live.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-300 font-mono">Time Acceleration:</span>
            {[1, 10, 60].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  speed === s
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {s}x Real-time
              </button>
            ))}

            <div className="h-4 w-[1px] bg-slate-800 mx-2" />

            <button
              type="button"
              onClick={() => advanceHours(1)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200"
            >
              +1 Hour
            </button>
            <button
              type="button"
              onClick={() => advanceHours(6)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200"
            >
              +6 Hours
            </button>
            <button
              type="button"
              onClick={() => advanceHours(24)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200"
            >
              +24 Hours
            </button>

            <button
              type="button"
              onClick={resetDemo}
              className="px-3.5 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1.5 ml-auto transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Dataset
            </button>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-110 shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Apply Threshold Updates'}
          </button>
        </div>
      </form>
    </div>
  );
};
