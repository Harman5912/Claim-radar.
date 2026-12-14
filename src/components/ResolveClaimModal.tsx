import React, { useState } from 'react';
import { ReturnRecord } from '../types';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { Award, DollarSign, X } from 'lucide-react';

interface Props {
  claim: ReturnRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: ReturnRecord) => void;
}

export const ResolveClaimModal: React.FC<Props> = ({
  claim,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { addToast, refreshSummary } = useDemo();
  const [amount, setAmount] = useState<number>(claim.claimable_amount);
  const [resolutionType, setResolutionType] = useState('Full Recovery');
  const [notes, setNotes] = useState('Vendor defect admitted; full credit note issued.');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await api.resolveClaim(claim.id, {
        approvedAmount: Number(amount),
        resolutionType,
        notes,
        user: 'Harman Sadhwani',
      });

      addToast({
        type: 'success',
        title: `₹${Number(amount).toLocaleString()} Recovery Secured!`,
        description: `Claim ${claim.id} successfully resolved with ${claim.vendor_name}. Financial recovery metrics updated.`,
        amount: Number(amount),
      });

      await refreshSummary();
      onSuccess(res.claim);
      onClose();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Resolution Failed',
        description: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-[#0F172A] border border-emerald-500/40 shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Resolve & Secure Recovery</h3>
            <p className="text-xs text-slate-400">Record vendor credit note and close claim</p>
          </div>
        </div>

        <form onSubmit={handleResolve} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Approved Recovery Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400 font-mono font-bold text-sm">
                ₹
              </span>
              <input
                type="number"
                min="0"
                max={claim.claimable_amount * 2}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
                className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-base font-bold focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Original claimable amount: <span className="font-mono text-slate-200">₹{claim.claimable_amount.toLocaleString()}</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Resolution Type
            </label>
            <select
              value={resolutionType}
              onChange={(e) => setResolutionType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-medium focus:border-emerald-500 focus:outline-none"
            >
              <option value="Full Recovery">Full Recovery (100% Value Credit)</option>
              <option value="Partial Settlement">Partial Settlement (Agreed Depreciation)</option>
              <option value="Vendor Credit Note">Vendor Commercial Credit Note</option>
              <option value="Inventory Replacement Credit">Inventory Replacement Credit</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Resolution Audit Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter vendor dispute outcome, RMA credit note number, or terms..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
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
              className="px-5 py-2.5 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-60"
            >
              <DollarSign className="w-4 h-4 fill-current" />
              {submitting ? 'Recording Settlement...' : `Confirm ₹${amount.toLocaleString()} Recovery`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
