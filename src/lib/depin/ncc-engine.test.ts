import { describe, it, expect } from "vitest";
import {
  calculateNccLoyaltyCredits,
  calculateNccComputeCredits,
  redeemNccCredits,
  verifyNccRegulatoryCompliance,
  NCC_SUBSCRIPTION_COSTS,
} from "./ncc-engine";

describe("NUR Cloud Credits (NCC) — PSD2 Art. 3(k) Closed-Loop Loyalty Engine", () => {
  it("calculates deterministic loyalty credits from streaks, research reads, paper trades, and prepaid months", () => {
    const credits = calculateNccLoyaltyCredits({
      activeStreakDays: 10, // 50
      reportsReadCount: 15, // 30
      paperTradesCompleted: 20, // 20
      prepaidTierMonths: 2, // 50 => base 150
      tier: "pro", // 1.15x => 172.5
    });

    expect(credits).toBe(172.5);
  });

  it("yields zero credits when all engagement metrics are zero or negative", () => {
    expect(
      calculateNccLoyaltyCredits({
        activeStreakDays: 0,
        reportsReadCount: 0,
        paperTradesCompleted: 0,
        prepaidTierMonths: 0,
      })
    ).toBe(0);

    expect(
      calculateNccLoyaltyCredits({
        activeStreakDays: -5,
        reportsReadCount: -10,
      })
    ).toBe(0);
  });

  it("awards zero credits for deprecated client compute payloads (§303a StGB safeguard)", () => {
    expect(
      calculateNccComputeCredits({
        legacyDeviceMetric: 12000,
      })
    ).toBe(0);
  });

  it("successfully redeems 490 NCC for Pro (€49/mo) and 1490 NCC for Quant & Macro Pro (€149/mo)", () => {
    const proRedemption = redeemNccCredits(600, "pro");
    expect(proRedemption.success).toBe(true);
    expect(proRedemption.creditsDeducted).toBe(NCC_SUBSCRIPTION_COSTS.pro);
    expect(proRedemption.remainingBalance).toBe(110);
    expect(proRedemption.euroDiscount).toBe(49);
    expect(proRedemption.unlockedUntilIso).toBeDefined();

    const quantRedemption = redeemNccCredits(1500, "quant_pro");
    expect(quantRedemption.success).toBe(true);
    expect(quantRedemption.creditsDeducted).toBe(NCC_SUBSCRIPTION_COSTS.quant_pro);
    expect(quantRedemption.remainingBalance).toBe(10);
    expect(quantRedemption.euroDiscount).toBe(149);
  });

  it("rejects redemption when user balance is insufficient", () => {
    const redemption = redeemNccCredits(200, "pro");

    expect(redemption.success).toBe(false);
    expect(redemption.creditsDeducted).toBe(0);
    expect(redemption.remainingBalance).toBe(200);
    expect(redemption.rejectionReason).toContain("Insufficient NCC balance");
  });

  it("validates PSD2 Article 3(k) Limited Network Exclusion and zero client compute", () => {
    const compliance = verifyNccRegulatoryCompliance();

    expect(compliance.compliant).toBe(true);
    expect(compliance.micaExempt).toBe(true);
    expect(compliance.prohibitionsEnforced.noPeerToPeerTransfers).toBe(true);
    expect(compliance.prohibitionsEnforced.noFiatRedemption).toBe(true);
    expect(compliance.prohibitionsEnforced.noExternalSecondaryMarket).toBe(true);
    expect(compliance.prohibitionsEnforced.noClientComputeOrMining).toBe(true);
    expect(compliance.prohibitionsEnforced.limitedToIssuerServices).toBe(true);
    expect(compliance.legalBasis).toContain("PSD2");
  });
});
