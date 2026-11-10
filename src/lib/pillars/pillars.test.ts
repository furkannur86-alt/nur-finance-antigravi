/**
 * NUR FINANCE — PILLARS & INSTITUTIONAL ASSETS UNIT TESTS
 *
 * Validates:
 * 1. GhostVault (IP-4) — Zero-Trace Nuclear Data Destruction & Compounding Opportunity Cost Calculator
 * 2. NUR COMM PRO (IP-6) — Executive Treasury Cash-Flow & Overnight Yield Arbitrage Engine
 */

import { describe, it, expect, beforeEach } from "vitest";
import { GhostVault } from "./ghost-vault";
import { analyzeTreasuryCashFlow, TreasuryMessage } from "./nur-comm-pro";

describe("Pillars: Institutional IP Engines", () => {
  describe("GhostVault (IP-4) — Zero-Trace Wipe & Opportunity Cost", () => {
    it("executes nuclear wipe and returns institutional wipe report", () => {
      const report = GhostVault.executeNuclearWipe();
      expect(report.status).toBe("WIPED_CLEAN");
      expect(report.entropyOverwrites).toBe(3); // 3-pass DoD 5220.22-M
      expect(report.clearedItems.cacheEntriesPurged).toBe(true);
      expect(report.clearedItems.indexedDbDatabases).toContain("nur_vault_cache");
      expect(new Date(report.timestamp).getTime()).not.toBeNaN();
    });

    it("calculates compound opportunity cost with exponential wealth multiplier", () => {
      // $1,000 impulse spend at 12% annualized return over 20 years
      const res = GhostVault.calculateOpportunityCost(1000, 0.12, 20);
      expect(res.originalAmount).toBe(1000);
      // (1.12)^20 = 9.64629... -> futureCompoundedValue ≈ 9646
      expect(res.futureCompoundedValue).toBeCloseTo(9646, -1);
      expect(res.wealthMultiplier).toBeGreaterThanOrEqual(9.5);
    });

    it("handles short horizons and varying return rates accurately", () => {
      const res = GhostVault.calculateOpportunityCost(5000, 0.08, 10);
      // (1.08)^10 = 2.1589 -> 5000 * 2.1589 = 10795
      expect(res.originalAmount).toBe(5000);
      expect(res.futureCompoundedValue).toBe(10795);
      expect(res.wealthMultiplier).toBe(2.2);
    });
  });

  describe("NUR COMM PRO (IP-6) — Treasury Cash-Flow Arbitrage", () => {
    it("recommends PAY_EARLY_DISCOUNT when discount annualized rate exceeds overnight yield", () => {
      const invoice: TreasuryMessage = {
        id: "inv-8821",
        source: "ERP",
        sender: "SAP Deutschland SE",
        receivedAt: new Date().toISOString(),
        amountUsd: 100_000,
        paymentDueDays: 30, // 2/10 net 30
        isInvoice: true,
      };

      const rec = analyzeTreasuryCashFlow(invoice, 0.052, 0.02);
      expect(rec.messageId).toBe("inv-8821");
      expect(rec.recommendedAction).toBe("PAY_EARLY_DISCOUNT");
      expect(rec.potentialYieldEarnedUsd).toBe(2000); // 2% of 100k
      expect(rec.effectiveAnnualizedReturnPct).toBeGreaterThan(30); // ~37.24% APR
      expect(rec.rationale).toContain("Erken ödeme iskontosu");
    });

    it("recommends HOLD_IN_OVERNIGHT_YIELD when early discount is zero or negligible", () => {
      const invoice: TreasuryMessage = {
        id: "inv-9942",
        source: "EMAIL",
        sender: "Cloud Infrastructure Corp",
        receivedAt: new Date().toISOString(),
        amountUsd: 50_000,
        paymentDueDays: 60,
        isInvoice: true,
      };

      // 0% discount offered, overnight yield is 5.2%
      const rec = analyzeTreasuryCashFlow(invoice, 0.052, 0.0);
      expect(rec.recommendedAction).toBe("HOLD_IN_OVERNIGHT_YIELD");
      expect(rec.potentialYieldEarnedUsd).toBeGreaterThan(400); // 50k * 0.052 * 60/365 ≈ 427
      expect(rec.effectiveAnnualizedReturnPct).toBe(5.2);
      expect(rec.rationale).toContain("gecelik T-Bill / SOFR likidite havuzunda tutunuz");
    });
  });
});

