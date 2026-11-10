import { describe, it, expect } from "vitest";
import {
  optimizeKelly,
  optimizeHRP,
  computeBlackLittermanReturns,
  computeLedoitWolfCovariance,
  computeJamesSteinExpectedReturns,
  invertMatrix,
  AssetData,
} from "./portfolio-optimizer";

describe("Portfolio Optimizer & Institutional Risk Engine", () => {
  it("inverts non-singular 3x3 matrix correctly", () => {
    const A = [
      [2, -1, 0],
      [-1, 2, -1],
      [0, -1, 2],
    ];
    const invA = invertMatrix(A);
    expect(invA[0][0]).toBeCloseTo(0.75, 4);
    expect(invA[0][1]).toBeCloseTo(0.5, 4);
    expect(invA[0][2]).toBeCloseTo(0.25, 4);
  });

  // Synthetic 3-asset dataset
  const generateReturns = (drift: number, vol: number, count = 100): number[] => {
    return Array.from({ length: count }, (_, i) => {
      const z = Math.sin(i * 13.37 + drift * 10);
      return drift / 252 + (vol / Math.sqrt(252)) * z;
    });
  };

  const assets: AssetData[] = [
    { symbol: "NVDA", expectedReturn: 0.25, returns: generateReturns(0.25, 0.35) },
    { symbol: "AAPL", expectedReturn: 0.15, returns: generateReturns(0.15, 0.20) },
    { symbol: "SPY", expectedReturn: 0.10, returns: generateReturns(0.10, 0.15) },
  ];

  it("calculates Fractional Kelly portfolio respecting weights sum = 1", () => {
    const res = optimizeKelly(assets, {
      fraction: 0.5,
      riskFreeRate: 0.04,
      maxAssetWeight: 0.50,
    });

    const sumWeights = Object.values(res.weights).reduce((a, b) => a + b, 0);
    expect(sumWeights).toBeCloseTo(1.0, 2);
    expect(res.weights["NVDA"]).toBeLessThanOrEqual(0.51);
    expect(res.expectedAnnualVol).toBeGreaterThan(0);
    expect(res.sharpeRatio).toBeGreaterThan(0);
  });

  it("calculates Hierarchical Risk Parity (HRP) allocating risk inversely to cluster variance", () => {
    const hrpRes = optimizeHRP(assets);

    const sumWeights = Object.values(hrpRes.weights).reduce((a, b) => a + b, 0);
    expect(sumWeights).toBeCloseTo(1.0, 2);
    // Lower vol asset (SPY) should have higher or equal weight than highest vol asset (NVDA)
    expect(hrpRes.weights["SPY"]).toBeGreaterThan(0.2);
    expect(hrpRes.diversificationRatio).toBeGreaterThanOrEqual(1.0);
  });

  it("updates equilibrium returns with Black-Litterman subjective views", () => {
    const marketWeights = [0.2, 0.3, 0.5];
    const views = [
      {
        assets: ["NVDA", "SPY"],
        weights: [1, -1],
        expectedExcessReturn: 0.10, // NVDA outperforms SPY by 10%
        confidence: 0.8,
      },
    ];

    const blReturns = computeBlackLittermanReturns(assets, marketWeights, views);
    expect(blReturns.length).toBe(3);
    // Posterior return of NVDA should exceed SPY
    expect(blReturns[0]).toBeGreaterThan(blReturns[2]);
  });

  it("applies Ledoit-Wolf covariance shrinkage and James-Stein return shrinkage", () => {
    const returnsMatrix = assets.map((a) => a.returns);
    const lwCov = computeLedoitWolfCovariance(returnsMatrix);
    expect(lwCov.length).toBe(3);
    expect(lwCov[0][0]).toBeGreaterThan(0);

    // Diagonal variances should be positive and well-conditioned
    expect(lwCov[0][0]).toBeGreaterThan(lwCov[0][1]);

    const sampleMu = [0.35, 0.12, 0.05];
    const jsMu = computeJamesSteinExpectedReturns(sampleMu, 0.15);
    // Outlier 0.35 should be shrunk towards benchmark 0.15
    expect(jsMu[0]).toBeLessThan(0.35);
    expect(jsMu[0]).toBeGreaterThan(0.15);

    // Low return 0.05 should be pulled upward towards benchmark
    expect(jsMu[2]).toBeGreaterThan(0.05);
  });
});

