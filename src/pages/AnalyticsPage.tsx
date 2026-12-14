import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { MetricCard } from '../components/MetricCard';
import { useDemo } from '../context/DemoContext';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  AlertOctagon,
  Clock,
  Download,
  FileText,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface Props {
  onNavigateTab: (tab: string) => void;
}

export const AnalyticsPage: React.FC<Props> = ({ onNavigateTab }) => {
  const { summary, addToast } = useDemo();
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [lossReasons, setLossReasons] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [recovery, vData, loss, cats] = await Promise.all([
        api.getRecoveryAnalytics(),
        api.getVendorAnalytics(),
        api.getLossReasons(),
        api.getCategoryAnalytics(),
      ]);
      setWeeklyData(recovery.weeklyData);
      setVendors(vData);
      setLossReasons(loss);
      setCategories(cats);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportReport = () => {
    onNavigateTab('weekly-report');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-400" />
            Recovery & Leakage Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Holistic capital recovery telemetry, vendor SLA compliance ranking, and leakage loss analysis.
          </p>
        </div>

        <button
          onClick={handleExportReport}
          className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-110 shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
        >
          <FileText className="w-4 h-4" />
          Generate Executive Weekly Report
        </button>
      </div>

      {/* 7 Core Analytics KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <MetricCard
          label="Total Claims"
          value={summary ? summary.totalReturnsCount : 55}
          subtext="Processed in cycle"
          icon={FileText}
          variant="slate"
        />
        <MetricCard
          label="Claimable Value"
          value={summary ? `₹${(summary.totalRecoverable / 100000).toFixed(2)}L` : '₹12.8L'}
          subtext="Gross entitlement"
          icon={DollarSign}
          variant="gold"
        />
        <MetricCard
          label="Recovered Capital"
          value={summary ? `₹${(summary.claimsResolvedCount * 18500 / 100000).toFixed(2)}L` : '₹7.8L'}
          subtext="Deposited to bank"
          icon={TrendingUp}
          variant="emerald"
        />
        <MetricCard
          label="Lost Lapsed Value"
          value={summary ? `₹${(summary.alreadyLapsedValue / 100000).toFixed(2)}L` : '₹1.1L'}
          subtext="Expired without claim"
          icon={AlertOctagon}
          variant="rose"
        />
        <MetricCard
          label="Recovery Rate"
          value={summary ? `${summary.recoveryRate}%` : '78.4%'}
          subtext="Target: > 85%"
          icon={TrendingUp}
          variant="emerald"
        />
        <MetricCard
          label="Avg Resolution"
          value="2.4 Days"
          subtext="Vendor credit turnaround"
          icon={Clock}
          variant="blue"
        />
        <MetricCard
          label="Avg Filing SLA"
          value="18.4 Hours"
          subtext="From return intake"
          icon={Clock}
          variant="amber"
        />
      </div>

      {/* Row 1: Weekly Trend + Loss by Reason */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Trend (8 cols) */}
        <div className="lg:col-span-8 p-5 rounded-xl bg-[#111927] border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Weekly Recovery Trend
              </h3>
              <p className="text-xs text-slate-400">Capital monitored vs realized vs lost across days</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickFormatter={(val) => `₹${val / 1000}k`} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="potential" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.2} strokeWidth={2} />
                <Area type="monotone" dataKey="recovered" stroke="#10B981" fill="#10B981" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loss by Reason Breakdown (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-[#111927] border border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
            Loss Attribution by Reason
          </h3>
          <p className="text-xs text-slate-400 mb-4">Why recoverable money is forfeited</p>

          <div className="space-y-3 font-mono text-xs">
            {lossReasons.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-sans text-slate-200">{item.reason}</span>
                  <span className="font-bold text-rose-400">₹{item.amount.toLocaleString()}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block text-right font-mono">
                  {item.percentage}% of total lost capital
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Vendor Performance Ranking Table */}
      <div className="rounded-xl border border-slate-800 bg-[#111927] overflow-hidden">
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Vendor SLA & Recovery Performance Ranking
            </h3>
            <p className="text-xs text-slate-400">Comparative scorecard of partner dispute compliance</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3 pl-4">Vendor Partner</th>
                <th className="p-3 text-right">Claim Value</th>
                <th className="p-3 text-right">Recovered</th>
                <th className="p-3 text-right">Lapsed Loss</th>
                <th className="p-3 text-right">Recovery %</th>
                <th className="p-3 text-right">Avg Turnaround</th>
                <th className="p-3 text-center">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/40 text-slate-300">
              {vendors.map((v, i) => (
                <tr key={i} className="hover:bg-slate-900/60">
                  <td className="p-3 pl-4 font-sans font-semibold text-white">
                    {v.name}
                    <span className="text-slate-500 font-mono text-[11px] ml-2">({v.code})</span>
                  </td>
                  <td className="p-3 text-right text-amber-400 font-bold">
                    ₹{v.claimValue.toLocaleString()}
                  </td>
                  <td className="p-3 text-right text-emerald-400 font-bold">
                    ₹{v.recoveredValue.toLocaleString()}
                  </td>
                  <td className="p-3 text-right text-rose-400 font-bold">
                    ₹{v.lostValue.toLocaleString()}
                  </td>
                  <td className="p-3 text-right font-bold">
                    <span className={v.recoveryRate >= 85 ? 'text-emerald-400' : 'text-amber-400'}>
                      {v.recoveryRate}%
                    </span>
                  </td>
                  <td className="p-3 text-right">{v.turnaroundHours}h</td>
                  <td className="p-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                        v.riskLevel === 'HIGH'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : v.riskLevel === 'MEDIUM'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {v.riskLevel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
