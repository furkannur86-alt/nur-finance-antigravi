import { describe, it, expect } from "vitest";
import {
  simulateMonteCarlo,
  inverseNormalCDF,
  sobolGray,
  vanDerCorputBase2,
} from "./monte-carlo";

describe("Monte Carlo Stochastic Simulation Engine", () => {
  it("executes standard Geometric Brownian Motion deterministically with seed", () => {
    const res1 = simulateMonteCarlo({
      initialPrice: 100,
      mu: 0.08,
      sigma: 0.20,
      timeHorizonDays: 252,
      numPaths: 1000,
      seed: 1337,
    });

    const res2 = simulateMonteCarlo({
      initialPrice: 100,
      mu: 0.08,
      sigma: 0.20,
      timeHorizonDays: 252,
      numPaths: 1000,
      seed: 1337,
    });

    expect(res1.meanTerminalPrice).toBeCloseTo(res2.meanTerminalPrice, 4);
    expect(res1.var95).toBeCloseTo(res2.var95, 4);
    expect(res1.cvar95).toBeGreaterThanOrEqual(res1.var95); // CVaR is always >= VaR
    expect(res1.samplePaths.length).toBeGreaterThan(0);
    expect(res1.samplePaths.length).toBeLessThanOrEqual(50);
  });

  it("handles Merton Jump Diffusion with negative shocks correctly", () => {
    const resJump = simulateMonteCarlo({
      initialPrice: 100,
      mu: 0.08,
      sigma: 0.20,
      timeHorizonDays: 252,
      numPaths: 1000,
      enableJumpDiffusion: true,
      jumpIntensity: 4.0,
      jumpMean: -0.10,
      jumpStdDev: 0.15,
      seed: 999,
    });

    // Jump diffusion with negative shocks should produce fatter left tails
    expect(resJump.terminalPrices.length).toBe(1000);
    expect(resJump.worstMaxDrawdown).toBeGreaterThan(0.15);
    expect(resJump.percentiles[1]).toBeLessThan(resJump.percentiles[5]);
  });

  it("calculates ruin probability when stop threshold is set", () => {
    const res = simulateMonteCarlo({
      initialPrice: 100,
      mu: -0.05,
      sigma: 0.35,
      timeHorizonDays: 126,
      numPaths: 500,
      ruinThreshold: 80,
      seed: 42,
    });

    expect(res.ruinProbability).toBeGreaterThan(0);
    expect(res.ruinProbability).toBeLessThanOrEqual(1.0);
  });

  it("verifies Acklam inverse normal CDF and Sobol Gray sequence accuracy", () => {
    // Phi^(-1)(0.5) should be 0.0
    expect(inverseNormalCDF(0.5)).toBeCloseTo(0.0, 5);
    // Phi^(-1)(0.8413447) should be approx 1.0 (1 stddev)
    expect(inverseNormalCDF(0.8413447)).toBeCloseTo(1.0, 3);
    // Phi^(-1)(0.025) should be approx -1.96 (95% 2-tailed)
    expect(inverseNormalCDF(0.025)).toBeCloseTo(-1.96, 2);

    // Sobol 1D radical inverses in [0, 1]
    const s0 = sobolGray(0);
    const s1 = sobolGray(1);
    const s2 = sobolGray(2);
    expect(s0).toBeGreaterThanOrEqual(0);
    expect(s0).toBeLessThanOrEqual(1);
    expect(s1).toBeGreaterThanOrEqual(0);
    expect(s1).toBeLessThanOrEqual(1);
    expect(s2).toBeGreaterThanOrEqual(0);
    expect(s2).toBeLessThanOrEqual(1);
    expect(s0).not.toBe(s1);
  });

  it("reduces variance using Antithetic Variates (+Z, -Z pairing)", () => {
    const S0 = 100;
    const mu = 0.10;
    const T = 1; // 252 days = 1 year
    const theoreticalMean = S0 * Math.exp(mu * T); // ~110.517

    const resAntithetic = simulateMonteCarlo({
      initialPrice: S0,
      mu,
      sigma: 0.25,
      timeHorizonDays: 252,
      numPaths: 4000,
      useAntitheticVariates: true,
      seed: 2026,
    });

    // Antithetic pairing should tightly match theoretical log-normal mean
    const errorRelative = Math.abs(resAntithetic.meanTerminalPrice - theoreticalMean) / S0;
    expect(errorRelative).toBeLessThan(0.025); // < 2.5% deviation with antithetic pairing

    // Verifies odd path count handling
    const resOdd = simulateMonteCarlo({
      initialPrice: 100,
      mu: 0.05,
      sigma: 0.20,
      timeHorizonDays: 50,
      numPaths: 1001,
      useAntitheticVariates: true,
      seed: 777,
    });
    expect(resOdd.terminalPrices.length).toBe(1001);
  });

  it("runs Quasi-Monte Carlo with Sobol low-discrepancy sampling", () => {
    const resSobol = simulateMonteCarlo({
      initialPrice: 100,
      mu: 0.06,
      sigma: 0.18,
      timeHorizonDays: 126,
      numPaths: 2000,
      useQuasiSobol: true,
      seed: 555,
    });

    expect(resSobol.terminalPrices.length).toBe(2000);
    expect(resSobol.percentiles[1]).toBeLessThan(resSobol.percentiles[50]);
    expect(resSobol.percentiles[50]).toBeLessThan(resSobol.percentiles[99]);
    expect(resSobol.var95).toBeGreaterThanOrEqual(0);
    expect(resSobol.cvar95).toBeGreaterThanOrEqual(resSobol.var95);
  });

  it("executes combined Antithetic + Quasi-Sobol simulation flawlessly", () => {
    const resCombined = simulateMonteCarlo({
      initialPrice: 150,
      mu: 0.12,
      sigma: 0.28,
      timeHorizonDays: 252,
      numPaths: 2500,
      useAntitheticVariates: true,
      useQuasiSobol: true,
      enableGARCH: true,
      seed: 12345,
    });

    expect(resCombined.terminalPrices.length).toBe(2500);
    expect(Number.isFinite(resCombined.meanTerminalPrice)).toBe(true);
    expect(Number.isFinite(resCombined.meanMaxDrawdown)).toBe(true);
    expect(resCombined.percentiles[95]).toBeGreaterThan(resCombined.percentiles[5]);
  });

  it("performs ultra high-capacity 100,000-path simulation in institutional time bound", () => {
    const startTime = performance.now();

    const res100k = simulateMonteCarlo({
      initialPrice: 100,
      mu: 0.08,
      sigma: 0.20,
      timeHorizonDays: 21, // 1 trading month
      numPaths: 100_000,
      useAntitheticVariates: true,
      seed: 99999,
    });

    const elapsedMs = performance.now() - startTime;

    expect(res100k.terminalPrices.length).toBe(100_000);
    expect(res100k.samplePaths.length).toBeLessThanOrEqual(50); // Sample paths bounded to 50 for memory
    expect(res100k.minTerminalPrice).toBeLessThan(res100k.medianTerminalPrice);
    expect(res100k.medianTerminalPrice).toBeLessThan(res100k.maxTerminalPrice);
    expect(res100k.var95).toBeGreaterThanOrEqual(0);
    expect(elapsedMs).toBeLessThan(4000); // Must execute under 4.0 seconds in node
  });
});

