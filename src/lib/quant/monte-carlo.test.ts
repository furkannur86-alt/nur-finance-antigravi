import { describe, it, expect } from "vitest";
import { simulateMonteCarlo } from "./monte-carlo";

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
});

