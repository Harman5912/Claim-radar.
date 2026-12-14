import React from 'react';
import { ClaimStatus } from '../types';

interface Props {
  status: ClaimStatus;
}

export const ClaimStatusBadge: React.FC<Props> = ({ status }) => {
  const statusConfig: Record<ClaimStatus, { label: string; text: string; dot: string }> = {
    ELIGIBLE: { label: 'Eligible', text: 'text-sky-400', dot: 'bg-sky-400' },
    PENDING_REVIEW: { label: 'Pending Review', text: 'text-amber-400', dot: 'bg-amber-400' },
    READY_TO_CLAIM: { label: 'Ready to Claim', text: 'text-emerald-400', dot: 'bg-emerald-400' },
    RAISED: { label: 'Claim Raised', text: 'text-amber-300', dot: 'bg-amber-300' },
    UNDER_REVIEW: { label: 'Vendor Review', text: 'text-purple-400', dot: 'bg-purple-400' },
    APPROVED: { label: 'Approved', text: 'text-emerald-300', dot: 'bg-emerald-300' },
    PARTIALLY_APPROVED: { label: 'Partially Approved', text: 'text-teal-400', dot: 'bg-teal-400' },
    REJECTED: { label: 'Customer Fault / Rejected', text: 'text-slate-400', dot: 'bg-slate-500' },
    LAPSED: { label: 'Lapsed (Expired)', text: 'text-rose-400', dot: 'bg-rose-500' },
    RESOLVED: { label: 'Recovered & Resolved', text: 'text-emerald-400', dot: 'bg-emerald-400' },
    ESCALATED: { label: 'Escalated', text: 'text-rose-300', dot: 'bg-rose-400' },
  };

  const current = statusConfig[status] || { label: status, text: 'text-slate-300', dot: 'bg-slate-400' };

  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-medium">
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <span className={current.text}>{current.label}</span>
    </div>
  );
};
