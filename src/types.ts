export type FaultType = 'VENDOR_FAULT' | 'CUSTOMER_FAULT' | 'COURIER_FAULT' | 'UNKNOWN';

export type ClaimStatus =
  | 'ELIGIBLE'
  | 'PENDING_REVIEW'
  | 'READY_TO_CLAIM'
  | 'RAISED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'PARTIALLY_APPROVED'
  | 'REJECTED'
  | 'LAPSED'
  | 'RESOLVED'
  | 'ESCALATED';

export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type EvidenceType =
  | 'return_photo'
  | 'invoice'
  | 'grn'
  | 'courier_proof'
  | 'vendor_communication';

export type EvidenceItemStatus = 'READY' | 'MISSING' | 'INVALID';

export interface EvidenceItem {
  id: string;
  type: EvidenceType;
  name: string;
  status: EvidenceItemStatus;
  url?: string;
  uploadedAt?: string;
  fileSize?: string;
}

export interface PriorityScoreBreakdown {
  total: number;
  valueScore: number; // max 35
  deadlineUrgency: number; // max 35
  evidenceReadiness: number; // max 15
  vendorRisk: number; // max 15
}

export interface ReturnRecord {
  id: string;
  order_id: string;
  return_id: string;
  sku: string;
  product_name: string;
  category: string;
  vendor_id: string;
  vendor_name: string;
  customer_id: string;
  return_reason: string;
  fault_type: FaultType;
  return_value: number;
  claimable_amount: number;
  return_date: string;
  grn_date: string;
  claim_deadline: string;
  claim_status: ClaimStatus;
  claim_eligibility: boolean;
  evidence_status: 'COMPLETE' | 'PARTIAL' | 'MISSING';
  evidence_count: number;
  evidence_items: EvidenceItem[];
  hub: string;
  priority_score: number;
  priority_level: PriorityLevel;
  priority_breakdown: PriorityScoreBreakdown;
  claim_raised_at?: string | null;
  claim_resolved_at?: string | null;
  recovered_amount: number;
  lost_amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Vendor {
  id: string;
  name: string;
  code: string;
  category: string;
  contactEmail: string;
  turnaroundHours: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  recoveryRate: number;
  totalReturns: number;
  eligibleClaims: number;
  claimValue: number;
  recoveredValue: number;
  lostValue: number;
}

export interface Alert {
  id: string;
  claim_id?: string;
  type: 'DEADLINE' | 'EVIDENCE' | 'HIGH_VALUE' | 'LAPSED';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  amount?: number;
  hours_left?: number;
  timestamp: string;
  dismissed: boolean;
  snoozedUntil?: string | null;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  claim_id?: string;
  badge?: string;
}

export interface DashboardSummary {
  totalRecoverable: number;
  atRiskValue: number;
  expiringTodayCount: number;
  alreadyLapsedValue: number;
  recoveryRate: number;
  claimsRaisedCount: number;
  claimsResolvedCount: number;
  activeClaimsCount: number;
  totalReturnsCount: number;
  avgResolutionDays: number;
  clockTime: string;
  speedMultiplier: number;
}

export interface SystemSettings {
  atRiskHoursWindow: number;
  criticalHoursWindow: number;
  currency: string;
  autoEscalateHours: number;
  notificationPreferences: {
    deadlineUrgent: boolean;
    evidenceMissing: boolean;
    highValue: boolean;
    dailyDigest: boolean;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  title: string;
  avatar: string;
}
