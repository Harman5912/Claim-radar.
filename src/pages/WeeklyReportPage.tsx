import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Printer, Download, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useDemo } from '../context/DemoContext';

export const WeeklyReportPage: React.FC = () => {
  const { addToast } = useDemo();
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    api.getWeeklyReport().then((data) => setReport(data)).catch((e) => console.error(e));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!report) return;
    const content = JSON.stringify(report, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CLAIMRADAR_WEEKLY_REPORT_${report.reportId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Downloaded Executive Recovery Report' });
  };

  if (!report) {
    return <div className="py-24 text-center text-slate-400">Loading Executive Report...</div>;
  }

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            Executive Weekly Recovery Report
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Report ID: <span className="font-mono text-amber-400">{report.reportId}</span> · {report.weekPeriod}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownload}
            className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-110 shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Report Paper Layout */}
      <div className="p-8 rounded-2xl bg-[#111927] border border-amber-500/30 shadow-2xl space-y-6 font-mono text-xs">
        {/* Top Report Header */}
        <div className="flex items-start justify-between pb-6 border-b border-slate-800">
          <div>
            <div className="text-lg font-bold text-white font-sans tracking-tight">
              CLAIMRADAR AI · EXECUTIVE CONTROL TOWER
            </div>
            <div className="text-xs text-amber-400 font-semibold mt-0.5">
              Vendor Return Claim Recovery Performance Audit
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Authorized signatory: Harman Sadhwani (Head of Recovery Operations)
            </div>
          </div>
          <div className="text-right">
            <span className="text-slate-500 text-[10px] block">AUDIT CYCLE</span>
            <span className="text-white font-bold">{new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* Executive Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400 text-[10px] uppercase block font-sans">Claims Submitted</span>
            <span className="text-xl font-bold text-white mt-1 block">{report.claimsRaised}</span>
            <span className="text-[10px] text-slate-500 font-sans">Formal SLA filings</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400 text-[10px] uppercase block font-sans">Claims Resolved</span>
            <span className="text-xl font-bold text-emerald-400 mt-1 block">{report.claimsRecovered}</span>
            <span className="text-[10px] text-slate-500 font-sans">Settlement realized</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400 text-[10px] uppercase block font-sans">Expired / Lapsed</span>
            <span className="text-xl font-bold text-rose-400 mt-1 block">{report.claimsLapsed}</span>
            <span className="text-[10px] text-slate-500 font-sans">Missed deadline write-off</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400 text-[10px] uppercase block font-sans">Recovery Conversion</span>
            <span className="text-xl font-bold text-amber-400 mt-1 block">{report.recoveryRate}%</span>
            <span className="text-[10px] text-slate-500 font-sans">Platform conversion</span>
          </div>
        </div>

        {/* Financial Flow Section */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-sans">
            Financial Capital Ledger
          </h3>
          <div className="flex justify-between py-1 border-b border-slate-800 text-xs">
            <span className="text-slate-400">Total Eligible Claimable Capital:</span>
            <span className="text-white font-bold">₹{report.recoverableValue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-800 text-xs">
            <span className="text-slate-400">Net Recovered Credit Reimbursements:</span>
            <span className="text-emerald-400 font-bold">₹{report.recoveredValue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-800 text-xs">
            <span className="text-slate-400">Unrecovered Lapsed Capital (Deadline Expired):</span>
            <span className="text-rose-400 font-bold">₹{report.lostValue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-1 text-xs">
            <span className="text-slate-400">Average Claim Intake-to-Filing Time:</span>
            <span className="text-amber-400 font-bold">{report.avgSubmissionTimeHours} Hours</span>
          </div>
        </div>

        {/* Operational Sign-off */}
        <div className="pt-6 border-t border-slate-800 flex items-center justify-between text-slate-500 text-[11px] font-sans">
          <div>
            Certified by ClaimRadar Automated Financial Operations Control Tower.
          </div>
          <div className="font-mono text-slate-400">
            Digital Signature: SHA-256_VERIFIED_AUTH
          </div>
        </div>
      </div>
    </div>
  );
};
