import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ReturnRecord, EvidenceType } from '../types';
import { DeadlineCountdown } from '../components/DeadlineCountdown';
import { PriorityScoreBadge } from '../components/PriorityScoreBadge';
import { ClaimStatusBadge } from '../components/ClaimStatusBadge';
import { useDemo } from '../context/DemoContext';
import {
  ArrowLeft,
  FileText,
  ShieldAlert,
  Send,
  AlertTriangle,
  Award,
  Upload,
  CheckCircle2,
  Clock,
  UserCheck,
  Building,
  DollarSign,
  Package,
  Layers,
  MapPin,
  Check,
} from 'lucide-react';

interface Props {
  claimId: string;
  onBack: () => void;
  onOpenPackage: (id: string) => void;
  onRaiseModal: (claim: ReturnRecord) => void;
  onResolveModal: (claim: ReturnRecord) => void;
  onEscalateModal: (claim: ReturnRecord) => void;
}

export const ClaimDetailPage: React.FC<Props> = ({
  claimId,
  onBack,
  onOpenPackage,
  onRaiseModal,
  onResolveModal,
  onEscalateModal,
}) => {
  const { addToast } = useDemo();
  const [claim, setClaim] = useState<ReturnRecord | null>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClaim = async () => {
    try {
      const data = await api.getClaim(claimId);
      setClaim(data);
      const tl = await api.getClaimTimeline(claimId);
      setTimeline(tl.stages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaim();
  }, [claimId]);

  const handleUploadDemoEvidence = async (type: EvidenceType) => {
    if (!claim) return;
    try {
      const names: Record<EvidenceType, string> = {
        return_photo: 'Warehouse Inspection Defect Photo.jpg',
        invoice: 'Vendor Tax Commercial Invoice.pdf',
        grn: 'Hub Goods Inward Note GRN-991.pdf',
        courier_proof: 'Courier POD Delivery Scan.pdf',
        vendor_communication: 'Vendor Email RMA Authorization.eml',
      };

      const res = await api.uploadEvidence(claim.id, {
        type,
        name: names[type] || 'Uploaded Document.pdf',
        fileSize: '1.8 MB',
        user: 'Harman Sadhwani',
      });

      setClaim(res.claim);
      addToast({
        type: 'success',
        title: 'Evidence Verified & Attached',
        description: `Uploaded ${names[type]}. Evidence package readiness updated.`,
      });
      fetchClaim();
    } catch (e: any) {
      addToast({ type: 'error', title: 'Upload Failed', description: e.message });
    }
  };

  if (loading || !claim) {
    return (
      <div className="py-24 text-center text-slate-400">
        <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <span>Loading Claim Workspace ({claimId})...</span>
      </div>
    );
  }

  const isResolved = claim.claim_status === 'RESOLVED';
  const isLapsed = claim.claim_status === 'LAPSED';

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Navigation Back */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Claims Queue
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Logged in as:</span>
          <span className="text-xs font-bold text-amber-400">Harman Sadhwani (Admin)</span>
        </div>
      </div>

      {/* Main Workspace Hero Header */}
      <div className="p-6 rounded-2xl bg-[#111927] border border-amber-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-mono">
              {claim.id}
            </h1>
            <ClaimStatusBadge status={claim.claim_status} />
            <PriorityScoreBadge score={claim.priority_score} level={claim.priority_level} />
          </div>
          <p className="text-sm font-medium text-slate-300 mt-1">
            {claim.product_name} <span className="text-slate-500">({claim.sku})</span>
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
            <span>Vendor: <strong className="text-slate-200">{claim.vendor_name}</strong></span>
            <span>·</span>
            <span>Order: <strong className="text-slate-200">{claim.order_id}</strong></span>
            <span>·</span>
            <span>Hub: <strong className="text-slate-200">{claim.hub}</strong></span>
          </div>
        </div>

        {/* Financial + Deadline Hero Lockup */}
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
              {isResolved ? 'Recovered Amount' : 'Recoverable Value'}
            </span>
            <span className={`text-3xl font-extrabold font-mono tabular-nums ${isResolved ? 'text-emerald-400' : 'text-amber-400'}`}>
              ₹{(isResolved ? claim.recovered_amount : claim.claimable_amount).toLocaleString()}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
              Portal SLA Countdown
            </span>
            <DeadlineCountdown deadline={claim.claim_deadline} isResolved={isResolved} />
          </div>
        </div>
      </div>

      {/* Action Buttons Toolbar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenPackage(claim.id)}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition-colors"
          >
            <FileText className="w-4 h-4 text-amber-400" />
            Generate Claim Package
          </button>
        </div>

        <div className="flex items-center gap-3">
          {claim.claim_status !== 'RAISED' && !isResolved && (
            <button
              onClick={() => onRaiseModal(claim)}
              className="px-5 py-2 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              Raise Claim
            </button>
          )}

          {!isResolved && (
            <button
              onClick={() => onEscalateModal(claim)}
              className="px-4 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/50 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              Escalate
            </button>
          )}

          {!isResolved && (
            <button
              onClick={() => onResolveModal(claim)}
              className="px-5 py-2 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition-all"
            >
              <Award className="w-3.5 h-3.5" />
              Resolve & Secure Recovery
            </button>
          )}
        </div>
      </div>

      {/* Grid: Details, Financial, Priority Engine, Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Claim Info & Financial (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Claim & Financial Information */}
          <div className="p-5 rounded-xl bg-[#111927] border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-400" />
              Return & Financial Information
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Order ID</span>
                <span className="text-white font-bold">{claim.order_id}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Return ID</span>
                <span className="text-white font-bold">{claim.return_id}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Category</span>
                <span className="text-slate-200">{claim.category}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Validated Defect Reason</span>
                <span className="text-rose-400 font-bold">{claim.return_reason}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Fault Attribution</span>
                <span className="text-amber-400 font-bold">{claim.fault_type}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Processing Hub</span>
                <span className="text-slate-200">{claim.hub}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Original Return Value</span>
                <span className="text-sm font-bold text-white">₹{claim.return_value.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Claimable Amount</span>
                <span className="text-sm font-bold text-amber-400">₹{claim.claimable_amount.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Recovered Capital</span>
                <span className="text-sm font-bold text-emerald-400">₹{claim.recovered_amount.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-sans">Unrecoverable Loss</span>
                <span className="text-sm font-bold text-rose-400">₹{claim.lost_amount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Transparent Explainable Priority Score */}
          <div className="p-5 rounded-xl bg-[#111927] border border-amber-500/30">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  Transparent Priority Scoring Engine
                </h3>
                <p className="text-xs text-slate-400">Explainable breakdown of the 0–100 composite priority score</p>
              </div>

              <div className="text-right">
                <span className="text-2xl font-extrabold text-amber-400 font-mono">
                  {claim.priority_score}
                </span>
                <span className="text-xs text-slate-500 font-mono">/100</span>
              </div>
            </div>

            {/* Visual Formula Bars */}
            <div className="space-y-3 font-mono text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Value Impact (Max 35)</span>
                  <span className="text-amber-400 font-bold">{claim.priority_breakdown.valueScore} / 35</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${(claim.priority_breakdown.valueScore / 35) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Deadline Urgency (Max 35)</span>
                  <span className="text-rose-400 font-bold">{claim.priority_breakdown.deadlineUrgency} / 35</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full"
                    style={{ width: `${(claim.priority_breakdown.deadlineUrgency / 35) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Evidence Readiness (Max 15)</span>
                  <span className="text-emerald-400 font-bold">{claim.priority_breakdown.evidenceReadiness} / 15</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${(claim.priority_breakdown.evidenceReadiness / 15) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Vendor Dispute Risk (Max 15)</span>
                  <span className="text-orange-400 font-bold">{claim.priority_breakdown.vendorRisk} / 15</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full bg-orange-400 rounded-full"
                    style={{ width: `${(claim.priority_breakdown.vendorRisk / 15) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Evidence Package Management */}
          <div className="p-5 rounded-xl bg-[#111927] border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  Statutory Evidence Dossier
                </h3>
                <p className="text-xs text-slate-400">5 standard verification proofs required for vendor claims</p>
              </div>

              <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                {claim.evidence_items.filter((e) => e.status === 'READY').length} / 5 Ready
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { type: 'return_photo' as EvidenceType, label: 'Physical Return Photo / Defect Scan' },
                { type: 'invoice' as EvidenceType, label: 'Vendor Purchase Commercial Invoice' },
                { type: 'grn' as EvidenceType, label: 'Hub Goods Inward Note (GRN)' },
                { type: 'courier_proof' as EvidenceType, label: 'Courier Proof of Delivery (POD)' },
                { type: 'vendor_communication' as EvidenceType, label: 'Vendor RMA Communication / Email' },
              ].map((evDoc) => {
                const existing = claim.evidence_items.find((e) => e.type === evDoc.type);
                const isReady = existing && existing.status === 'READY';

                return (
                  <div
                    key={evDoc.type}
                    className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs font-mono"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                          isReady ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isReady ? <Check className="w-3 h-3 stroke-[3]" /> : '·'}
                      </div>
                      <div>
                        <div className="font-sans font-medium text-slate-200">{evDoc.label}</div>
                        {isReady ? (
                          <span className="text-[11px] text-slate-400">{existing.name} · {existing.fileSize}</span>
                        ) : (
                          <span className="text-[11px] text-rose-400 font-sans">Missing verification file</span>
                        )}
                      </div>
                    </div>

                    <div>
                      {isReady ? (
                        <span className="text-[11px] font-semibold text-emerald-400 font-sans flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Available
                        </span>
                      ) : (
                        <button
                          onClick={() => handleUploadDemoEvidence(evDoc.type)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500/20 hover:text-amber-300 text-slate-300 text-[11px] font-sans flex items-center gap-1 border border-slate-700 transition-colors"
                        >
                          <Upload className="w-3 h-3" />
                          Attach File
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Visual Claim Lifecycle Timeline */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#111927] border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Claim Audit Timeline
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
              {timeline.map((step, idx) => (
                <div key={idx} className="relative">
                  <div
                    className={`absolute -left-6 top-0 w-4 h-4 rounded-full border-2 ${
                      step.completed
                        ? 'border-amber-400 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                        : 'border-slate-700 bg-slate-900'
                    }`}
                  />
                  <div>
                    <span className="text-xs font-bold text-white font-sans block">
                      {step.stage}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">{step.details}</span>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                      <span>{step.user}</span>
                      <span>·</span>
                      <span>
                        {step.timestamp.includes('T') ? new Date(step.timestamp).toLocaleTimeString() : step.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
