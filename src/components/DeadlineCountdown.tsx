import React, { useMemo } from 'react';
import { useDemo } from '../context/DemoContext';
import { Clock, AlertTriangle, ShieldCheck, AlertOctagon } from 'lucide-react';

interface Props {
  deadline: string;
  isResolved?: boolean;
  className?: string;
  showIcon?: boolean;
  compact?: boolean;
}

export const DeadlineCountdown: React.FC<Props> = ({
  deadline,
  isResolved = false,
  className = '',
  showIcon = true,
  compact = false,
}) => {
  const { currentTime } = useDemo();

  const { formatted, status, hoursRemaining } = useMemo(() => {
    if (isResolved) {
      return { formatted: 'RESOLVED', status: 'RESOLVED', hoursRemaining: 999 };
    }

    const deadlineMs = new Date(deadline).getTime();
    const nowMs = currentTime.getTime();
    const diffMs = deadlineMs - nowMs;

    if (diffMs <= 0) {
      return { formatted: 'LAPSED', status: 'LAPSED', hoursRemaining: 0 };
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let statusType = 'SAFE';
    if (hours < 6) {
      statusType = 'CRITICAL';
    } else if (hours < 24) {
      statusType = 'EXPIRING';
    } else if (hours <= 72) {
      statusType = 'AT_RISK';
    }

    const pad = (n: number) => n.toString().padStart(2, '0');
    const formattedStr = compact
      ? hours > 24
        ? `${Math.floor(hours / 24)}d ${hours % 24}h`
        : `${pad(hours)}h ${pad(minutes)}m`
      : `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

    return { formatted: formattedStr, status: statusType, hoursRemaining: hours };
  }, [deadline, currentTime, isResolved, compact]);

  // Color styles compliant with design guidelines
  const styles = {
    CRITICAL: 'text-rose-400 bg-rose-950/40 border-rose-600/50 shadow-[0_0_12px_rgba(244,63,94,0.15)]',
    EXPIRING: 'text-amber-400 bg-amber-950/40 border-amber-600/50',
    AT_RISK: 'text-orange-400 bg-orange-950/30 border-orange-600/40',
    SAFE: 'text-emerald-400 bg-emerald-950/30 border-emerald-600/40',
    LAPSED: 'text-slate-400 bg-slate-900/60 border-slate-700/50 line-through opacity-80',
    RESOLVED: 'text-blue-400 bg-blue-950/30 border-blue-600/40',
  }[status];

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    CRITICAL: AlertOctagon,
    EXPIRING: AlertTriangle,
    AT_RISK: Clock,
    SAFE: ShieldCheck,
    LAPSED: AlertOctagon,
    RESOLVED: ShieldCheck,
  };

  const Icon = iconMap[status] || Clock;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium border ${styles} ${className}`}
      title={`Remaining: ${hoursRemaining.toFixed(1)} hours`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span className="tracking-tight">{formatted}</span>
    </div>
  );
};
