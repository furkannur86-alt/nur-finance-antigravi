import { describe, it, expect } from "vitest";
import {
  calculateBrinsonAttribution,
  calculateRiskMetrics,
  calculateFactorExposures,
  calculateVaR,
  calculateMonteCarloVaR,
  generateWhatIfScenario,
  getBenchmarkWeights,
  getAllBenchmarkIds,
  type PortfolioHolding,
} from "../portfolioAttribution";

describe("portfolioAttribution", () => {
  const sampleHoldings: PortfolioHolding[] = [
    { symbol: "XLK", name: "Tech", sector: "Technology", country: "US", weight: 0.35, returnPct: 5.0, benchmarkWeight: 0.295, benchmarkReturn: 4.2 },
    { symbol: "XLF", name: "Fin", sector: "Financials", country: "US", weight: 0.20, returnPct: 3.5, benchmarkWeight: 0.132, benchmarkReturn: 2.8 },
    { symbol: "XLV", name: "HC", sector: "Health Care", country: "US", weight: 0.15, returnPct: 1.0, benchmarkWeight: 0.122, benchmarkReturn: 1.5 },
    { symbol: "XLE", name: "Energy", sector: "Energy", country: "US", weight: 0.10, returnPct: -2.0, benchmarkWeight: 0.037, benchmarkReturn: -1.2 },
    { symbol: "XLI", name: "Ind", sector: "Industrials", country: "US", weight: 0.20, returnPct: 2.5, benchmarkWeight: 0.086, benchmarkReturn: 2.1 },
  ];

  it("should calculate Brinson attribution", () => {
    const attr = calculateBrinsonAttribution(sampleHoldings);

    expect(attr.length).toBeGreaterThan(0);
    for (const a of attr) {
      expect(a).toHaveProperty("sector");
      expect(a).toHaveProperty("allocationEffect");
      expect(a).toHaveProperty("selectionEffect");
      expect(a).toHaveProperty("interactionEffect");
      expect(typeof a.totalEffect).toBe("number");
    }
  });

  it("should calculate risk metrics", () => {
    const returns = Array.from({ length: 60 }, (_, i) => 0.001 + Math.sin(i) * 0.02);
    const benchReturns = Array.from({ length: 60 }, (_, i) => 0.0008 + Math.sin(i) * 0.018);

    const metrics = calculateRiskMetrics(returns, benchReturns);

    expect(metrics).toHaveProperty("portfolioReturn");
    expect(metrics).toHaveProperty("sharpeRatio");
    expect(metrics).toHaveProperty("var95");
    expect(metrics).toHaveProperty("beta");
    expect(typeof metrics.volatility).toBe("number");
  });

  it("should calculate factor exposures", () => {
    const factors = calculateFactorExposures(sampleHoldings);

    expect(factors.length).toBe(5);
    const momentum = factors.find((f) => f.factor === "momentum");
    expect(momentum).toBeDefined();
    expect(typeof momentum!.exposure).toBe("number");
  });

  it("should calculate VaR", () => {
    const returns = Array.from({ length: 100 }, (_, i) => -0.03 + (i / 100) * 0.06);
    const var95 = calculateVaR(returns, 0.95);
    expect(var95).toBeGreaterThan(0);
  });

  it("should calculate Monte Carlo VaR deterministically", () => {
    const result1 = calculateMonteCarloVaR(sampleHoldings, 1000, 10, 42);
    const result2 = calculateMonteCarloVaR(sampleHoldings, 1000, 10, 42);

    expect(result1.var95).toBe(result2.var95);
    expect(result1.var99).toBe(result2.var99);
    expect(result1.cvar95).toBe(result2.cvar95);
  });

  it("should generate what-if scenario", () => {
    const result = generateWhatIfScenario(sampleHoldings, [
      { factor: "interest_rate", changePct: 50 },
    ]);

    expect(result).toHaveProperty("portfolioReturn");
    expect(result).toHaveProperty("sharpeRatio");
  });

  it("should return benchmark weights", () => {
    const spx = getBenchmarkWeights("SPX");
    expect(spx.length).toBeGreaterThan(0);

    const bist = getBenchmarkWeights("BIST100");
    expect(bist.length).toBeGreaterThan(0);
    expect(bist[0].country).toBe("TR");
  });

  it("should list all benchmark IDs", () => {
    const ids = getAllBenchmarkIds();
    expect(ids).toContain("SPX");
    expect(ids).toContain("DAX");
    expect(ids).toContain("BIST100");
    expect(ids.length).toBe(7);
  });
});
