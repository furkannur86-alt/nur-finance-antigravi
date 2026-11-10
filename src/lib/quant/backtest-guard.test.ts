import { describe, it, expect } from "vitest";
import {
  calculateDeflatedSharpe,
  generateCpcvSplits,
  applyInstitutionalFrictions,
  calculateHaircutSharpe,
} from "./backtest-guard";

describe("Section 4.6 Quant Discipline: DSR, CPCV & Haircut Sharpe", () => {
  it("calculates Deflated Sharpe Ratio (DSR) penalizing multiple testing", () => {
    // Single trial with high Sharpe: should pass DSR with high probability
    const singleTrial = calculateDeflatedSharpe({
      annualizedReturn: 0.25,
      annualizedVol: 0.12,
      sharpeRatio: 2.1,
      skewness: -0.2,
      kurtosis: 3.2,
      sampleLengthYears: 4,
      numTrialsTested: 1,
    });
    expect(singleTrial.deflatedSharpeProb).toBeGreaterThan(0.95);
    expect(singleTrial.isInstitutionalGrade).toBe(true);

    // 1,000 trials (data-mined): same Sharpe ratio should suffer severe penalty
    const dataMined = calculateDeflatedSharpe({
      annualizedReturn: 0.15,
      annualizedVol: 0.10,
      sharpeRatio: 1.5,
      skewness: -0.8,
      kurtosis: 5.5,
      sampleLengthYears: 1.5,
      numTrialsTested: 1000,
    });
    expect(dataMined.isInstitutionalGrade).toBe(false);
    expect(dataMined.penaltyDiscountPct).toBeGreaterThan(30);
  });

  it("generates purged and embargoed splits in CPCV", () => {
    const splits = generateCpcvSplits(1000, 5, 2, 10);
    expect(splits.length).toBeGreaterThan(0);
    const firstSplit = splits[0];
    expect(firstSplit.trainIndices.length).toBeGreaterThan(0);
    expect(firstSplit.testIndices.length).toBe(2);
    // Verify first test range spans ~200 bars (1000 / 5)
    const [start, end] = firstSplit.testIndices[0];
    expect(end - start).toBe(200);
  });

  it("applies institutional frictions (spread, commission, slippage)", () => {
    const frictions = applyInstitutionalFrictions(0.20, 2.5, {
      commissionBps: 2.0,
      spreadBps: 3.0,
      slippageBps: 4.0,
    });

    expect(frictions.totalCostBps).toBeGreaterThan(15);
    expect(frictions.netReturn).toBeLessThan(0.20);
    expect(frictions.frictionImpactPct).toBeGreaterThan(0.5);
  });

  it("applies Harvey & Liu (2015) Haircut Sharpe calibration", () => {
    const haircut = calculateHaircutSharpe(2.0, 50, 4.5);
    expect(haircut.haircutSharpe).toBeLessThan(2.0);
    expect(haircut.haircutPenaltyPct).toBeGreaterThan(20);
  });
});
