import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Vendor } from '../types';
import { Building2, ShieldAlert, TrendingUp, Clock, AlertTriangle, ArrowRight, DollarSign } from 'lucide-react';

interface Props {
  onOpenVendorClaims?: (vendorName: string) => void;
}

export const VendorsPage: React.FC<Props> = ({ onOpenVendorClaims }) => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getVendors()
      .then((data) => setVendors(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Building2 className="w-5 h-5 text-amber-400" />
          Vendor Partner Profiles & Compliance
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Operational risk profiles, claim dispute response velocity, and historical recovery leakage rates.
        </p>
      </div>

      {/* Grid of Vendor Profile Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vendors.map((vendor) => {
          const isHighRisk = vendor.riskLevel === 'HIGH';
          const isMedRisk = vendor.riskLevel === 'MEDIUM';

          return (
            <div
              key={vendor.id}
              className={`p-5 rounded-xl bg-[#111927] border transition-all flex flex-col justify-between ${
                isHighRisk
                  ? 'border-rose-500/40 shadow-[0_0_20px_rgba(244,63,94,0.06)]'
                  : 'border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{vendor.name}</h3>
                    <span className="text-xs font-mono text-slate-400">
                      Code: {vendor.code} · {vendor.category}
                    </span>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                        isHighRisk
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : isMedRisk
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {vendor.riskLevel} RISK
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Operational Indicator</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 font-mono text-xs my-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-sans">Total Inbound Returns:</span>
                    <span className="text-white font-bold">{vendor.totalReturns}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-sans">Eligible Vendor Claims:</span>
                    <span className="text-amber-400 font-bold">{vendor.eligibleClaims}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-sans">Contract SLA Turnaround:</span>
                    <span className="text-slate-200">{vendor.turnaroundHours} Hours</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-800 pt-2">
                    <span className="text-slate-400 font-sans">Recovery Conversion:</span>
                    <span className="text-emerald-400 font-bold">{vendor.recoveryRate}%</span>
                  </div>
                </div>

                {/* Financial Summary Bars */}
                <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
                  <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase font-sans">Claimed</span>
                    <span className="font-bold text-amber-300">₹{(vendor.claimValue / 1000).toFixed(0)}k</span>
                  </div>
                  <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase font-sans">Recovered</span>
                    <span className="font-bold text-emerald-400">₹{(vendor.recoveredValue / 1000).toFixed(0)}k</span>
                  </div>
                  <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase font-sans">Lost</span>
                    <span className="font-bold text-rose-400">₹{(vendor.lostValue / 1000).toFixed(0)}k</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-500 truncate max-w-[180px] text-[11px] font-mono">
                  {vendor.contactEmail}
                </span>
                {onOpenVendorClaims && (
                  <button
                    onClick={() => onOpenVendorClaims(vendor.name)}
                    className="text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
                  >
                    View Claims <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
