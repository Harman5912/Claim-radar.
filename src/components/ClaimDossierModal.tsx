import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { Printer, Download, CheckCircle2, Copy, Check, X, FileText, ShieldAlert } from 'lucide-react';

interface Props {
  claimId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ClaimDossierModal: React.FC<Props> = ({ claimId, isOpen, onClose }) => {
  const { addToast } = useDemo();
  const [dossier, setDossier] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && claimId) {
      setLoading(true);
      api
        .getClaimPackage(claimId)
        .then((data) => setDossier(data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, claimId]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!dossier) return;
    const text = `CLAIMRADAR AI — VENDOR CLAIM DOSSIER #${dossier.dossierId}\n` +
      `Claim ID: ${dossier.claim.id}\nOrder ID: ${dossier.claim.orderId}\n` +
      `Vendor: ${dossier.vendor.name}\n` +
      `Product: ${dossier.claim.productName} (${dossier.claim.sku})\n` +
      `Amount: ₹${dossier.claim.claimableAmount.toLocaleString()}\n\n` +
      `${dossier.recommendedFilingText}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    addToast({ type: 'success', title: 'Claim Dossier Copied to Clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!dossier) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(dossier, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `CLAIMRADAR_${dossier.claim.id}_PACKAGE.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast({ type: 'success', title: 'Claim Package JSON Downloaded' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-[#0F172A] border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-4 px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Official Vendor Claim Package
                <span className="text-xs font-mono font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  {claimId}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Statutory Dispute Package & Verification Dossier
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Copy Filing Text"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDownload}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Download Package JSON"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handlePrint}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Print Dossier"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-200">
          {loading || !dossier ? (
            <div className="py-16 text-center text-slate-400">Compiling Claim Dossier...</div>
          ) : (
            <>
              {/* Dossier Meta Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Dossier Tracking ID</span>
                  <span className="text-amber-400 font-bold">{dossier.dossierId}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Vendor Partner</span>
                  <span className="text-white font-semibold">{dossier.vendor.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Total Claim Value</span>
                  <span className="text-emerald-400 font-bold text-sm">₹{dossier.claim.claimableAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Deadline Countdown</span>
                  <span className="text-rose-400 font-bold">{dossier.claim.hoursRemainingFormatted}</span>
                </div>
              </div>

              {/* Priority Score Breakdown Section */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Transparent Priority Engine Assessment
                  </h4>
                  <span className="text-xs font-mono font-bold text-white px-2 py-0.5 rounded bg-slate-800">
                    Score: {dossier.claim.priorityScore}/100 ({dossier.claim.priorityLevel})
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80">
                    <span className="text-slate-500 text-[11px] block">Value Impact</span>
                    <span className="text-amber-300 font-bold text-sm">{dossier.claim.priorityBreakdown.valueScore}/35</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80">
                    <span className="text-slate-500 text-[11px] block">Deadline Urgency</span>
                    <span className="text-rose-400 font-bold text-sm">{dossier.claim.priorityBreakdown.deadlineUrgency}/35</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80">
                    <span className="text-slate-500 text-[11px] block">Evidence Ready</span>
                    <span className="text-emerald-400 font-bold text-sm">{dossier.claim.priorityBreakdown.evidenceReadiness}/15</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80">
                    <span className="text-slate-500 text-[11px] block">Vendor Risk</span>
                    <span className="text-orange-400 font-bold text-sm">{dossier.claim.priorityBreakdown.vendorRisk}/15</span>
                  </div>
                </div>
              </div>

              {/* Evidence Checklist */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
                  Verified Evidence Attachments
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {dossier.evidenceChecklist.map((item: any, i: number) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate text-slate-200">{item.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {item.fileSize}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Formal Statutory Claim Letter Text */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Official Claim Submission Text
                </h4>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {dossier.recommendedFilingText}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Digitally authenticated by Harman Sadhwani · ClaimRadar AI Control Tower</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Close Package
          </button>
        </div>
      </div>
    </div>
  );
};
