import { describe, it, expect } from "vitest";
import { evaluateBayesianIasamRegime } from "./iasam-regime";

describe("Bayesian IASAM Macro Regime Transition Engine", () => {
  it("identifies GOLDILOCKS_EXPANSION when growth is high and inflation is benign", () => {
    const res = evaluateBayesianIasamRegime({
      growthScoreZ: 1.8,
      inflationScoreZ: -0.5,
      netLiquidityScore: 0.3,
      volatilityVix: 15,
    });

    expect(res.activeRegime).toBe("GOLDILOCKS_EXPANSION");
    expect(res.regimeProbabilities.GOLDILOCKS_EXPANSION).toBeGreaterThan(0.5);
    expect(res.kellyLeverageDampener).toBeGreaterThanOrEqual(0.75);

    const equityTilt = res.recommendedAssetTilts.find((t) => t.assetClass === "EQUITIES");
    expect(equityTilt?.tilt).toBe("OVERWEIGHT");
  });

  it("identifies STAGFLATION_CRISIS during low growth and high inflation spikes", () => {
    const res = evaluateBayesianIasamRegime({
      growthScoreZ: -1.6,
      inflationScoreZ: 1.9,
      netLiquidityScore: -0.4,
      volatilityVix: 32,
    });

    expect(res.activeRegime).toBe("STAGFLATION_CRISIS");
    expect(res.regimeProbabilities.STAGFLATION_CRISIS).toBeGreaterThan(0.5);

    // Kelly leverage should be heavily dampened to protect capital
    expect(res.kellyLeverageDampener).toBeLessThanOrEqual(0.5);

    const goldTilt = res.recommendedAssetTilts.find((t) => t.assetClass === "GOLD_SAFE_HAVEN");
    expect(goldTilt?.tilt).toBe("OVERWEIGHT");

    const eqTilt = res.recommendedAssetTilts.find((t) => t.assetClass === "EQUITIES");
    expect(eqTilt?.tilt).toBe("UNDERWEIGHT");
  });

  it("identifies DEFLATIONARY_RECESSION during growth and inflation contractions", () => {
    const res = evaluateBayesianIasamRegime({
      growthScoreZ: -2.0,
      inflationScoreZ: -1.5,
      netLiquidityScore: -0.1,
      volatilityVix: 26,
    });

    expect(res.activeRegime).toBe("DEFLATIONARY_RECESSION");
    const bondTilt = res.recommendedAssetTilts.find((t) => t.assetClass === "LONG_TREASURIES");
    expect(bondTilt?.tilt).toBe("OVERWEIGHT");
  });

  it("verifies probabilities sum to 1.0 and transition matrix rows sum to 1.0", () => {
    const res = evaluateBayesianIasamRegime({
      growthScoreZ: 0.5,
      inflationScoreZ: 0.8,
    });

    const sumProb = Object.values(res.regimeProbabilities).reduce((a, b) => a + b, 0);
    expect(sumProb).toBeCloseTo(1.0, 2);

    Object.values(res.transitionMatrix).forEach((row) => {
      const rowSum = Object.values(row).reduce((a, b) => a + b, 0);
      expect(rowSum).toBeCloseTo(1.0, 2);
    });
  });
});

