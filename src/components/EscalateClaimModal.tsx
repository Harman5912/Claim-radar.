import React, { useState } from 'react';
import { ReturnRecord } from '../types';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { AlertTriangle, X } from 'lucide-react';

interface Props {
  claim: ReturnRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: ReturnRecord) => void;
}

export const EscalateClaimModal: React.FC<Props> = ({
  claim,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { addToast, refreshSummary } = useDemo();
  const [reason, setReason] = useState('Vendor deadline approaching with no RMA acknowledgement.');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.escalateClaim(claim.id, reason, 'Harman Sadhwani');
      addToast({
        type: 'warning',
        title: `Claim ${claim.id} Escalated`,
        description: `Triggered critical alert for vendor executive relations desk.`,
      });
      await refreshSummary();
      onSuccess(res.claim);
      onClose();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Escalation Failed', description: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-[#0F172A] border border-rose-500/40 shadow-2xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Escalate Claim Priority</h3>
            <p className="text-xs text-slate-400">Trigger executive intervention and high-priority alert</p>
          </div>
        </div>

        <form onSubmit={handleEscalate} className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Claim ID:</span>
              <span className="text-rose-400 font-bold">{claim.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Vendor:</span>
              <span className="text-white">{claim.vendor_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Recoverable Amount:</span>
              <span className="text-amber-400 font-bold">₹{claim.claimable_amount.toLocaleString()}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Reason for Escalation
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-600 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/30 transition-all disabled:opacity-60"
            >
              {submitting ? 'Escalating...' : 'Confirm Escalation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
