import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Alert } from '../types';
import { useDemo } from '../context/DemoContext';
import {
  Bell,
  AlertTriangle,
  Clock,
  ShieldAlert,
  FileQuestion,
  AlertOctagon,
  ArrowUpRight,
  Check,
  RotateCcw,
  Zap,
} from 'lucide-react';

interface Props {
  onOpenClaim: (id: string) => void;
}

export const AlertsPage: React.FC<Props> = ({ onOpenClaim }) => {
  const { addToast } = useDemo();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<string>('ALL');

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const data = await api.getAlerts();
      setAlerts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleDismiss = async (id: string) => {
    try {
      await api.dismissAlert(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      addToast({ type: 'info', title: 'Alert Dismissed' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSnooze = async (id: string) => {
    try {
      await api.snoozeAlert(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      addToast({ type: 'info', title: 'Alert Snoozed for 1 Hour' });
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = alerts.filter((a) => {
    if (filter === 'ALL') return true;
    return a.type === filter;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-400" />
            Operational Alert Center
            <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
              {alerts.length} Active SLA Alerts
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time radar triggers for expiring deadlines, missing evidence, high-value risks, and lapsed capital.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs font-medium">
          {['ALL', 'DEADLINE', 'EVIDENCE', 'HIGH_VALUE', 'LAPSED'].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1 rounded-md transition-colors ${
                filter === t
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 bg-[#111927] rounded-xl border border-slate-800">
            No active alerts matching this filter. All SLA windows monitored.
          </div>
        ) : (
          filtered.map((alert) => {
            const isCritical = alert.severity === 'CRITICAL';
            const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
              DEADLINE: Clock,
              EVIDENCE: FileQuestion,
              HIGH_VALUE: Zap,
              LAPSED: AlertOctagon,
            };
            const Icon = iconMap[alert.type] || AlertTriangle;

            return (
              <div
                key={alert.id}
                className={`p-4 rounded-xl bg-[#111927] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isCritical
                    ? 'border-rose-500/40 shadow-[0_0_20px_rgba(244,63,94,0.06)]'
                    : 'border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`p-2.5 rounded-lg shrink-0 ${
                      isCritical
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{alert.title}</span>
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded uppercase ${
                          isCritical
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      {alert.claim_id && (
                        <span className="text-xs font-mono font-semibold text-amber-300">
                          {alert.claim_id}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{alert.description}</p>

                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono mt-2">
                      <span>Timestamp: {new Date(alert.timestamp).toLocaleTimeString()}</span>
                      {alert.amount && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-400 font-semibold">
                            Exposure: ₹{alert.amount.toLocaleString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Alert Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {alert.claim_id && (
                    <button
                      onClick={() => onOpenClaim(alert.claim_id!)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      Open Claim
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleSnooze(alert.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                  >
                    Snooze 1h
                  </button>

                  <button
                    onClick={() => handleDismiss(alert.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
