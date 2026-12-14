import {
  ReturnRecord,
  Vendor,
  Alert,
  ActivityLog,
  DashboardSummary,
  SystemSettings,
  EvidenceItem,
} from './types';
import { INITIAL_VENDORS, generateSeedData } from './data/seedData';
import { calculatePriorityScore } from './scoring';

class DatabaseStore {
  public baseTime: number;
  public clockTime: number;
  public speedMultiplier: number;
  public lastTickTime: number;

  public vendors: Vendor[] = [];
  public returns: ReturnRecord[] = [];
  public alerts: Alert[] = [];
  public activities: ActivityLog[] = [];
  public settings: SystemSettings = {
    atRiskHoursWindow: 72,
    criticalHoursWindow: 6,
    currency: '₹',
    autoEscalateHours: 12,
    notificationPreferences: {
      deadlineUrgent: true,
      evidenceMissing: true,
      highValue: true,
      dailyDigest: true,
    },
  };

  private timer: NodeJS.Timeout | null = null;

  constructor() {
    this.baseTime = Date.now();
    this.clockTime = this.baseTime;
    this.speedMultiplier = 1;
    this.lastTickTime = Date.now();
    this.resetToInitial();
    this.startClock();
  }

  public resetToInitial() {
    this.baseTime = Date.now();
    this.clockTime = this.baseTime;
    this.speedMultiplier = 1;
    this.lastTickTime = Date.now();
    this.vendors = JSON.parse(JSON.stringify(INITIAL_VENDORS));
    const seed = generateSeedData(this.clockTime);
    this.returns = seed.returns;
    this.alerts = seed.alerts;
    this.activities = seed.activities;
    this.recalculateAll();
  }

