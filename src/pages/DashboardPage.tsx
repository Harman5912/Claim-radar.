import React, { useState, useEffect } from 'react';
import { useDemo } from '../context/DemoContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { MetricCard } from '../components/MetricCard';
import { UrgentActionQueue } from '../components/UrgentActionQueue';
import { ReturnRecord } from '../types';
import {
  DollarSign,
  AlertTriangle,
  Clock,
  AlertOctagon,
  TrendingUp,
  FileCheck2,
  CheckCircle2,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

interface Props {
  onOpenClaim: (id: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const DashboardPage: React.FC<Props> = ({ onOpenClaim, onNavigateTab }) => {
  const { summary, refreshSummary, currentTime } = useDemo();
  const { user } = useAuth();

  const [urgentClaims, setUrgentClaims] = useState<ReturnRecord[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [statusDistribution, setStatusDistribution] = useState<any[]>([]);
  const [vendorLeakage, setVendorLeakage] = useState<any[]>([]);
  const [categoryExposure, setCategoryExposure] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [urgent, recovery, vendors, categories] = await Promise.all([
        api.getUrgentQueue(),
        api.getRecoveryAnalytics(),
        api.getVendorAnalytics(),
        api.getCategoryAnalytics(),
      ]);
      setUrgentClaims(urgent);
      setWeeklyData(recovery.weeklyData);
      setStatusDistribution(recovery.statusDistribution);
      setVendorLeakage(vendors);
      setCategoryExposure(categories);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Format currency helpers
  const formatLakhs = (val: number) => {
    return `₹${(val / 100000).toFixed(2)}L`;
  };

  const formatNumber = (val: number) => `₹${val.toLocaleString()}`;

  // Time-aware greeting
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Harman'}
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Here's your real-time recovery position across all vendor return hubs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Clock: {currentTime.toLocaleTimeString()}</span>
          </div>

          <button
            onClick={() => {
              refreshSummary();
              fetchData();
            }}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Refresh Radar Analytics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <MetricCard
          label="Total Recoverable"
          value={summary ? formatLakhs(summary.totalRecoverable) : '₹12.80L'}
          subtext="Active eligible returns"
          icon={DollarSign}
          variant="gold"
          formula="Sum of claimable amounts for all verified vendor-fault returns"
          onClick={() => onNavigateTab('claims')}
        />
        <MetricCard
          label="At Risk"
          value={summary ? formatLakhs(summary.atRiskValue) : '₹3.40L'}
          subtext="Under 72-hour window"
          icon={Clock}
          variant="amber"
          formula="Sum of eligible claims with remaining submission window <= 72 hours"
          onClick={() => onNavigateTab('priority-queue')}
        />
        <MetricCard
          label="Expiring Today"
          value={summary ? summary.expiringTodayCount : 47}
          subtext="Under 24-hour SLA"
          icon={AlertTriangle}
          variant="rose"
          formula="Claims expiring within next 24 hours requiring immediate filing"
          onClick={() => onNavigateTab('priority-queue')}
        />
        <MetricCard
          label="Already Lapsed"
          value={summary ? formatLakhs(summary.alreadyLapsedValue) : '₹1.10L'}
          subtext="Unfiled expired claims"
          icon={AlertOctagon}
          variant="slate"
          formula="Sum of claimable amounts where filing deadline elapsed without submission"
          onClick={() => onNavigateTab('claims')}
        />
        <MetricCard
          label="Recovery Rate"
          value={summary ? `${summary.recoveryRate}%` : '78.4%'}
          subtext="Settlement conversion"
          icon={TrendingUp}
          variant="emerald"
          formula="(Recovered Value / (Recovered Value + Lapsed Value)) * 100"
          onClick={() => onNavigateTab('analytics')}
        />
        <MetricCard
          label="Claims Raised"
          value={summary ? summary.claimsRaisedCount : 326}
          subtext="In vendor SLA queue"
          icon={FileCheck2}
          variant="blue"
          formula="Total claims submitted through portal awaiting vendor credit note"
          onClick={() => onNavigateTab('claims')}
        />
        <MetricCard
          label="Claims Resolved"
          value={summary ? summary.claimsResolvedCount : 284}
          subtext="Reimbursement secured"
          icon={CheckCircle2}
          variant="emerald"
          formula="Total claims successfully settled with credit notes received"
          onClick={() => onNavigateTab('claims')}
        />
      </div>

      {/* Main Grid: Charts + Urgent Action Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 4 Core Charts (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chart 1: Weekly Recovery Exposure */}
          <div className="p-5 rounded-xl bg-[#111927] border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Weekly Recovery Exposure
                </h3>
                <p className="text-xs text-slate-400">Potential capital vs recovered vs lost</p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Potential
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Recovered
                </span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Lost
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPotential" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRecovered" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorLost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickFormatter={(val) => `₹${val / 1000}k`}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, '']}
                  />
                  <Area type="monotone" dataKey="potential" stroke="#F59E0B" fillOpacity={1} fill="url(#colorPotential)" strokeWidth={2} />
                  <Area type="monotone" dataKey="recovered" stroke="#10B981" fillOpacity={1} fill="url(#colorRecovered)" strokeWidth={2} />
                  <Area type="monotone" dataKey="lost" stroke="#EF4444" fillOpacity={1} fill="url(#colorLost)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts Row: Donut + Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chart 2: Claim Status Distribution */}
            <div className="p-5 rounded-xl bg-[#111927] border border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                Claim Status Distribution
              </h3>
              <p className="text-xs text-slate-400 mb-4">SLA lifecycle breakdown</p>

              <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                      formatter={(val: any) => [`${val} Claims`, 'Volume']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2 text-xs font-mono">
                {statusDistribution.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate">{item.name}:</span>
                    <span className="font-bold text-white ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 3: Vendor Leakage */}
            <div className="p-5 rounded-xl bg-[#111927] border border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                Vendor Recovery Leakage
              </h3>
              <p className="text-xs text-slate-400 mb-4">Claimable value vs lapsed write-offs</p>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vendorLeakage.slice(0, 5)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="code" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis
                      stroke="#64748B"
                      fontSize={11}
                      tickFormatter={(val) => `₹${val / 1000}k`}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                      formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, '']}
                    />
                    <Bar dataKey="claimValue" name="Claim Value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="lostValue" name="Lapsed Loss" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Chart 4: Category Exposure */}
          <div className="p-5 rounded-xl bg-[#111927] border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Category Financial Exposure
                </h3>
                <p className="text-xs text-slate-400">Total claimable volume per category</p>
              </div>
              <button
                onClick={() => onNavigateTab('analytics')}
                className="text-xs text-amber-400 hover:underline font-medium flex items-center gap-1"
              >
                View Category Analytics <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
              {categoryExposure.map((cat, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800/80">
                  <span className="text-slate-400 block truncate">{cat.category}</span>
                  <span className="text-sm font-bold text-amber-300 block mt-1">
                    ₹{(cat.claimValue / 1000).toFixed(0)}k
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5 font-sans">
                    {cat.count} returns
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Urgent Action Required Panel (4 cols) */}
        <div className="lg:col-span-4 sticky top-6">
          <UrgentActionQueue claims={urgentClaims} onOpenClaim={onOpenClaim} />
        </div>
      </div>
    </div>
  );
};
