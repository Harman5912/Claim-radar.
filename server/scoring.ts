import { PriorityLevel, PriorityScoreBreakdown } from './types';

/**
 * Calculates priority score and explainable breakdown
 * Formula:
 *   Value Score (max 35)
 *   + Deadline Urgency (max 35)
 *   + Evidence Readiness (max 15)
 *   + Vendor Risk (max 15)
 * Total: 0 - 100
 */
export function calculatePriorityScore(params: {
  claimableAmount: number;
  hoursRemaining: number;
  evidenceItemsCount: number; // ready items out of 5
  vendorRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  isLapsed: boolean;
  isResolved: boolean;
}): { score: number; level: PriorityLevel; breakdown: PriorityScoreBreakdown } {
  const { claimableAmount, hoursRemaining, evidenceItemsCount, vendorRisk, isLapsed, isResolved } = params;

  if (isResolved) {
    return {
      score: 0,
      level: 'LOW',
      breakdown: { total: 0, valueScore: 0, deadlineUrgency: 0, evidenceReadiness: 0, vendorRisk: 0 },
    };
  }

  // 1. Value Score (0 - 35)
  // Scaled non-linearly up to ₹60,000
  let valueScore = 0;
  if (claimableAmount >= 50000) {
    valueScore = 35;
  } else if (claimableAmount >= 25000) {
    valueScore = 30 + Math.round(((claimableAmount - 25000) / 25000) * 5);
  } else if (claimableAmount >= 15000) {
    valueScore = 24 + Math.round(((claimableAmount - 15000) / 10000) * 6);
  } else if (claimableAmount >= 5000) {
    valueScore = 14 + Math.round(((claimableAmount - 5000) / 10000) * 10);
  } else {
    valueScore = Math.max(2, Math.round((claimableAmount / 5000) * 14));
  }

  // 2. Deadline Urgency (0 - 35)
  let deadlineUrgency = 0;
  if (isLapsed) {
    deadlineUrgency = 0; // Already lapsed, urgency to claim has closed
  } else if (hoursRemaining <= 0.5) {
    // Under 30 minutes
    deadlineUrgency = 35;
  } else if (hoursRemaining <= 2) {
    // Under 2 hours (Scenario A: CLM-1042)
    deadlineUrgency = 34;
  } else if (hoursRemaining <= 6) {
    // Under 6 hours (Critical window)
    deadlineUrgency = 31;
  } else if (hoursRemaining <= 24) {
    // Under 24 hours (Expiring today)
    deadlineUrgency = 25;
  } else if (hoursRemaining <= 48) {
    // 24 - 48 hours (At Risk)
    deadlineUrgency = 18;
  } else if (hoursRemaining <= 72) {
    // 48 - 72 hours (At Risk)
    deadlineUrgency = 12;
  } else if (hoursRemaining <= 120) {
    // 3 - 5 days
    deadlineUrgency = 7;
  } else {
    // > 5 days (e.g. Scenario E ₹65,000 claim, 10 days away)
    deadlineUrgency = 3;
  }

  // Low value but extreme urgency booster (Scenario F: ₹2,000 within 20 mins)
  if (hoursRemaining <= 1 && !isLapsed) {
    deadlineUrgency = 35;
  }

  // 3. Evidence Readiness (0 - 15)
  // 5 total standard evidence documents
  const evidenceReadiness = Math.min(15, Math.round((evidenceItemsCount / 5) * 15));

  // 4. Vendor Risk (0 - 15)
  let vendorRiskScore = 8;
  if (vendorRisk === 'HIGH') {
    vendorRiskScore = 15;
  } else if (vendorRisk === 'MEDIUM') {
    vendorRiskScore = 10;
  } else {
    vendorRiskScore = 5;
  }

  const total = Math.min(100, Math.max(0, valueScore + deadlineUrgency + evidenceReadiness + vendorRiskScore));

  let level: PriorityLevel = 'LOW';
  if (total >= 80) {
    level = 'CRITICAL';
  } else if (total >= 55) {
    level = 'HIGH';
  } else if (total >= 30) {
    level = 'MEDIUM';
  } else {
    level = 'LOW';
  }

  return {
    score: total,
    level,
    breakdown: {
      total,
      valueScore,
      deadlineUrgency,
      evidenceReadiness,
      vendorRisk: vendorRiskScore,
    },
  };
}
