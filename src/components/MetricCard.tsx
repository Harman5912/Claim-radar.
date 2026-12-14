import React, { useState } from 'react';
import { LucideIcon, Info } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  variant?: 'gold' | 'emerald' | 'amber' | 'rose' | 'blue' | 'slate';
  formula?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  onClick?: () => void;
}

export const MetricCard: React.FC<Props> = ({
  label,
  value,
  subtext,
  icon: Icon,
  variant = 'gold',
  formula,
  trend,
  onClick,
}) => {
  const [showFormula, setShowFormula] = useState(false);

  const variantStyles = {
    gold: {
      border: 'border-amber-500/30 hover:border-amber-500/50',
      iconBg: 'bg-amber-500/15 text-amber-400',
      valColor: 'text-amber-400',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.06)]',
    },
    emerald: {
      border: 'border-emerald-500/30 hover:border-emerald-500/50',
      iconBg: 'bg-emerald-500/15 text-emerald-400',
      valColor: 'text-emerald-400',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.06)]',
    },
    amber: {
      border: 'border-orange-500/30 hover:border-orange-500/50',
      iconBg: 'bg-orange-500/15 text-orange-400',
      valColor: 'text-orange-400',
      glow: 'shadow-[0_0_20px_rgba(249,115,22,0.06)]',
    },
    rose: {
      border: 'border-rose-500/30 hover:border-rose-500/50',
      iconBg: 'bg-rose-500/15 text-rose-400',
      valColor: 'text-rose-400',
      glow: 'shadow-[0_0_20px_rgba(244,63,94,0.06)]',
    },
    blue: {
      border: 'border-blue-500/30 hover:border-blue-500/50',
      iconBg: 'bg-blue-500/15 text-blue-400',
      valColor: 'text-blue-400',
      glow: 'shadow-[0_0_20px_rgba(59,130,246,0.06)]',
    },
    slate: {
      border: 'border-slate-800 hover:border-slate-700',
      iconBg: 'bg-slate-800 text-slate-400',
      valColor: 'text-white',
      glow: '',
    },
  }[variant];

  return (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-xl bg-[#111927]/90 border ${variantStyles.border} ${variantStyles.glow} transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
          {formula && (
            <div className="relative">
              <button
                type="button"
                onMouseEnter={() => setShowFormula(true)}
                onMouseLeave={() => setShowFormula(false)}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowFormula(!showFormula);
                }}
                className="text-slate-500 hover:text-slate-300 focus:outline-none transition-colors"
                title="View Calculation Formula"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
              {showFormula && (
                <div className="absolute left-0 bottom-full mb-2 w-64 p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300 shadow-xl z-30">
                  <div className="font-semibold text-amber-400 mb-1">Financial Calculation:</div>
                  <div className="font-mono text-slate-200">{formula}</div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className={`p-2 rounded-lg ${variantStyles.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className={`text-2xl font-bold font-mono tracking-tight tabular-nums ${variantStyles.valColor}`}>
          {value}
        </span>
        {trend && (
          <span
            className={`text-xs font-medium font-mono ${
              trend.isPositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {trend.value}
          </span>
        )}
      </div>

      {subtext && <p className="mt-1 text-xs text-slate-400 font-normal">{subtext}</p>}
    </div>
  );
};
