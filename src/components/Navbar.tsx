import React, { useState, useEffect } from 'react';
import { ClaimRadarLogo } from './ClaimRadarLogo';
import { useAuth } from '../context/AuthContext';
import { useDemo } from '../context/DemoContext';
import { api } from '../services/api';
import { Alert } from '../types';
import {
  Bell,
  Sparkles,
  Play,
  RotateCcw,
  Zap,
  CheckCircle,
  AlertTriangle,
  User as UserIcon,
  LogOut,
} from 'lucide-react';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAskRadar: () => void;
  onOpenImport: () => void;
}

export const Navbar: React.FC<Props> = ({
  activeTab,
  setActiveTab,
  onOpenAskRadar,
  onOpenImport,
}) => {
  const { user, logout } = useAuth();
  const {
    demoMode,
    setDemoMode,
    speed,
    setSpeed,
    advanceHours,
    resetDemo,
    startLiveDemo,
  } = useDemo();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const fetchAlerts = async () => {
    try {
      const data = await api.getAlerts();
      setAlerts(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const unreadAlerts = alerts.filter((a) => !a.dismissed);

  return (
    <header className="h-16 px-6 bg-[#0B101B] border-b border-slate-800 flex items-center justify-between shrink-0 select-none z-20">
      {/* Zone 1: Single text element Brand mark */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className="focus:outline-none"
        >
          <ClaimRadarLogo size="sm" animate={true} />
        </button>

        {/* Live Demo Mode Badge / Quick Controller */}
        {demoMode && (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-semibold">DEMO CONTROL</span>
            <span className="text-slate-500">|</span>
            <div className="flex items-center gap-1">
              {[1, 10, 60].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    speed === s
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-amber-300 hover:bg-amber-500/20'
                  }`}
                  title={`Run simulation at ${s}x`}
                >
                  {s}x
                </button>
              ))}
            </div>
            <span className="text-slate-500">|</span>
            <button
              onClick={() => advanceHours(1)}
              className="text-[10px] hover:text-white px-1 font-semibold"
              title="Fast-forward +1 hour"
            >
              +1h
            </button>
            <button
              onClick={() => advanceHours(6)}
              className="text-[10px] hover:text-white px-1 font-semibold"
              title="Fast-forward +6 hours"
            >
              +6h
            </button>
            <button
              onClick={resetDemo}
              className="text-[10px] hover:text-rose-400 px-1"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-2.5 h-2.5 inline" />
            </button>
          </div>
        )}
      </div>

      {/* Zone 2: 4-6 clean text navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
        <button
          onClick={() => setActiveTab('overview')}
          className={`hover:text-white transition-colors whitespace-nowrap ${
            activeTab === 'overview' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Control Tower
        </button>
        <button
          onClick={() => setActiveTab('claims')}
          className={`hover:text-white transition-colors whitespace-nowrap ${
            activeTab === 'claims' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Claims Queue
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`hover:text-white transition-colors whitespace-nowrap ${
            activeTab === 'analytics' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Analytics
        </button>
        <button
          onClick={() => setActiveTab('vendors')}
          className={`hover:text-white transition-colors whitespace-nowrap ${
            activeTab === 'vendors' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Vendors
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`hover:text-white transition-colors whitespace-nowrap ${
            activeTab === 'returns' ? 'text-amber-400 font-semibold' : ''
          }`}
        >
          Returns
        </button>
      </nav>

      {/* Zone 3: 1-2 primary actions */}
      <div className="flex items-center gap-3">
        {/* Live Demo Walkthrough CTA Button */}
        <button
          onClick={startLiveDemo}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-[0_0_15px_rgba(245,158,11,0.25)] transition-all whitespace-nowrap"
          title="Run guided live demo workflow for judges and stakeholders"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Run Live Demo
        </button>

        {/* Ask ClaimRadar AI Button */}
        <button
          onClick={onOpenAskRadar}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Ask ClaimRadar</span>
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 relative focus:outline-none transition-colors"
            title="Notification Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
            {unreadAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Operational Alerts ({unreadAlerts.length})
                </span>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    setActiveTab('alerts');
                  }}
                  className="text-[11px] text-amber-400 hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="mt-2 space-y-2 max-h-72 overflow-y-auto pr-1">
                {unreadAlerts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No unread alerts.</p>
                ) : (
                  unreadAlerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => {
                        setShowNotifications(false);
                        setActiveTab('alerts');
                      }}
                      className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 cursor-pointer"
                    >
                      <div className="flex items-start gap-2">
                        {alert.severity === 'CRITICAL' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="text-xs font-semibold text-slate-200 leading-tight">
                            {alert.title}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                            {alert.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800/60 focus:outline-none transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-600 to-amber-300 flex items-center justify-center text-slate-950 font-bold text-xs shadow-[0_0_8px_rgba(245,158,11,0.3)]">
              HS
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-bold text-white">{user?.name || 'Harman Sadhwani'}</p>
                <p className="text-[11px] text-amber-400 font-mono">{user?.role || 'Admin'} · Online</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{user?.email || 'sadhwaniharman@gmail.com'}</p>
              </div>

              <div className="mt-1">
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    setActiveTab('settings');
                  }}
                  className="w-full text-left px-3 py-1.5 rounded text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  Account & Settings
                </button>
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-1.5 rounded text-xs text-rose-400 hover:bg-rose-950/30 flex items-center gap-2 mt-1"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
