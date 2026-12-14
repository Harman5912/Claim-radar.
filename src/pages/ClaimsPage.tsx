import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ReturnRecord } from '../types';
import { DeadlineCountdown } from '../components/DeadlineCountdown';
import { PriorityScoreBadge } from '../components/PriorityScoreBadge';
import { ClaimStatusBadge } from '../components/ClaimStatusBadge';
import {
  Search,
  Filter,
  ArrowUpDown,
  ArrowUpRight,
  RefreshCw,
  FileSpreadsheet,
  Download,
  AlertOctagon,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';

interface Props {
  onOpenClaim: (id: string) => void;
  onOpenPackage: (id: string) => void;
  onRaiseModal: (claim: ReturnRecord) => void;
}

export const ClaimsPage: React.FC<Props> = ({
  onOpenClaim,
  onOpenPackage,
  onRaiseModal,
}) => {
  const { addToast } = useDemo();
  const [claims, setClaims] = useState<ReturnRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [vendorFilter, setVendorFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState('priority_score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const res = await api.getClaims({
        search,
        status: statusFilter,
        priority: priorityFilter,
        vendor: vendorFilter,
        category: categoryFilter,
        sort: sortKey,
        order: sortOrder,
        page,
        limit: 15,
        queueOnly: true,
      });
      setClaims(res.data);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [search, statusFilter, priorityFilter, vendorFilter, categoryFilter, sortKey, sortOrder, page]);

  const handleExportCsv = () => {
    if (claims.length === 0) return;
    const headers = ['Claim ID', 'Order ID', 'Vendor', 'SKU', 'Product', 'Claim Value', 'Status', 'Priority', 'Deadline'];
    const rows = claims.map((c) => [
      c.id,
      c.order_id,
      c.vendor_name,
      c.sku,
      `"${c.product_name}"`,
      c.claimable_amount,
      c.claim_status,
      c.priority_level,
      c.claim_deadline,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CLAIMRADAR_CLAIMS_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    addToast({ type: 'success', title: 'Exported Claims CSV' });
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Recovery Claims Queue
            <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
              {total} Eligible Records
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time control table sorted by transparent priority score and statutory filing deadline.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={fetchClaims}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Refresh Table"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-[#111927] border border-slate-800 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Instant Search */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search claim ID (e.g. CLM-1042), order, SKU, vendor..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="READY_TO_CLAIM">Ready to Claim</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="ELIGIBLE">Eligible (Unfiled)</option>
              <option value="RAISED">Claim Raised</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="RESOLVED">Resolved / Recovered</option>
              <option value="LAPSED">Lapsed (Expired)</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
            >
              <option value="ALL">All Priorities</option>
              <option value="CRITICAL">Critical (Score ≥ 80)</option>
              <option value="HIGH">High (Score 55-79)</option>
              <option value="MEDIUM">Medium (Score 30-54)</option>
              <option value="LOW">Low (Score &lt; 30)</option>
            </select>
          </div>

          {/* Vendor Filter */}
          <div>
            <select
              value={vendorFilter}
              onChange={(e) => {
                setVendorFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
            >
              <option value="ALL">All Vendors</option>
              <option value="ABC Electronics">ABC Electronics</option>
              <option value="Nova Appliances">Nova Appliances</option>
              <option value="Vertex Mobiles">Vertex Mobiles</option>
              <option value="UrbanCart Supplies">UrbanCart Supplies</option>
              <option value="Prime Accessories">Prime Accessories</option>
              <option value="TechNest Distribution">TechNest Distribution</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-xl border border-slate-800 bg-[#111927] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Claim ID</th>
                <th className="py-3 px-3 font-semibold">Order / Hub</th>
                <th className="py-3 px-3 font-semibold">Vendor Partner</th>
                <th className="py-3 px-3 font-semibold">Product & SKU</th>
                <th className="py-3 px-3 font-semibold text-right">Claim Value</th>
                <th className="py-3 px-3 font-semibold">Filing Deadline</th>
                <th className="py-3 px-3 font-semibold">Priority Score</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/40 text-slate-300">
              {claims.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500 font-sans">
                    No matching claims found for this filter criteria.
                  </td>
                </tr>
              ) : (
                claims.map((claim) => (
                  <tr
                    key={claim.id}
                    className="hover:bg-slate-900/80 transition-colors group cursor-pointer"
                    onClick={() => onOpenClaim(claim.id)}
                  >
                    <td className="py-3 px-4">
                      <span className="font-bold text-amber-300 group-hover:text-amber-200">
                        {claim.id}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-white">{claim.order_id}</div>
                      <div className="text-[10px] text-slate-500">{claim.hub}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-slate-200 font-sans font-medium">{claim.vendor_name}</div>
                    </td>
                    <td className="py-3 px-3 max-w-[200px]">
                      <div className="text-white font-sans truncate">{claim.product_name}</div>
                      <div className="text-[10px] text-slate-500">{claim.sku} · {claim.category}</div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="text-sm font-bold text-emerald-400">
                        ₹{claim.claimable_amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <DeadlineCountdown
                        deadline={claim.claim_deadline}
                        isResolved={claim.claim_status === 'RESOLVED'}
                      />
                    </td>
                    <td className="py-3 px-3">
                      <PriorityScoreBadge score={claim.priority_score} level={claim.priority_level} />
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <ClaimStatusBadge status={claim.claim_status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {claim.claim_status === 'READY_TO_CLAIM' ? (
                          <button
                            onClick={() => onRaiseModal(claim)}
                            className="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 text-[11px] shadow transition-colors"
                          >
                            Raise
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenClaim(claim.id)}
                            className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-[11px] flex items-center gap-1 transition-colors"
                          >
                            Workspace
                            <ArrowUpRight className="w-3 h-3 text-amber-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-3.5 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing {(page - 1) * 15 + 1} to {Math.min(page * 15, total)} of {total} claims
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white"
            >
              Previous
            </button>
            <span className="font-mono text-slate-300">
              Page {page} of {totalPages || 1}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
