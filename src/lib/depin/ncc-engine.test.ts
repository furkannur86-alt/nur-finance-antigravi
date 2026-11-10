import { describe, it, expect } from "vitest";
import {
  calculateNccComputeCredits,
  redeemNccCredits,
  verifyNccRegulatoryCompliance,
  NCC_SUBSCRIPTION_COSTS,
} from "./ncc-engine";

describe("NUR Compute Credits (NCC) & MiCA-Exempt DePIN PoUW Engine", () => {
  it("calculates deterministic compute credits from hardware PoUW contribution", () => {
    // 20,000 GFLOPS sustained for 5 hours doing AI inference
    const credits = calculateNccComputeCredits({
      gflopsContributed: 20000,
      uptimeHours: 5,
      taskType: "NUR_AI_LLM_INFERENCE",
      hardwareEfficiencyBonus: 1.1,
    });

    // Base: (20000 / 10000) * 5 * 5 = 50 NCC
    // Task multiplier: 1.2
    // Efficiency: 1.1
    // Total: 50 * 1.2 * 1.1 = 66.0 NCC
    expect(credits).toBe(66.0);
  });

  it("yields zero credits if gflops or uptime is zero or negative", () => {
    expect(
      calculateNccComputeCredits({
        gflopsContributed: 0,
        uptimeHours: 10,
        taskType: "GENERAL_POUW",
      })
    ).toBe(0);

    expect(
      calculateNccComputeCredits({
        gflopsContributed: 15000,
        uptimeHours: -2,
        taskType: "GENERAL_POUW",
      })
    ).toBe(0);
  });

  it("successfully redeems 490 NCC for Tier 2: Pro Terminal (€49/mo)", () => {
    const userBalance = 600;
    const redemption = redeemNccCredits(userBalance, "pro");

    expect(redemption.success).toBe(true);
    expect(redemption.creditsDeducted).toBe(NCC_SUBSCRIPTION_COSTS.pro);
    expect(redemption.remainingBalance).toBe(110);
    expect(redemption.euroDiscount).toBe(49);
    expect(redemption.unlockedUntilIso).toBeDefined();
  });

  it("rejects redemption when user balance is insufficient", () => {
    const lowBalance = 200;
    const redemption = redeemNccCredits(lowBalance, "pro");

    expect(redemption.success).toBe(false);
    expect(redemption.creditsDeducted).toBe(0);
    expect(redemption.remainingBalance).toBe(200);
    expect(redemption.rejectionReason).toContain("Yetersiz NCC Bakiyesi");
  });

  it("validates PSD2 Article 3(k) Limited Network Exclusion and MiCA exemption", () => {
    const compliance = verifyNccRegulatoryCompliance();

    expect(compliance.compliant).toBe(true);
    expect(compliance.micaExempt).toBe(true);
    expect(compliance.prohibitionsEnforced.noPeerToPeerTransfers).toBe(true);
    expect(compliance.prohibitionsEnforced.noFiatRedemption).toBe(true);
    expect(compliance.legalBasis).toContain("PSD2");
  });
});

