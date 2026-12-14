import {
  ReturnRecord,
  Vendor,
  Alert,
  ActivityLog,
  DashboardSummary,
  SystemSettings,
  User,
} from '../types';

const BASE_URL = '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ success: boolean; token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => request<{ user: User }>('/auth/me'),

  // Dashboard
  getDashboardSummary: () => request<DashboardSummary>('/dashboard/summary'),

  // Claims
  getClaims: (params?: {
    search?: string;
    status?: string;
    priority?: string;
    vendor?: string;
    category?: string;
    sort?: string;
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
    queueOnly?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          query.set(k, String(v));
        }
      });
    }
    return request<{
      data: ReturnRecord[];
      pagination: { total: number; page: number; limit: number; totalPages: number };
    }>(`/claims?${query.toString()}`);
  },

  getUrgentQueue: () => request<ReturnRecord[]>('/claims/urgent-queue'),

  getClaim: (id: string) => request<ReturnRecord>(`/claims/${id}`),

  raiseClaim: (id: string, user?: string) =>
    request<{ success: boolean; message: string; claim: ReturnRecord }>(`/claims/${id}/raise`, {
      method: 'POST',
      body: JSON.stringify({ user }),
    }),

  escalateClaim: (id: string, reason?: string, user?: string) =>
    request<{ success: boolean; message: string; claim: ReturnRecord }>(`/claims/${id}/escalate`, {
      method: 'POST',
      body: JSON.stringify({ reason, user }),
    }),

  resolveClaim: (
    id: string,
    params: { approvedAmount: number; resolutionType: string; notes?: string; user?: string }
  ) =>
    request<{ success: boolean; message: string; claim: ReturnRecord }>(`/claims/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  uploadEvidence: (id: string, data: { type: string; name: string; fileSize?: string; user?: string }) =>
    request<{ success: boolean; message: string; claim: ReturnRecord }>(`/claims/${id}/evidence`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getClaimPackage: (id: string) => request<any>(`/claims/${id}/package`),

  getClaimTimeline: (id: string) => request<{ claim_id: string; stages: any[] }>(`/claims/${id}/timeline`),

  // Alerts
  getAlerts: () => request<Alert[]>('/alerts'),
  dismissAlert: (id: string) => request<{ success: boolean; alert: Alert }>(`/alerts/${id}/dismiss`, { method: 'POST' }),
  snoozeAlert: (id: string) => request<{ success: boolean; message: string; alert: Alert }>(`/alerts/${id}/snooze`, { method: 'POST' }),

  // Activity
  getActivityLog: () => request<ActivityLog[]>('/activity'),

  // Vendors
  getVendors: () => request<Vendor[]>('/vendors'),
  getVendorDetail: (id: string) => request<{ vendor: Vendor; claims: ReturnRecord[] }>(`/vendors/${id}`),

  // Returns
  getReturns: (params?: { search?: string; faultType?: string; eligibility?: string; hub?: string }) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
      });
    }
    return request<ReturnRecord[]>(`/returns?${query.toString()}`);
  },

  importReturns: (rows: any[]) =>
    request<{ success: boolean; importedCount: number; errorCount: number; errors: any[] }>('/returns/import', {
      method: 'POST',
      body: JSON.stringify({ rows }),
    }),

  // Analytics
  getRecoveryAnalytics: () => request<{ weeklyData: any[]; statusDistribution: any[] }>('/analytics/recovery'),
  getVendorAnalytics: () => request<any[]>('/analytics/vendors'),
  getCategoryAnalytics: () => request<any[]>('/analytics/categories'),
  getLossReasons: () => request<any[]>('/analytics/loss-reasons'),
  getWeeklyReport: () => request<any>('/analytics/weekly-report'),

  // Ask ClaimRadar AI
  askRadar: (query: string) => request<any>('/ask-radar', { method: 'POST', body: JSON.stringify({ query }) }),

  // Demo Controls
  getDemoState: () => request<{ clockTime: string; speedMultiplier: number; activeAlertsCount: number }>('/demo/state'),
  setDemoSpeed: (multiplier: number) => request<{ success: boolean; speedMultiplier: number }>('/demo/set-speed', {
    method: 'POST',
    body: JSON.stringify({ multiplier }),
  }),
  advanceDemoHours: (hours: number) => request<{ success: boolean; newClock: string; summary: DashboardSummary }>('/demo/advance-hours', {
    method: 'POST',
    body: JSON.stringify({ hours }),
  }),
  resetDemo: () => request<{ success: boolean; message: string }>('/demo/reset', { method: 'POST' }),

  // Settings
  getSettings: () => request<SystemSettings>('/settings'),
  updateSettings: (settings: Partial<SystemSettings>) =>
    request<{ success: boolean; settings: SystemSettings }>('/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    }),

  // User AI Gateway & Model BYOK
  getUserAIConfig: (userId?: string) =>
    request<any>(`/user/ai-config?userId=${encodeURIComponent(userId || 'usr-1')}`),
  updateUserAIConfig: (config: any) =>
    request<{ success: boolean; config: any }>('/user/ai-config', {
      method: 'POST',
      body: JSON.stringify(config),
    }),
  testAIConnection: (config: any) =>
    request<{ success: boolean; status: 'connected' | 'error'; message: string; latencyMs: number }>(
      '/user/ai-config/test',
      {
        method: 'POST',
        body: JSON.stringify(config),
      }
    ),
};
