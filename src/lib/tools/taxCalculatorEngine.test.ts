import { describe, it, expect } from "vitest";
import { calculateTaxOptimization } from "./taxCalculatorEngine";

describe("NUR Tax Optimizer (#2)", () => {
  it("applies German €1,000 Sparer-Pauschbetrag and exempts >1yr crypto gains under §23 EStG", () => {
    const report = calculateTaxOptimization({
      jurisdiction: "DE",
      marginalIncomeRatePct: 42,
      filingJointly: false,
      lots: [
        { id: "1", symbol: "SAP", assetClass: "EQUITY", costBasis: 5000, currentValue: 9000, holdingDays: 400 },
        { id: "2", symbol: "BTC", assetClass: "CRYPTO", costBasis: 2000, currentValue: 7000, holdingDays: 500 },
        { id: "3", symbol: "BAYN", assetClass: "EQUITY", costBasis: 4000, currentValue: 2500, holdingDays: 120 },
      ],
    });

    expect(report.exemptionsApplied).toBe(1000);
    expect(report.totalUnrealizedLosses).toBe(1500);
    expect(report.potentialTaxSaved).toBeGreaterThan(0);
    expect(report.harvestCandidates.length).toBe(1);
    expect(report.harvestCandidates[0].symbol).toBe("BAYN");
  });

  it("models US LTCG vs short-term rates with IRS wash-sale notices", () => {
    const report = calculateTaxOptimization({
      jurisdiction: "US",
      marginalIncomeRatePct: 32,
      lots: [
        { id: "1", symbol: "NVDA", assetClass: "EQUITY", costBasis: 10000, currentValue: 18000, holdingDays: 90 },
        { id: "2", symbol: "TSLA", assetClass: "EQUITY", costBasis: 6000, currentValue: 3500, holdingDays: 60 },
      ],
    });

    expect(report.estimatedTaxWithoutHarvest).toBeCloseTo(8000 * 0.32, 1);
    expect(report.estimatedTaxWithHarvest).toBeLessThan(report.estimatedTaxWithoutHarvest);
    expect(report.harvestCandidates[0].washSaleWarning).toContain("wash-sale");
  });

  it("applies 0% domestic BIST equity tax assumption for TR jurisdiction", () => {
    const report = calculateTaxOptimization({
      jurisdiction: "TR",
      marginalIncomeRatePct: 27,
      lots: [
        { id: "1", symbol: "THYAO", assetClass: "EQUITY", costBasis: 100000, currentValue: 160000, holdingDays: 200, isDomesticExchange: true },
      ],
    });

    expect(report.estimatedTaxWithHarvest).toBe(0);
    expect(report.effectiveTaxRatePct).toBe(0);
  });
});

