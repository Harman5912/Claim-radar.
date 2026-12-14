import React from 'react';
import { useDemo } from '../context/DemoContext';
import { CheckCircle2, AlertTriangle, Info, AlertOctagon, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useDemo();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-6 z-50 space-y-2.5 max-w-sm pointer-events-none">
      {toasts.map((t) => {
        const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
          success: CheckCircle2,
          warning: AlertTriangle,
          info: Info,
          error: AlertOctagon,
        };
        const Icon = iconMap[t.type] || Info;

        const borderStyles = {
          success: 'border-emerald-500/50 bg-slate-900/95 text-emerald-400',
          warning: 'border-amber-500/50 bg-slate-900/95 text-amber-400',
          info: 'border-blue-500/50 bg-slate-900/95 text-blue-400',
          error: 'border-rose-500/50 bg-slate-900/95 text-rose-400',
        }[t.type];

        return (
          <div
            key={t.id}
            className={`pointer-events-auto p-3.5 rounded-xl border shadow-2xl flex items-start gap-3 backdrop-blur-md animate-slideIn ${borderStyles}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-white leading-tight">{t.title}</h4>
              {t.description && (
                <p className="text-[11px] text-slate-300 mt-1 leading-snug">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-500 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
