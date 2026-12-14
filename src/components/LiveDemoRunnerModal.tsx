import React from 'react';
import { useDemo } from '../context/DemoContext';
import { api } from '../services/api';
import {
  Play,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  X,
  ShieldCheck,
  Flame,
  FileText,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

interface Props {
  onOpenClaim: (id: string) => void;
  onOpenPackage: (id: string) => void;
  onRaiseClaim: (id: string) => void;
  onResolveClaim: (id: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const LiveDemoRunnerModal: React.FC<Props> = ({
  onOpenClaim,
  onOpenPackage,
  onRaiseClaim,
  onResolveClaim,
  onNavigateTab,
}) => {
  const {
    isLiveDemoRunning,
    stopLiveDemo,
    liveDemoStep,
    setLiveDemoStep,
    refreshSummary,
    addToast,
    summary,
  } = useDemo();

  if (!isLiveDemoRunning) return null;

  const steps = [
    {
      step: 1,
      title: '50 Returns Ingested Across 5 Hubs',
      subtitle: 'Inbound Warehouse Stream',
      description: 'The system continuously monitors inbound warehouse returns from Bangalore, Delhi, Mumbai, Hyderabad, and Chennai gateways.',
      actionLabel: 'Detect Eligibility',
      badge: 'MONITORING',
      onRun: () => {
        onNavigateTab('returns');
      },
    },
    {
      step: 2,
      title: '17 Potentially Claim-Eligible Returns Verified',
      subtitle: 'Automated Fault Segregation',
      description: 'Deterministic rule engine validates return reasons and categorizes VENDOR_FAULT vs customer remorse vs courier transit damage.',
      actionLabel: 'Evaluate Financial Risk',
      badge: 'VERIFIED',
      onRun: () => {
        onNavigateTab('claims');
      },
    },
    {
      step: 3,
      title: '₹3.4L Recoverable Capital Identified At Risk',
      subtitle: 'Financial Impact Engine',
      description: 'Calculates active recoverable capital inside the contractual SLA window (under 72 hours before irreversible expiration).',
      actionLabel: 'Inspect Expiry Window',
      badge: 'AT RISK',
      onRun: () => {
        onNavigateTab('overview');
      },
    },
    {
      step: 4,
      title: 'Action Queue: Expiring Claims Highlighted',
      subtitle: 'Prioritization Engine Alert',
      description: 'Identifies urgent claims expiring today and automatically prioritizes them by Value Impact, Deadline Urgency, and Evidence Readiness.',
      actionLabel: 'Open Hero Claim (CLM-1042)',
      badge: 'URGENT',
      onRun: () => {
        onOpenClaim('CLM-1042');
      },
    },
    {
      step: 5,
      title: 'Inspect Critical Claim CLM-1042',
      subtitle: 'Claim Workspace Analysis',
      description: '55" Ultra HD OLED panel returned with Manufacturing Defect. Value: ₹18,500. Vendor: ABC Electronics.',
      actionLabel: 'Verify Deadline & Score',
      badge: 'CRITICAL',
      onRun: () => {
        onOpenClaim('CLM-1042');
      },
    },
    {
      step: 6,
      title: 'Explainable Score: 91/100 · 02h 14m Remaining',
      subtitle: 'Real-time Deadline Countdown',
      description: 'Transparent score breakdown: Value Impact 32/35 + Urgency 34/35 + Evidence Ready 15/15 + Vendor Risk 10/15 = 91 (CRITICAL).',
      actionLabel: 'Generate Claim Package',
      badge: 'SCORE: 91',
      onRun: () => {
        onOpenPackage('CLM-1042');
      },
    },
    {
      step: 7,
      title: 'Generate Official Claim Package & Evidence Dossier',
      subtitle: 'One-Click Legal Compliance',
      description: 'Assembles commercial invoice, hub GRN receipt, defect photograph, courier POD, and formal defect compensation notice.',
      actionLabel: 'Raise Claim to Vendor',
      badge: 'READY',
      onRun: async () => {
        try {
          await api.raiseClaim('CLM-1042', 'Harman Sadhwani');
          await refreshSummary();
          addToast({
            type: 'success',
            title: 'Claim CLM-1042 Raised',
            description: 'Transmitted to ABC Electronics Claims Desk.',
          });
        } catch (e) {
          console.error(e);
        }
      },
    },
    {
      step: 8,
      title: 'Claim Successfully Dispatched',
      subtitle: 'Audit Log & SLA Clock Active',
      description: 'Claim status transitions from READY_TO_CLAIM to RAISED. Audit log logs timestamp and user. Removed from unraised queue.',
      actionLabel: 'Simulate Vendor Credit',
      badge: 'RAISED',
      onRun: () => {
        onOpenClaim('CLM-1042');
      },
    },
    {
      step: 9,
      title: 'Vendor Resolution: ₹18,500 Full Recovery',
      subtitle: 'Credit Note Settlement',
      description: 'Vendor acknowledges manufacturing flaw and issues formal credit settlement.',
      actionLabel: 'Confirm Settlement in System',
      badge: 'CREDIT NOTE',
      onRun: async () => {
        try {
          await api.resolveClaim('CLM-1042', {
            approvedAmount: 18500,
            resolutionType: 'Full Recovery',
            notes: 'Vendor defect admitted; full credit note issued.',
            user: 'Harman Sadhwani',
          });
          await refreshSummary();
          addToast({
            type: 'success',
            title: '₹18,500 Recovery Secured!',
            description: 'Claim CLM-1042 resolved. Financial recovery metrics updated.',
            amount: 18500,
          });
        } catch (e) {
          console.error(e);
        }
      },
    },
    {
      step: 10,
      title: 'Instant Financial Control Tower Recalculation',
      subtitle: 'Before & After Transformation',
      description: 'Watch the metrics shift immediately: At-Risk value drops by ₹18,500, Recovered capital increases, and platform recovery rate climbs.',
      actionLabel: 'View Updated Analytics',
      badge: 'TRANSFORMATION',
      onRun: () => {
        onNavigateTab('overview');
      },
    },
    {
      step: 11,
      title: 'Demo Complete: Zero Value Expired',
      subtitle: 'Never Let Recoverable Money Expire.',
      description: 'ClaimRadar AI turned an imminent financial write-off into a verified ₹18,500 bank recovery before the portal deadline closed.',
      actionLabel: 'Finish Walkthrough',
      badge: 'SUCCESS',
      onRun: () => {
        onNavigateTab('analytics');
      },
    },
  ];

  const current = steps[liveDemoStep - 1] || steps[0];

  const handleNext = () => {
    if (current.onRun) current.onRun();
    if (liveDemoStep < steps.length) {
      setLiveDemoStep(liveDemoStep + 1);
    } else {
      stopLiveDemo();
    }
  };

  const handlePrev = () => {
    if (liveDemoStep > 1) {
      setLiveDemoStep(liveDemoStep - 1);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-md rounded-2xl bg-[#0B101B] border-2 border-amber-500/80 shadow-[0_0_40px_rgba(245,158,11,0.25)] p-5 animate-slideUp">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
            Live Presentation Walkthrough · Step {liveDemoStep}/{steps.length}
          </span>
        </div>
        <button onClick={stopLiveDemo} className="text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Step Info */}
      <div className="my-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
            {current.subtitle}
          </span>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
            {current.badge}
          </span>
        </div>
        <h4 className="text-base font-bold text-white leading-snug">{current.title}</h4>
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">{current.description}</p>
      </div>

      {/* Live Financial Snapshot preview inside runner */}
      {summary && (
        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 grid grid-cols-3 gap-2 font-mono text-center text-xs mb-4">
          <div>
            <span className="text-[10px] text-slate-400 block">At Risk</span>
            <span className="text-amber-400 font-bold">₹{(summary.atRiskValue / 100000).toFixed(2)}L</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Expiring</span>
            <span className="text-rose-400 font-bold">{summary.expiringTodayCount}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Recovery Rate</span>
            <span className="text-emerald-400 font-bold">{summary.recoveryRate}%</span>
          </div>
        </div>
      )}

      {/* Footer controls */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handlePrev}
          disabled={liveDemoStep === 1}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white disabled:opacity-30 flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        <button
          onClick={handleNext}
          className="px-4 py-2 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:brightness-110 shadow-lg shadow-amber-500/30 flex items-center gap-1.5 transition-all"
        >
          <span>{current.actionLabel}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
