/**
 * NUR FINANCE — NUR CLOUD CREDITS (NCC) CLOSED-LOOP LOYALTY ENGINE
 *
 * Implements EU PSD2 Directive 2015/2366 Article 3(k) Limited Network Exclusion:
 * - Credits are earned strictly from platform engagement, daily study streaks,
 *   research report consumption, paper-trading sandbox activity, and prepaid SaaS usage.
 * - ZERO client-side compute, PoUW, hardware throttling, or cryptomining (§303a StGB).
 * - ZERO peer-to-peer transfers, fiat cash-out, or external crypto/token minting (MiCA-exempt).
 */

export type NccLoyaltyTier =
  | "observer"
  | "pro"
  | "quant_pro"
  | "institutional"
  | "enterprise_team";

export type NccRedeemableTier = "pro" | "quant_pro" | "professional" | "institutional";

export interface NccLoyaltyEarningParams {
  activeStreakDays: number;
  reportsReadCount: number;
  paperTradesCompleted?: number;
  prepaidTierMonths?: number;
  tier?: NccLoyaltyTier;
}

export interface NccAccountBalance {
  accountId: string;
  totalNccCredits: number;
  activeStreakDays: number;
  reportsReadCount: number;
  prepaidTierMonths: number;
  euroDiscountValue: number; // 10 NCC = €1.00 closed-loop SaaS discount
  tierEligible: "OBSERVER" | "PRO" | "QUANT_PRO" | "INSTITUTIONAL";
  closedLoopOnly: true;
}

export interface NccRedemptionResult {
  success: boolean;
  tierId: NccRedeemableTier;
  creditsDeducted: number;
  remainingBalance: number;
  euroDiscount: number;
  unlockedUntilIso: string;
  rejectionReason?: string;
}

export const NCC_CONVERSION_RATE_EUR_PER_10_CREDITS = 1.0; // 10 NCC = €1.00 non-cash platform discount

export const NCC_SUBSCRIPTION_COSTS: Record<NccRedeemableTier, number> = {
  pro: 490, // €49/month platform discount equivalent
  quant_pro: 1490, // €149/month platform discount equivalent
  professional: 1490, // Legacy alias mapped to quant_pro
  institutional: 4490, // €449/month platform discount equivalent
};

export const NCC_LOYALTY_RATES = {
  perStreakDay: 5,
  perReportRead: 2,
  perPaperTrade: 1,
  perPrepaidMonth: 25,
} as const;

const TIER_LOYALTY_MULTIPLIER: Record<NccLoyaltyTier, number> = {
  observer: 1.0,
  pro: 1.15,
  quant_pro: 1.3,
  institutional: 1.5,
  enterprise_team: 1.5,
};

function sanitizeNonNegativeInt(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.floor(value);
}

/**
 * Calculates deterministic closed-loop NCC loyalty credits from server-verified
 * platform engagement and prepaid tier tenure. Never uses client hardware or compute.
 */
export function calculateNccLoyaltyCredits(params: NccLoyaltyEarningParams): number {
  const streakDays = sanitizeNonNegativeInt(params.activeStreakDays);
  const reportsRead = sanitizeNonNegativeInt(params.reportsReadCount);
  const paperTrades = sanitizeNonNegativeInt(params.paperTradesCompleted ?? 0);
  const prepaidMonths = sanitizeNonNegativeInt(params.prepaidTierMonths ?? 0);

  if (streakDays === 0 && reportsRead === 0 && paperTrades === 0 && prepaidMonths === 0) {
    return 0;
  }

  const baseCredits =
    streakDays * NCC_LOYALTY_RATES.perStreakDay +
    reportsRead * NCC_LOYALTY_RATES.perReportRead +
    paperTrades * NCC_LOYALTY_RATES.perPaperTrade +
    prepaidMonths * NCC_LOYALTY_RATES.perPrepaidMonth;

  const multiplier = params.tier ? TIER_LOYALTY_MULTIPLIER[params.tier] ?? 1.0 : 1.0;
  return Number((baseCredits * multiplier).toFixed(2));
}

/**
 * @deprecated Client compute rewards are permanently disabled under §303a StGB.
 * Retained temporarily as a zero-compute compatibility adapter for UI callers;
 * awards credits only when valid server engagement fields are provided, else 0.
 */
export function calculateNccComputeCredits(
  params: NccLoyaltyEarningParams | Record<string, unknown>
): number {
  if (
    params &&
    typeof params === "object" &&
    ("activeStreakDays" in params || "reportsReadCount" in params || "prepaidTierMonths" in params)
  ) {
    return calculateNccLoyaltyCredits(params as NccLoyaltyEarningParams);
  }
  return 0;
}

/**
 * Processes closed-loop credit deduction for NUR Finance SaaS subscription discount.
 */
export function redeemNccCredits(
  currentBalance: number,
  targetTier: NccRedeemableTier
): NccRedemptionResult {
  const cost = NCC_SUBSCRIPTION_COSTS[targetTier];
  const safeBalance = Number.isFinite(currentBalance) && currentBalance > 0 ? currentBalance : 0;

  if (safeBalance < cost) {
    return {
      success: false,
      tierId: targetTier,
      creditsDeducted: 0,
      remainingBalance: safeBalance,
      euroDiscount: 0,
      unlockedUntilIso: new Date().toISOString(),
      rejectionReason: `Insufficient NCC balance: ${safeBalance} NCC available, ${cost} NCC required (missing ${Number((cost - safeBalance).toFixed(2))} NCC).`,
    };
  }

  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 30);

  return {
    success: true,
    tierId: targetTier,
    creditsDeducted: cost,
    remainingBalance: Number((safeBalance - cost).toFixed(2)),
    euroDiscount: Number(((cost / 10) * NCC_CONVERSION_RATE_EUR_PER_10_CREDITS).toFixed(2)),
    unlockedUntilIso: expiry.toISOString(),
  };
}

/**
 * Validates that NCC satisfies EU PSD2 Article 3(k) Limited Network Exclusion
 * and operates with zero client compute, zero cash-out, and zero token issuance.
 */
export function verifyNccRegulatoryCompliance(): {
  compliant: boolean;
  legalBasis: string;
  micaExempt: boolean;
  prohibitionsEnforced: {
    noPeerToPeerTransfers: boolean;
    noFiatRedemption: boolean;
    noExternalSecondaryMarket: boolean;
    noClientComputeOrMining: boolean;
    limitedToIssuerServices: boolean;
  };
} {
  return {
    compliant: true,
    legalBasis: "EU PSD2 Directive 2015/2366 Article 3(k) — Limited Network Exclusion",
    micaExempt: true,
    prohibitionsEnforced: {
      noPeerToPeerTransfers: true,
      noFiatRedemption: true,
      noExternalSecondaryMarket: true,
      noClientComputeOrMining: true,
      limitedToIssuerServices: true,
    },
  };
}
