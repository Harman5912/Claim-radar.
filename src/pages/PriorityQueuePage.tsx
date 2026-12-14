import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ReturnRecord } from '../types';
import { DeadlineCountdown } from '../components/DeadlineCountdown';
import { PriorityScoreBadge } from '../components/PriorityScoreBadge';
import { ClaimStatusBadge } from '../components/ClaimStatusBadge';
import { Flame, ArrowUpRight, ShieldAlert, Clock, RefreshCw } from 'lucide-react';

interface Props {
  onOpenClaim: (id: string) => void;
  onRaiseModal: (claim: ReturnRecord) => void;
}

export const PriorityQueuePage: React.FC<Props> = ({ onOpenClaim, onRaiseModal }) => {
  const [claims, setClaims] = useState<ReturnRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.getClaims({
        sort: 'priority_score',
        order: 'desc',
        limit: 50,
        queueOnly: true,
      });
      // Filter out resolved claims
      const active = res.data.filter((r) => r.claim_status !== 'RESOLVED' && r.claim_status !== 'LAPSED');
      setClaims(active);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            Priority Recovery Queue
            <span className="text-xs font-mono font-bold text-rose-400 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/30">
              {claims.length} Active High-Risk Claims
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Strict algorithm-driven triage: Claims prioritized by capital at risk, deadline urgency, and evidence readiness.
          </p>
        </div>

        <button
          onClick={fetchQueue}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          title="Refresh Queue"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
        </button>
      </div>

      {/* Queue Cards Grid */}
      <div className="space-y-3">
        {claims.length === 0 ? (
          <div className="p-12 text-center text-slate-500 bg-[#111927] rounded-xl border border-slate-800">
            No active claims in the priority queue. All pending claims resolved.
          </div>
        ) : (
          claims.map((claim, idx) => (
            <div
              key={claim.id}
              onClick={() => onOpenClaim(claim.id)}
              className="p-4 rounded-xl bg-[#111927] border border-slate-800 hover:border-amber-500/50 hover:bg-slate-900 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 font-mono font-bold text-xs text-slate-400">
                  #{idx + 1}
                </div>

                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-amber-300 text-sm group-hover:text-amber-200">
                      {claim.id}
                    </span>
                    <span className="text-xs font-medium text-slate-300">{claim.vendor_name}</span>
                    <ClaimStatusBadge status={claim.claim_status} />
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-1">{claim.product_name}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-1">
                    <span>SKU: {claim.sku}</span>
                    <span>·</span>
                    <span>Order: {claim.order_id}</span>
                    <span>·</span>
                    <span>Hub: {claim.hub}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase block font-sans">Claimable</span>
                  <span className="text-base font-bold text-emerald-400 font-mono">
                    ₹{claim.claimable_amount.toLocaleString()}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase block font-sans mb-0.5">SLA Countdown</span>
                  <DeadlineCountdown deadline={claim.claim_deadline} />
                </div>

                <div>
                  <PriorityScoreBadge score={claim.priority_score} level={claim.priority_level} />
                </div>

                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {claim.claim_status === 'READY_TO_CLAIM' ? (
                    <button
                      onClick={() => onRaiseModal(claim)}
                      className="px-4 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 text-xs shadow-md transition-colors"
                    >
                      Raise Claim
                    </button>
                  ) : (
                    <button
                      onClick={() => onOpenClaim(claim.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
                    >
                      Workspace
                      <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
