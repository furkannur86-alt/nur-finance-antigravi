import { describe, it, expect } from "vitest";
import {
  computeHawkesOrderFlowToxicity,
  computeAlmgrenChrissTrajectory,
  computeTms29InflationAdjustedValuation,
} from "./hawkes-almgren-tms29";

describe("Hawkes Self-Exciting Process & Almgren-Chriss Optimal Execution", () => {
  it("computes Hawkes intensity lambda(t) and identifies flow clustering", () => {
    const now = Date.now();
    // Simulate clustered order events within last 2 seconds
    const timestamps = [
      now - 1500,
      now - 1100,
      now - 800,
      now - 400,
      now - 100,
    ];

    const result = computeHawkesOrderFlowToxicity({
      eventTimestampsMs: timestamps,
      nowMs: now,
      mu: 1.0,
      alpha: 0.8,
      beta: 1.0,
    });

    expect(result.branchingRatio).toBe(0.8);
    expect(result.currentIntensityLambda).toBeGreaterThan(1.0);
    expect(["INSTITUTIONAL_SWEEP_CLUSTERING", "CRITICAL_TOXIC_FLOW_FLASH_RISK"]).toContain(result.regime);
  });

  it("calculates Almgren-Chriss optimal trajectory across execution horizon", () => {
    const trajectory = computeAlmgrenChrissTrajectory({
      totalShares: 50000,
      horizonSteps: 10,
      riskAversionLambda: 1e-5,
      volatilitySigma: 0.02,
      temporaryImpactEta: 2.5e-6,
    });

    expect(trajectory.totalShares).toBe(50000);
    expect(trajectory.slices.length).toBe(10);
    // Slices should sum to total shares
    const sumExecuted = trajectory.slices.reduce((acc, s) => acc + s.tradeSize, 0);
    expect(Math.abs(sumExecuted - 50000)).toBeLessThan(5);
  });

  it("adjusts Borsa Istanbul earnings for TMS 29 inflation accounting monetary gains", () => {
    // THYAO simulation: Reported ₺100B, of which ₺60B is non-cash monetary gain
    const analysis = computeTms29InflationAdjustedValuation({
      symbol: "THYAO",
      marketCapTryM: 400000,
      reportedNetProfitTryM: 100000,
      monetaryNetPositionGainTryM: 60000,
    });

    expect(analysis.reportedPeRatio).toBe(4.0); // 400B / 100B = 4x
    expect(analysis.realInflationAdjustedPeRatio).toBe(10.0); // 400B / 40B = 10x real cash PE
    expect(analysis.earningsQualityVerdict).toBe("INFLATED_BY_MONETARY_GAINS");
  });
});

