import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ActivityLog } from '../types';
import { History, Search, RefreshCw, User, ShieldCheck } from 'lucide-react';

interface Props {
  onOpenClaim?: (id: string) => void;
}

export const ActivityLogPage: React.FC<Props> = ({ onOpenClaim }) => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getActivityLog();
      setLogs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((log) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.user.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      (log.claim_id && log.claim_id.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <History className="w-5 h-5 text-amber-400" />
            Immutable Audit Trail & Activity Log
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Cryptographically timestamped operational record of system events, claim submissions, and user actions.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3.5 rounded-xl bg-[#111927] border border-slate-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter audit trail by user, action, claim ID (e.g. CLM-1042), or keyword..."
          className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
        />
      </div>

      {/* Activity Timeline List */}
      <div className="rounded-xl border border-slate-800 bg-[#111927] divide-y divide-slate-800/80">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs font-sans">
            No audit records matching filter criteria.
          </div>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="p-4 flex items-start justify-between gap-4 hover:bg-slate-900/40">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-amber-400 font-bold shrink-0">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{item.user}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                      {item.action}
                    </span>
                    {item.claim_id && onOpenClaim && (
                      <button
                        onClick={() => onOpenClaim(item.claim_id!)}
                        className="text-xs font-mono font-bold text-amber-400 hover:underline"
                      >
                        {item.claim_id}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.details}</p>
                </div>
              </div>

              <span className="text-[10px] text-slate-500 font-mono shrink-0">
                {new Date(item.timestamp).toLocaleDateString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
