/**
 * NUR FINANCE — NUR COMM PRO™ (IP-6)
 * Executive Integrated Communication & Treasury Cash-Flow Engine
 * Parses incoming invoices, payment terms, and suggests instant overnight yield arbitrage.
 */

export interface TreasuryMessage {
  id: string;
  source: "EMAIL" | "WHATSAPP" | "TELEGRAM" | "ERP";
  sender: string;
  receivedAt: string;
  amountUsd: number;
  paymentDueDays: number; // e.g. 30 or 60 days
  isInvoice: boolean;
}

export interface TreasuryArbitrageRecommendation {
  messageId: string;
  payableAmountUsd: number;
  recommendedAction: "PAY_EARLY_DISCOUNT" | "HOLD_IN_OVERNIGHT_YIELD" | "HEDGE_FX_EXPOSURE";
  potentialYieldEarnedUsd: number;
  effectiveAnnualizedReturnPct: number;
  rationale: string;
}

export function analyzeTreasuryCashFlow(
  msg: TreasuryMessage,
  overnightYieldAnnual = 0.052, // 5.20% Fed SOFR / US T-Bill
  earlyPaymentDiscountPct = 0.02 // 2/10 net 30 discount
): TreasuryArbitrageRecommendation {
  const days = Math.max(1, msg.paymentDueDays);

  // Early payment discount annual equivalent rate: (Discount% / (1 - Discount%)) * (365 / (CreditDays - DiscountDays))
  const earlyPayAnnualReturn = (earlyPaymentDiscountPct / (1 - earlyPaymentDiscountPct)) * (365 / (days - 10));

  if (earlyPayAnnualReturn > overnightYieldAnnual) {
    const discountAmount = msg.amountUsd * earlyPaymentDiscountPct;
    return {
      messageId: msg.id,
      payableAmountUsd: msg.amountUsd,
      recommendedAction: "PAY_EARLY_DISCOUNT",
      potentialYieldEarnedUsd: Math.round(discountAmount),
      effectiveAnnualizedReturnPct: Number((earlyPayAnnualReturn * 100).toFixed(2)),
      rationale: `Erken ödeme iskontosu (%${(earlyPaymentDiscountPct * 100).toFixed(1)}) yıllık %${(earlyPayAnnualReturn * 100).toFixed(1)} getiriye denktir. Gecelik faiz getirisinden (%${(overnightYieldAnnual * 100).toFixed(1)}) daha karlı olduğu için faturayı 10 gün içinde ödeyiniz. Tasarruf: $${discountAmount.toLocaleString()}`,
    };
  } else {
    // Hold cash in overnight yield until due date
    const yieldEarned = msg.amountUsd * overnightYieldAnnual * (days / 365);
    return {
      messageId: msg.id,
      payableAmountUsd: msg.amountUsd,
      recommendedAction: "HOLD_IN_OVERNIGHT_YIELD",
      potentialYieldEarnedUsd: Math.round(yieldEarned),
      effectiveAnnualizedReturnPct: Number((overnightYieldAnnual * 100).toFixed(2)),
      rationale: `Faturayı vadesine kadar (${days} gün) bekletiniz ve nakdi gecelik T-Bill / SOFR likidite havuzunda tutunuz. Kazanılacak gecelik faiz: $${yieldEarned.toLocaleString()}`,
    };
  }
}