  private startClock() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      const now = Date.now();
      const elapsed = now - this.lastTickTime;
      this.lastTickTime = now;
      if (this.speedMultiplier > 1) {
        this.clockTime += elapsed * this.speedMultiplier;
        this.recalculateAll();
      } else {
        this.clockTime += elapsed;
      }
    }, 1000);
  }

  public setSpeed(multiplier: number) {
    this.speedMultiplier = Math.max(1, multiplier);
    this.lastTickTime = Date.now();
  }

  public advanceHours(hours: number) {
    this.clockTime += hours * 3600 * 1000;
    this.recalculateAll();
    this.logActivity('Harman Sadhwani', 'TIME_WARP_ADVANCED', `Advanced demo clock by ${hours} hours.`);
  }

  public getClockIso(): string {
    return new Date(this.clockTime).toISOString();
  }

  /**
   * Recalculates remaining hours, priority scores, and deadline statuses
   */
  public recalculateAll() {
    const currentClock = this.clockTime;

    this.returns.forEach((r) => {
      const deadlineMs = new Date(r.claim_deadline).getTime();
      const diffMs = deadlineMs - currentClock;
      const hoursRemaining = diffMs / (3600 * 1000);

      const isResolved = r.claim_status === 'RESOLVED' || r.claim_status === 'APPROVED';
      const isLapsed = !isResolved && hoursRemaining <= 0;

      if (isLapsed && r.claim_status !== 'LAPSED') {
        r.claim_status = 'LAPSED';
        r.lost_amount = r.claimable_amount;
        // Generate lapsed alert if not already generated
        if (!this.alerts.some((a) => a.claim_id === r.id && a.type === 'LAPSED')) {
          this.alerts.unshift({
            id: `ALT-LAPSE-${r.id}-${Date.now().toString(36)}`,
            claim_id: r.id,
            type: 'LAPSED',
            severity: 'CRITICAL',
            title: `Deadline Expired: ${r.id}`,
            description: `Claim ${r.id} for ${r.product_name} (${this.settings.currency}${r.claimable_amount.toLocaleString()}) expired unfiled.`,
            amount: r.claimable_amount,
            timestamp: this.getClockIso(),
            dismissed: false,
          });
        }
      }

      const vendor = this.vendors.find((v) => v.id === r.vendor_id);
      const vendorRisk = vendor ? vendor.riskLevel : 'MEDIUM';

      const readyEvidenceCount = r.evidence_items
        ? r.evidence_items.filter((e) => e.status === 'READY').length
        : r.evidence_count;

      const { score, level, breakdown } = calculatePriorityScore({
        claimableAmount: r.claimable_amount,
        hoursRemaining,
        evidenceItemsCount: readyEvidenceCount,
        vendorRisk,
        isLapsed,
        isResolved,
      });

      r.priority_score = score;
      r.priority_level = level;
      r.priority_breakdown = breakdown;
    });

    // Update vendors aggregate stats
    this.vendors.forEach((v) => {
      const vReturns = this.returns.filter((r) => r.vendor_id === v.id);
      v.totalReturns = vReturns.length;
      v.eligibleClaims = vReturns.filter((r) => r.claim_eligibility).length;
      v.claimValue = vReturns.reduce((sum, r) => sum + r.claimable_amount, 0);
      v.recoveredValue = vReturns.reduce((sum, r) => sum + r.recovered_amount, 0);
      v.lostValue = vReturns.reduce((sum, r) => sum + r.lost_amount, 0);
      const totalDecided = v.recoveredValue + v.lostValue;
      v.recoveryRate = totalDecided > 0 ? Number(((v.recoveredValue / totalDecided) * 100).toFixed(1)) : 80;
    });
  }

  public getDashboardSummary(): DashboardSummary {
    this.recalculateAll();

    const activeReturns = this.returns.filter(
      (r) => r.claim_eligibility && r.claim_status !== 'RESOLVED' && r.claim_status !== 'LAPSED'
    );

    const totalRecoverable = activeReturns.reduce((sum, r) => sum + r.claimable_amount, 0);

    // At risk: remaining <= 72h and not resolved or lapsed
    const atRiskValue = activeReturns
      .filter((r) => {
        const hours = (new Date(r.claim_deadline).getTime() - this.clockTime) / (3600 * 1000);
        return hours > 0 && hours <= this.settings.atRiskHoursWindow;
      })
      .reduce((sum, r) => sum + r.claimable_amount, 0);

    // Expiring today: remaining <= 24h
    const expiringTodayCount = activeReturns.filter((r) => {
      const hours = (new Date(r.claim_deadline).getTime() - this.clockTime) / (3600 * 1000);
      return hours > 0 && hours <= 24;
    }).length;

    // Already lapsed
    const alreadyLapsedValue = this.returns
      .filter((r) => r.claim_status === 'LAPSED')
      .reduce((sum, r) => sum + (r.lost_amount || r.claimable_amount), 0);

    // Recovered
    const totalRecovered = this.returns
      .filter((r) => r.claim_status === 'RESOLVED')
      .reduce((sum, r) => sum + r.recovered_amount, 0);

    const eligibleTotal = this.returns
      .filter((r) => r.claim_eligibility)
      .reduce((sum, r) => sum + r.claimable_amount, 0);

    const recoveryRate = eligibleTotal > 0 ? Number(((totalRecovered / (totalRecovered + alreadyLapsedValue || eligibleTotal)) * 100).toFixed(1)) : 78.4;

    const claimsRaisedCount = this.returns.filter(
      (r) => r.claim_status === 'RAISED' || r.claim_status === 'RESOLVED' || r.claim_status === 'UNDER_REVIEW'
    ).length;

    const claimsResolvedCount = this.returns.filter((r) => r.claim_status === 'RESOLVED').length;

    return {
      totalRecoverable,
      atRiskValue,
      expiringTodayCount,
      alreadyLapsedValue,
      recoveryRate,
      claimsRaisedCount,
      claimsResolvedCount,
      activeClaimsCount: activeReturns.length,
      totalReturnsCount: this.returns.length,
      avgResolutionDays: 2.4,
      clockTime: this.getClockIso(),
      speedMultiplier: this.speedMultiplier,
    };
  }

  public logActivity(user: string, action: string, details: string, claim_id?: string, badge?: string) {
    const act: ActivityLog = {
      id: `ACT-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: this.getClockIso(),
      user,
      action,
      details,
      claim_id,
      badge: badge || 'SYSTEM',
    };
    this.activities.unshift(act);
    if (this.activities.length > 200) {
      this.activities.pop();
    }
    return act;
  }

  public raiseClaim(id: string, user: string = 'Harman Sadhwani') {
    const claim = this.returns.find((r) => r.id === id);
    if (!claim) throw new Error(`Claim ${id} not found`);

    claim.claim_status = 'RAISED';
    claim.claim_raised_at = this.getClockIso();
    claim.updated_at = this.getClockIso();

    this.logActivity(user, 'CLAIM_RAISED', `${user} raised claim ${claim.id} for ${this.settings.currency}${claim.claimable_amount.toLocaleString()}`, claim.id, 'RAISED');

    // Dismiss any active deadline alert for this claim
    this.alerts.forEach((a) => {
      if (a.claim_id === claim.id && a.type === 'DEADLINE') {
        a.dismissed = true;
      }
    });

    this.recalculateAll();
    return claim;
  }

  public escalateClaim(id: string, user: string = 'Harman Sadhwani', reason: string = 'Operational urgency / approaching deadline') {
    const claim = this.returns.find((r) => r.id === id);
    if (!claim) throw new Error(`Claim ${id} not found`);

    claim.claim_status = 'ESCALATED';
    claim.updated_at = this.getClockIso();

    this.logActivity(user, 'CLAIM_ESCALATED', `Claim ${claim.id} escalated by ${user}: ${reason}`, claim.id, 'ESCALATED');

    this.alerts.unshift({
      id: `ALT-ESC-${claim.id}-${Date.now().toString(36)}`,
      claim_id: claim.id,
      type: 'HIGH_VALUE',
      severity: 'CRITICAL',
      title: `Escalated Claim: ${claim.id}`,
      description: `Claim ${claim.id} escalated to vendor account management: ${reason}`,
      amount: claim.claimable_amount,
      timestamp: this.getClockIso(),
      dismissed: false,
    });

    this.recalculateAll();
    return claim;
  }

  public resolveClaim(
    id: string,
    params: { approvedAmount: number; resolutionType: string; notes?: string },
    user: string = 'Harman Sadhwani'
  ) {
    const claim = this.returns.find((r) => r.id === id);
    if (!claim) throw new Error(`Claim ${id} not found`);

    claim.claim_status = 'RESOLVED';
    claim.recovered_amount = params.approvedAmount;
    claim.lost_amount = Math.max(0, claim.claimable_amount - params.approvedAmount);
    claim.claim_resolved_at = this.getClockIso();
    claim.notes = params.notes;
    claim.updated_at = this.getClockIso();

    this.logActivity(
      user,
      'CLAIM_RESOLVED',
      `Claim ${claim.id} resolved with ${claim.vendor_name}. Recovered: ${this.settings.currency}${params.approvedAmount.toLocaleString()} (${params.resolutionType})`,
      claim.id,
      'RECOVERED'
    );

    // Dismiss alerts for this claim
    this.alerts.forEach((a) => {
      if (a.claim_id === claim.id) a.dismissed = true;
    });

    this.recalculateAll();
    return claim;
  }

  public addEvidence(id: string, evidence: Partial<EvidenceItem>, user: string = 'Harman Sadhwani') {
    const claim = this.returns.find((r) => r.id === id);
    if (!claim) throw new Error(`Claim ${id} not found`);

    const newEvidence: EvidenceItem = {
      id: `ev-${claim.id}-${Date.now().toString(36)}`,
      type: evidence.type || 'return_photo',
      name: evidence.name || 'Uploaded Document.pdf',
      status: 'READY',
      fileSize: evidence.fileSize || '1.4 MB',
      uploadedAt: this.getClockIso(),
    };

    claim.evidence_items.push(newEvidence);
    claim.evidence_count = claim.evidence_items.filter((e) => e.status === 'READY').length;
    if (claim.evidence_count >= 5) {
      claim.evidence_status = 'COMPLETE';
      if (claim.claim_status === 'PENDING_REVIEW' || claim.claim_status === 'ELIGIBLE') {
        claim.claim_status = 'READY_TO_CLAIM';
      }
    } else {
      claim.evidence_status = 'PARTIAL';
    }

    this.logActivity(user, 'EVIDENCE_UPLOADED', `Uploaded ${newEvidence.name} for ${claim.id}`, claim.id, 'EVIDENCE');
    this.recalculateAll();
    return claim;
  }

  public generateClaimPackage(id: string) {
    const claim = this.returns.find((r) => r.id === id);
    if (!claim) throw new Error(`Claim ${id} not found`);

    const vendor = this.vendors.find((v) => v.id === claim.vendor_id);
    const hoursLeft = (new Date(claim.claim_deadline).getTime() - this.clockTime) / (3600 * 1000);

    return {
      dossierId: `DOSSIER-${claim.id}-${Date.now().toString(36).toUpperCase()}`,
      generatedAt: this.getClockIso(),
      generatedBy: 'Harman Sadhwani (ClaimRadar AI Admin)',
      claim: {
        id: claim.id,
        orderId: claim.order_id,
        returnId: claim.return_id,
        sku: claim.sku,
        productName: claim.product_name,
        category: claim.category,
        returnReason: claim.return_reason,
        faultType: claim.fault_type,
        hub: claim.hub,
        claimableAmount: claim.claimable_amount,
        returnValue: claim.return_value,
        claimDeadline: claim.claim_deadline,
        hoursRemainingFormatted: hoursLeft > 0 ? `${Math.floor(hoursLeft)}h ${Math.floor((hoursLeft % 1) * 60)}m` : 'EXPIRED',
        priorityScore: claim.priority_score,
        priorityLevel: claim.priority_level,
        priorityBreakdown: claim.priority_breakdown,
      },
      vendor: {
        id: vendor?.id || claim.vendor_id,
        name: vendor?.name || claim.vendor_name,
        code: vendor?.code || 'VND',
        contactEmail: vendor?.contactEmail || 'claims@vendor.net',
        turnaroundHours: vendor?.turnaroundHours || 48,
        riskLevel: vendor?.riskLevel || 'MEDIUM',
      },
      evidenceChecklist: claim.evidence_items.map((ev) => ({
        type: ev.type,
        name: ev.name,
        status: ev.status,
        fileSize: ev.fileSize || 'N/A',
        verified: ev.status === 'READY',
      })),
      recommendedFilingText: `Dear ${claim.vendor_name} Partner Claims Desk,

Please find enclosed statutory recovery claim ${claim.id} concerning Order #${claim.order_id} (Return #${claim.return_id}).
Product: ${claim.product_name} [SKU: ${claim.sku}]
Return Reason: ${claim.return_reason} (Validated: ${claim.fault_type})
Inspection Hub: ${claim.hub}

In accordance with our Master Vendor Agreement Section 8.4 (Defect & Failure Compensation), we hereby submit this verified claim for ${this.settings.currency}${claim.claimable_amount.toLocaleString()}.
All accompanying evidence (inspection photos, inbound GRN logs, courier transit POD, and commercial invoices) has been digitally validated by ClaimRadar AI and attached hereto.

Please process credit reimbursement within the contractual SLA window.`,
    };
  }
}

export const db = new DatabaseStore();
