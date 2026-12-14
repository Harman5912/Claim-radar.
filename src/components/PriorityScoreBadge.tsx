import React from 'react';
import { PriorityLevel } from '../types';

interface Props {
  score: number;
  level: PriorityLevel;
  showBreakdownHint?: boolean;
}

export const PriorityScoreBadge: React.FC<Props> = ({ score, level }) => {
  const levelStyles: Record<PriorityLevel, { text: string; bg: string; border: string; glow: string }> = {
    CRITICAL: {
      text: 'text-rose-400',
      bg: 'bg-rose-950/40',
      border: 'border-rose-500/50',
      glow: 'shadow-[0_0_10px_rgba(244,63,94,0.2)]',
    },
    HIGH: {
      text: 'text-orange-400',
      bg: 'bg-orange-950/30',
      border: 'border-orange-500/40',
      glow: 'shadow-[0_0_8px_rgba(249,115,22,0.15)]',
    },
    MEDIUM: {
      text: 'text-amber-400',
      bg: 'bg-amber-950/20',
      border: 'border-amber-500/30',
      glow: '',
    },
    LOW: {
      text: 'text-slate-400',
      bg: 'bg-slate-900/40',
      border: 'border-slate-700/40',
      glow: '',
    },
  };

  const style = levelStyles[level] || levelStyles.LOW;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono font-bold border ${style.bg} ${style.border} ${style.glow}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${level === 'CRITICAL' ? 'bg-rose-400 animate-ping' : level === 'HIGH' ? 'bg-orange-400' : 'bg-slate-400'}`} />
      <span className={style.text}>{score}</span>
      <span className="text-[10px] text-slate-400 tracking-wider">/100</span>
      <span className={`text-[10px] font-semibold tracking-wider uppercase ml-0.5 ${style.text}`}>
        {level}
      </span>
    </div>
  );
};
