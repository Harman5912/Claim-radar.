import React from 'react';
import { ReturnRecord } from '../types';
import { DeadlineCountdown } from './DeadlineCountdown';
import { PriorityScoreBadge } from './PriorityScoreBadge';
import { ArrowUpRight, Flame, ShieldAlert } from 'lucide-react';

interface Props {
  claims: ReturnRecord[];
  onOpenClaim: (claimId: string) => void;
  currency?: string;
}

export const UrgentActionQueue: React.FC<Props> = ({
  claims,
  onOpenClaim,
  currency = '₹',
}) => {
  return (
    <div className="p-4 rounded-xl bg-[#111927] border border-amber-500/30 flex flex-col h-full shadow-[0_0_25px_rgba(245,158,11,0.05)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-100 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400" />
            Action Required
          </h3>
        </div>
        <span className="text-xs font-mono text-amber-400 font-semibold">
          Top {claims.length} High-Risk
        </span>
      </div>

      {/* Claims List */}
      <div className="mt-3 space-y-2.5 flex-1 overflow-y-auto pr-1">
        {claims.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-slate-600" />
            <span>No critical claims pending in the immediate window.</span>
          </div>
        ) : (
          claims.map((claim) => (
            <div
              key={claim.id}
              onClick={() => onOpenClaim(claim.id)}
              className="group p-3 rounded-lg bg-slate-900/80 border border-slate-800/80 hover:border-amber-500/50 hover:bg-slate-900 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-300 group-hover:text-amber-200">
                      {claim.id}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate max-w-[120px]">
                      {claim.vendor_name}
                    </span>
                  </div>
                  <div className="text-sm font-bold font-mono text-white mt-1">
                    {currency}{claim.claimable_amount.toLocaleString()}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <PriorityScoreBadge score={claim.priority_score} level={claim.priority_level} />
                  <DeadlineCountdown deadline={claim.claim_deadline} compact />
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
                <span className="text-slate-400 truncate max-w-[180px] text-[11px]">
                  {claim.product_name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenClaim(claim.id);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all"
                >
                  Open Claim
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
