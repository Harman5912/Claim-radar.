import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ReturnRecord } from '../types';
import { FolderLock, FileCheck2, AlertCircle, ArrowUpRight, Upload, CheckCircle2 } from 'lucide-react';

interface Props {
  onOpenClaim: (id: string) => void;
}

export const EvidenceCenterPage: React.FC<Props> = ({ onOpenClaim }) => {
  const [claims, setClaims] = useState<ReturnRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getClaims({ limit: 50, queueOnly: true })
      .then((res) => setClaims(res.data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <FolderLock className="w-5 h-5 text-amber-400" />
          Evidence Verification Center
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Audited documentary proofs: Invoices, Hub GRNs, Inspection Photos, Transit PODs, and Vendor Notices.
        </p>
      </div>

      {/* Grid of Evidence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {claims.map((claim) => {
          const readyCount = claim.evidence_items.filter((e) => e.status === 'READY').length;
          const percentage = Math.round((readyCount / 5) * 100);
          const isComplete = percentage === 100;

          return (
            <div
              key={claim.id}
              className="p-5 rounded-xl bg-[#111927] border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold font-mono text-amber-300">{claim.id}</span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isComplete
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    }`}
                  >
                    {isComplete ? '100% READY' : `${percentage}% VERIFIED`}
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-white truncate">{claim.product_name}</h3>
                <p className="text-[11px] text-slate-400">{claim.vendor_name} · ₹{claim.claimable_amount.toLocaleString()}</p>

                {/* Completeness Bar */}
                <div className="my-3">
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-1">
                    <span>Readiness Completeness</span>
                    <span className={isComplete ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                      {readyCount}/5 Documents
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isComplete ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                {/* Evidence Checklist Mini */}
                <div className="space-y-1.5 text-[11px] font-mono my-3">
                  {claim.evidence_items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-slate-400">
                      <span className="truncate max-w-[200px]">{item.name}</span>
                      <span className={item.status === 'READY' ? 'text-emerald-400' : 'text-rose-400'}>
                        {item.status === 'READY' ? '✓' : 'MISSING'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-500 font-mono">Hub: {claim.hub}</span>
                <button
                  onClick={() => onOpenClaim(claim.id)}
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                >
                  Inspect Evidence <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
