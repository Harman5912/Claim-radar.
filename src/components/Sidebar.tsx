import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Flame,
  Bell,
  BarChart3,
  Building2,
  Package,
  FolderLock,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  onOpenImport: () => void;
}

export const Sidebar: React.FC<Props> = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  onOpenImport,
}) => {
  const { user } = useAuth();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'claims', label: 'Claims', icon: FileText },
    { id: 'priority-queue', label: 'Priority Queue', icon: Flame, badge: 'HOT' },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'vendors', label: 'Vendors', icon: Building2 },
    { id: 'returns', label: 'Returns', icon: Package },
    { id: 'evidence', label: 'Evidence', icon: FolderLock },
    { id: 'activity', label: 'Activity Log', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`h-[calc(100vh-4rem)] bg-[#0B101B] border-r border-slate-800 flex flex-col justify-between transition-all duration-300 select-none z-10 shrink-0 ${
        collapsed ? 'w-18' : 'w-64'
      }`}
    >
      {/* Top Section */}
      <div className="p-3">
        {/* Quick CSV Import Action Button */}
        <button
          onClick={onOpenImport}
          className={`w-full mb-3 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold transition-all ${
            collapsed ? 'px-0' : ''
          }`}
          title="Import Returns CSV"
        >
          <Upload className="w-4 h-4 text-amber-400 shrink-0" />
          {!collapsed && <span>Import Returns</span>}
        </button>

        {/* Navigation list */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group relative ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-300 font-semibold border-l-2 border-amber-400 pl-2.5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                } ${collapsed ? 'justify-center px-0' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}

                {!collapsed && item.badge && (
                  <span className="ml-auto text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="p-3 border-t border-slate-800/80">
        {/* User Card */}
        <div
          className={`flex items-center gap-3 p-2 rounded-lg bg-slate-900/60 border border-slate-800 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center shadow-md">
              HS
            </div>
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#0B101B]" />
          </div>

          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-slate-200 truncate">
                {user?.name || 'Harman'}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="text-amber-400 font-medium">Admin</span>
                <span>·</span>
                <span className="text-emerald-400 font-medium">Online</span>
              </div>
            </div>
          )}
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="mt-2 w-full flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-900/60 transition-colors text-xs"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
