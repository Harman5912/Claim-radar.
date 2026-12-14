import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ReturnRecord } from '../types';
import { Package, Search, Filter, ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  onOpenClaim: (id: string) => void;
}

export const ReturnsPage: React.FC<Props> = ({ onOpenClaim }) => {
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [faultFilter, setFaultFilter] = useState('ALL');
  const [eligibilityFilter, setEligibilityFilter] = useState('ALL');

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const data = await api.getReturns({
        search,
        faultType: faultFilter,
        eligibility: eligibilityFilter,
      });
      setReturns(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, [search, faultFilter, eligibilityFilter]);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            Inbound Returns Repository
            <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
              {returns.length} Total Intake Records
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Full warehouse manifest log across all hubs before and after fault verification.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-xl bg-[#111927] border border-slate-800 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search return ID, order, SKU, or product..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <select
            value={faultFilter}
            onChange={(e) => setFaultFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
          >
            <option value="ALL">All Fault Types</option>
            <option value="VENDOR_FAULT">Vendor Fault</option>
            <option value="CUSTOMER_FAULT">Customer Remorse</option>
            <option value="COURIER_FAULT">Courier Transit Damage</option>
          </select>
        </div>

        <div>
          <select
            value={eligibilityFilter}
            onChange={(e) => setEligibilityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
          >
            <option value="ALL">All Eligibility</option>
            <option value="true">Eligible for Compensation</option>
            <option value="false">Non-Eligible</option>
          </select>
        </div>
      </div>

      {/* Returns Table */}
      <div className="rounded-xl border border-slate-800 bg-[#111927] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Return ID</th>
                <th className="py-3 px-3">Order ID</th>
                <th className="py-3 px-3">SKU & Item</th>
                <th className="py-3 px-3">Vendor</th>
                <th className="py-3 px-3 text-right">Value</th>
                <th className="py-3 px-3">Reason</th>
                <th className="py-3 px-3">Fault Attribution</th>
                <th className="py-3 px-3 text-center">Eligible?</th>
                <th className="py-3 px-4 text-right">Claim Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/40 text-slate-300">
              {returns.map((r) => (
                <tr key={r.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="py-3 px-4 font-bold text-amber-300">{r.return_id}</td>
                  <td className="py-3 px-3 text-white">{r.order_id}</td>
                  <td className="py-3 px-3 max-w-[200px]">
                    <div className="text-white font-sans truncate">{r.product_name}</div>
                    <div className="text-[10px] text-slate-500">{r.sku}</div>
                  </td>
                  <td className="py-3 px-3 font-sans">{r.vendor_name}</td>
                  <td className="py-3 px-3 text-right font-bold text-white">
                    ₹{r.return_value.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-slate-400 font-sans">{r.return_reason}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        r.fault_type === 'VENDOR_FAULT'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {r.fault_type}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    {r.claim_eligibility ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-sans font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-sans">
                        <XCircle className="w-3.5 h-3.5" /> No
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {r.claim_eligibility ? (
                      <button
                        onClick={() => onOpenClaim(r.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 hover:underline"
                      >
                        {r.id} <ArrowUpRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span className="text-slate-600 font-sans text-xs">Customer Remorse</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
