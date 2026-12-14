import React, { useState } from 'react';
import { ReturnRecord } from '../types';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';

interface Props {
  claim: ReturnRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: ReturnRecord) => void;
}

export const RaiseClaimModal: React.FC<Props> = ({
  claim,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { addToast, refreshSummary } = useDemo();
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleRaise = async () => {
    setSubmitting(true);
    try {
      const res = await api.raiseClaim(claim.id, 'Harman Sadhwani');
      addToast({
        type: 'success',
        title: `Claim ${claim.id} Raised Successfully`,
        description: `Dispatched to ${claim.vendor_name} portal with 5/5 verified evidence attachments.`,
        amount: claim.claimable_amount,
      });
      await refreshSummary();
      onSuccess(res.claim);
      onClose();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Failed to Raise Claim',
        description: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-[#0F172A] border border-amber-500/40 shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Raise Vendor Recovery Claim</h3>
            <p className="text-xs text-slate-400">Formal SLA filing via electronic claims gateway</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5 my-4 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-slate-400">Claim ID:</span>
            <span className="text-amber-400 font-bold">{claim.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Vendor Partner:</span>
            <span className="text-slate-200">{claim.vendor_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Product SKU:</span>
            <span className="text-slate-200">{claim.sku}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Validated Defect:</span>
            <span className="text-rose-400">{claim.return_reason} ({claim.fault_type})</span>
          </div>
          <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
            <span className="text-slate-300 font-sans font-medium">Claimable Amount:</span>
            <span className="text-emerald-400 font-bold">₹{claim.claimable_amount.toLocaleString()}</span>
          </div>
        </div>

        <div className="text-xs text-slate-400 space-y-1 mb-6">
          <p className="flex items-center gap-1.5 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            5 statutory evidence records digitally signed and bundled.
          </p>
          <p className="flex items-center gap-1.5 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            Claim submission timestamp will be officially recorded in audit trail.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleRaise}
            className="px-5 py-2.5 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 disabled:opacity-60"
          >
            {submitting ? 'Transmitting Claim...' : 'Confirm & Raise Claim'}
          </button>
        </div>
      </div>
    </div>
  );
};
