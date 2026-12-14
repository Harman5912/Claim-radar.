import { GoogleGenAI } from '@google/genai';
import { db } from './db';

export interface AskRadarResult {
  query: string;
  answer: string;
  matchedPattern: string;
  metrics?: Record<string, string | number>;
  claims?: any[];
  chartData?: any[];
}

export async function handleAskRadar(query: string): Promise<AskRadarResult> {
  const normalized = query.toLowerCase().trim();
  const summary = db.getDashboardSummary();
  const currentClock = db.clockTime;
  const currency = db.settings.currency;

  // Pattern 1: Claims expiring today / soon
  if (normalized.includes('expiring today') || normalized.includes('expire today') || normalized.includes('expiring soon')) {
    const expiring = db.returns.filter((r) => {
      const hours = (new Date(r.claim_deadline).getTime() - currentClock) / (3600 * 1000);
      return hours > 0 && hours <= 24 && r.claim_status !== 'RESOLVED';
    });
    const totalVal = expiring.reduce((sum, r) => sum + r.claimable_amount, 0);

    return {
      query,
      matchedPattern: 'EXPIRING_TODAY',
      answer: `There are currently ${expiring.length} active claims expiring within the next 24 hours, totaling ${currency}${totalVal.toLocaleString()} in at-risk recovery value. Immediate action is required on top urgent claims like ${expiring[0]?.id || 'CLM-1042'}.`,
      metrics: {
        'Expiring Claims Count': expiring.length,
        'Total At-Risk Value': `${currency}${totalVal.toLocaleString()}`,
      },
      claims: expiring.slice(0, 8),
    };
  }

  // Pattern 2: Money lost last week / lapsed value
  if (normalized.includes('lost') || normalized.includes('lapsed') || normalized.includes('leakage')) {
    const lapsed = db.returns.filter((r) => r.claim_status === 'LAPSED');
    const totalLost = lapsed.reduce((sum, r) => sum + (r.lost_amount || r.claimable_amount), 0);

    return {
      query,
      matchedPattern: 'LOST_VALUE',
      answer: `Total lapsed claim value stands at ${currency}${totalLost.toLocaleString()} across ${lapsed.length} unfiled or expired claims. ABC Electronics accounts for the largest historical leakage.`,
      metrics: {
        'Total Lost Amount': `${currency}${totalLost.toLocaleString()}`,
        'Lapsed Claims Count': lapsed.length,
      },
      claims: lapsed.slice(0, 6),
    };
  }

  // Pattern 3: Which vendor has highest lapsed value
  if (normalized.includes('vendor') && (normalized.includes('highest') || normalized.includes('worst') || normalized.includes('lapsed'))) {
    const sorted = [...db.vendors].sort((a, b) => b.lostValue - a.lostValue);
    const topVendor = sorted[0];

    return {
      query,
      matchedPattern: 'VENDOR_LEAKAGE',
      answer: `${topVendor.name} has the highest lapsed claim value with ${currency}${topVendor.lostValue.toLocaleString()} lost to missed deadlines, followed by ${sorted[1]?.name || 'Nova Appliances'}.`,
      metrics: {
        'Top Leakage Vendor': topVendor.name,
        'Lost Claim Value': `${currency}${topVendor.lostValue.toLocaleString()}`,
        'Vendor Recovery Rate': `${topVendor.recoveryRate}%`,
      },
      chartData: sorted.map((v) => ({ name: v.name, lost: v.lostValue, recovered: v.recoveredValue })),
    };
  }

  // Pattern 4: Claims above ₹10,000 expiring within 24 hours
  if ((normalized.includes('10000') || normalized.includes('10,000') || normalized.includes('high value') || normalized.includes('above')) && (normalized.includes('24') || normalized.includes('expiring') || normalized.includes('urgent'))) {
    const highValUrgent = db.returns.filter((r) => {
      const hours = (new Date(r.claim_deadline).getTime() - currentClock) / (3600 * 1000);
      return hours > 0 && hours <= 24 && r.claimable_amount >= 10000 && r.claim_status !== 'RESOLVED';
    });
    const sum = highValUrgent.reduce((s, r) => s + r.claimable_amount, 0);

    return {
      query,
      matchedPattern: 'HIGH_VAL_URGENT',
      answer: `Identified ${highValUrgent.length} high-value returns (≥ ${currency}10,000) expiring within 24 hours, representing ${currency}${sum.toLocaleString()} in recoverable assets. Top priority is ${highValUrgent[0]?.id || 'CLM-1042'} (${currency}${highValUrgent[0]?.claimable_amount.toLocaleString() || '18,500'}).`,
      metrics: {
        'Qualifying Claims': highValUrgent.length,
        'Aggregated Value': `${currency}${sum.toLocaleString()}`,
      },
      claims: highValUrgent,
    };
  }

  // Pattern 5: Recovery rate
  if (normalized.includes('recovery rate') || normalized.includes('performance') || normalized.includes('efficiency')) {
    return {
      query,
      matchedPattern: 'RECOVERY_RATE',
      answer: `Current platform recovery rate is ${summary.recoveryRate}%. A total of ${currency}${db.returns.filter(r => r.claim_status === 'RESOLVED').reduce((s, r) => s + r.recovered_amount, 0).toLocaleString()} has been successfully recovered across ${summary.claimsResolvedCount} resolved claims.`,
      metrics: {
        'Recovery Rate': `${summary.recoveryRate}%`,
        'Claims Raised': summary.claimsRaisedCount,
        'Claims Resolved': summary.claimsResolvedCount,
      },
    };
  }

  // Pattern 6: Critical claims / action required
  if (normalized.includes('critical') || normalized.includes('action required') || normalized.includes('priority')) {
    const criticals = db.returns
      .filter((r) => r.priority_level === 'CRITICAL' && r.claim_status !== 'RESOLVED' && r.claim_status !== 'LAPSED')
      .sort((a, b) => b.priority_score - a.priority_score);

    return {
      query,
      matchedPattern: 'CRITICAL_CLAIMS',
      answer: `There are ${criticals.length} claims currently categorized as CRITICAL priority. Leading the queue is ${criticals[0]?.id || 'CLM-1042'} with a priority score of ${criticals[0]?.priority_score || 91}/100.`,
      metrics: {
        'Critical Claims Count': criticals.length,
        'Top Priority Score': `${criticals[0]?.priority_score || 91}/100`,
      },
      claims: criticals.slice(0, 5),
    };
  }

  // Pattern 7: Category exposure
  if (normalized.includes('category') || normalized.includes('categories') || normalized.includes('product type')) {
    const catMap: Record<string, { total: number; count: number }> = {};
    db.returns.forEach((r) => {
      if (!catMap[r.category]) catMap[r.category] = { total: 0, count: 0 };
      catMap[r.category].total += r.claimable_amount;
      catMap[r.category].count += 1;
    });

    const entries = Object.entries(catMap).sort((a, b) => b[1].total - a[1].total);
    const topCat = entries[0];

    return {
      query,
      matchedPattern: 'CATEGORY_EXPOSURE',
      answer: `${topCat[0]} represents the largest category financial exposure with ${currency}${topCat[1].total.toLocaleString()} across ${topCat[1].count} returns, followed by ${entries[1]?.[0] || 'Mobile'}.`,
      metrics: {
        'Top Category': topCat[0],
        'Category Exposure': `${currency}${topCat[1].total.toLocaleString()}`,
        'Categories Monitored': entries.length,
      },
      chartData: entries.map(([cat, data]) => ({ category: cat, value: data.total, count: data.count })),
    };
  }

  // Pattern 8: Ready to claim / raise
  if (normalized.includes('ready to claim') || normalized.includes('ready to raise') || normalized.includes('ready')) {
    const ready = db.returns.filter((r) => r.claim_status === 'READY_TO_CLAIM');
    const val = ready.reduce((s, r) => s + r.claimable_amount, 0);

    return {
      query,
      matchedPattern: 'READY_TO_CLAIM',
      answer: `${ready.length} claims have 100% evidence validated and are in READY_TO_CLAIM state, worth ${currency}${val.toLocaleString()}. These can be raised to vendors immediately with one click.`,
      metrics: {
        'Ready Claims': ready.length,
        'Total Value': `${currency}${val.toLocaleString()}`,
      },
      claims: ready.slice(0, 6),
    };
  }

  // Fallback: Check if Gemini API key exists for generative answer
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are the AI analytics intelligence behind CLAIMRADAR AI (Vendor Return Claim Recovery Control Tower).
Current System Context:
- Total Recoverable: ₹${summary.totalRecoverable.toLocaleString()}
- At Risk Value: ₹${summary.atRiskValue.toLocaleString()}
- Expiring Today Count: ${summary.expiringTodayCount}
- Lapsed Amount: ₹${summary.alreadyLapsedValue.toLocaleString()}
- Recovery Rate: ${summary.recoveryRate}%
- Active Claims: ${summary.activeClaimsCount}
- Top Vendors: ABC Electronics (High Risk), Nova Appliances (Med), Vertex Mobiles (High)

User Question: "${query}"

Provide a concise, direct, professional business operational response (2-3 sentences max) with actionable recommendation.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text || `ClaimRadar detected active recoverable assets under management. Total currently at risk is ₹${summary.atRiskValue.toLocaleString()}.`;

      return {
        query,
        matchedPattern: 'GEMINI_AI_REASONING',
        answer: text,
        metrics: {
          'At Risk Value': `₹${summary.atRiskValue.toLocaleString()}`,
          'Expiring Today': summary.expiringTodayCount,
          'Recovery Rate': `${summary.recoveryRate}%`,
        },
      };
    } catch (e) {
      console.error('Gemini call failed, using rule-based fallback:', e);
    }
  }

  // Default intelligent fallback
  return {
    query,
    matchedPattern: 'GENERAL_SUMMARY',
    answer: `ClaimRadar is currently monitoring ${summary.activeClaimsCount} active eligible return claims with ${currency}${summary.atRiskValue.toLocaleString()} in immediate risk window (under 72h). ${summary.expiringTodayCount} claims expire today. Review top priority claims in the Action Required queue.`,
    metrics: {
      'At Risk Value': `${currency}${summary.atRiskValue.toLocaleString()}`,
      'Expiring Today': summary.expiringTodayCount,
      'Recovery Rate': `${summary.recoveryRate}%`,
    },
    claims: db.returns.filter((r) => r.priority_level === 'CRITICAL').slice(0, 4),
  };
}
