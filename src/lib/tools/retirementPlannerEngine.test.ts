import { describe, it, expect } from "vitest";
import { simulateRetirementPlan } from "./retirementPlannerEngine";

describe("NUR Retirement Monte Carlo Planner (#5)", () => {
  it("produces reproducible deterministic quantile paths for a resilient saver", () => {
    const input = {
      currentAge: 32,
      retirementAge: 62,
      lifeExpectancyAge: 90,
      currentPortfolio: 80000,
      monthlyContribution: 1800,
      monthlyRetirementSpend: 3500,
      expectedAnnualReturnPct: 7.8,
      annualVolatilityPct: 14,
      annualInflationPct: 2.3,
      simulations: 400,
      seed: 42,
    };
    const r1 = simulateRetirementPlan(input);
    const r2 = simulateRetirementPlan(input);

    expect(r1.successProbabilityPct).toBe(r2.successProbabilityPct);
    expect(r1.yearlyTrajectory.length).toBe(90 - 32 + 1);
    expect(r1.medianWealthAtRetirement).toBeGreaterThan(input.currentPortfolio);
    expect(r1.p90EndingWealth).toBeGreaterThanOrEqual(r1.medianEndingWealth);
    expect(r1.medianEndingWealth).toBeGreaterThanOrEqual(r1.p10EndingWealth);
  });

  it("flags HIGH_SHORTFALL_RISK and recommends higher monthly savings when underfunded", () => {
    const res = simulateRetirementPlan({
      currentAge: 50,
      retirementAge: 60,
      lifeExpectancyAge: 92,
      currentPortfolio: 25000,
      monthlyContribution: 200,
      monthlyRetirementSpend: 5500,
      expectedAnnualReturnPct: 6.0,
      annualVolatilityPct: 15,
      annualInflationPct: 2.5,
      simulations: 300,
      seed: 99,
    });

    expect(res.trinityStatus).toBe("HIGH_SHORTFALL_RISK");
    expect(res.ruinProbabilityPct).toBeGreaterThan(40);
    expect(res.recommendedMonthlySaveFor90Pct).toBeGreaterThan(200);
  });
});

