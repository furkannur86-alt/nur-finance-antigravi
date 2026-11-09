/**
 * NUR FINANCE — INSTITUTIONAL QUANTITATIVE ENGINE
 * Monte Carlo Multi-Path Stochastic Engine:
 * - Geometric Brownian Motion (GBM)
 * - Merton Jump-Diffusion (Poisson arrivals + Lognormal jump magnitudes)
 * - GARCH(1,1) Dynamic Volatility Clustering
 * - Value-at-Risk (VaR 95% / 99%) & Conditional Value-at-Risk (CVaR / Expected Shortfall)
 * - Maximum Drawdown distribution & Ruin Probability
 */

export interface MonteCarloConfig {
  initialPrice: number;
  mu: number;                // Annualized drift (e.g., 0.08 for 8%)
  sigma: number;             // Annualized baseline volatility (e.g., 0.22 for 22%)
  timeHorizonDays: number;   // Simulation length in days (e.g., 252 for 1 year)
  numPaths: number;          // Number of stochastic paths (e.g., 1,000 to 10,000)
  stepsPerDay?: number;      // Granularity (default: 1 step/day)
  ruinThreshold?: number;    // Absolute price trigger for ruin / stop-out
  // Merton Jump-Diffusion parameters (optional)
  enableJumpDiffusion?: boolean;
  jumpIntensity?: number;    // Lambda: Expected jumps per year (e.g., 2.0)
  jumpMean?: number;         // Mean log-jump size (e.g., -0.05 for -5% shock)
  jumpStdDev?: number;       // Std deviation of log-jump (e.g., 0.15)
  // GARCH(1,1) parameters (optional)
  enableGARCH?: boolean;
  garchOmega?: number;       // Baseline variance weight (e.g., 1e-6)
  garchAlpha?: number;       // Shock sensitivity (e.g., 0.08)
  garchBeta?: number;        // Volatility persistence (e.g., 0.90)
  seed?: number;             // Deterministic PRNG seed (optional)
}

export interface MonteCarloResult {
  initialPrice: number;
  terminalPrices: number[];
  meanTerminalPrice: number;
  medianTerminalPrice: number;
  minTerminalPrice: number;
  maxTerminalPrice: number;
  percentiles: Record<number, number>; // 1, 5, 10, 25, 50, 75, 90, 95, 99
  // Risk & Downside metrics
  var95: number;             // Value-at-Risk (dollar loss from initial)
  var99: number;
  cvar95: number;            // Expected Shortfall (mean dollar loss beyond VaR 95)
  cvar99: number;
  ruinProbability: number;   // Percentage of paths that touched or breached ruinThreshold
  expectedReturnAnnual: number;
  meanMaxDrawdown: number;
  worstMaxDrawdown: number;
  // Subsampled representative trajectories for frontend rendering (50 paths)
  samplePaths: {
    pathIndex: number;
    points: number[];
  }[];
  timeSteps: number;
}

/**
 * Standard Normal Box-Muller generator with optional linear congruential seed.
 */
class GaussianSampler {
  private seed: number;
  private hasSpare = false;
  private spare = 0;

  constructor(seed = Date.now()) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }

  private nextUniform(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  public nextGaussian(): number {
    if (this.hasSpare) {
      this.hasSpare = false;
      return this.spare;
    }

    let u = 0;
    let v = 0;
    while (u === 0) u = this.nextUniform();
    while (v === 0) v = this.nextUniform();

    const mag = Math.sqrt(-2.0 * Math.log(u));
    const z0 = mag * Math.cos(2.0 * Math.PI * v);
    const z1 = mag * Math.sin(2.0 * Math.PI * v);

    this.spare = z1;
    this.hasSpare = true;
    return z0;
  }

  public nextPoisson(lambda: number): number {
    // Knuth's algorithm for small lambda
    if (lambda <= 0) return 0;
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= this.nextUniform();
    } while (p > L);
    return k - 1;
  }
}

/**
 * Executes high-performance multi-path Monte Carlo simulation.
 */
export function simulateMonteCarlo(config: MonteCarloConfig): MonteCarloResult {
  const {
    initialPrice,
    mu,
    sigma,
    timeHorizonDays,
    numPaths,
    stepsPerDay = 1,
    ruinThreshold = 0,
    enableJumpDiffusion = false,
    jumpIntensity = 2.0,
    jumpMean = -0.05,
    jumpStdDev = 0.12,
    enableGARCH = false,
    garchOmega = 1e-6,
    garchAlpha = 0.08,
    garchBeta = 0.90,
    seed,
  } = config;

  const totalSteps = Math.max(1, Math.round(timeHorizonDays * stepsPerDay));
  const dt = 1 / (252 * stepsPerDay); // dt in years
  const sqrtDt = Math.sqrt(dt);

  const sampler = new GaussianSampler(seed ?? 424242);

  // Merton drift compensator: lambda * (E[exp(J)] - 1)
  const jumpCompensator = enableJumpDiffusion
    ? jumpIntensity * (Math.exp(jumpMean + 0.5 * jumpStdDev * jumpStdDev) - 1)
    : 0;

  const terminalPrices: number[] = new Array(numPaths);
  const pathMaxDrawdowns: number[] = new Array(numPaths);
  let ruinBreachCount = 0;

  // Decide how many sample paths to retain for charting
  const samplePathCount = Math.min(50, numPaths);
  const sampleStride = Math.max(1, Math.floor(numPaths / samplePathCount));
  const samplePaths: { pathIndex: number; points: number[] }[] = [];

  for (let p = 0; p < numPaths; p++) {
    let currentPrice = initialPrice;
    let peakPrice = initialPrice;
    let maxDd = 0;
    let breachedRuin = false;

    // GARCH conditional daily variance tracking
    let currentVariance = (sigma * sigma) / 252;

    const recordThisPath = p % sampleStride === 0 && samplePaths.length < samplePathCount;
    const pathTrajectory: number[] = recordThisPath ? [initialPrice] : [];

    for (let t = 0; t < totalSteps; t++) {
      let currentVol = sigma;
      if (enableGARCH) {
        currentVol = Math.sqrt(Math.max(1e-8, currentVariance * 252));
      }

      // Standard Wiener increment
      const z = sampler.nextGaussian();
      let dLogS = (mu - jumpCompensator - 0.5 * currentVol * currentVol) * dt + currentVol * sqrtDt * z;

      // Compound Poisson Jump
      if (enableJumpDiffusion) {
        const jumpCount = sampler.nextPoisson(jumpIntensity * dt);
        for (let j = 0; j < jumpCount; j++) {
          const jumpZ = sampler.nextGaussian();
          const jumpLogSize = jumpMean + jumpStdDev * jumpZ;
          dLogS += jumpLogSize;
        }
      }

      // Update price
      currentPrice = Math.max(0.0001, currentPrice * Math.exp(dLogS));

      if (recordThisPath) {
        pathTrajectory.push(currentPrice);
      }

      // Track peak & Drawdown
      if (currentPrice > peakPrice) {
        peakPrice = currentPrice;
      } else {
        const dd = (peakPrice - currentPrice) / peakPrice;
        if (dd > maxDd) maxDd = dd;
      }

      // Check ruin
      if (ruinThreshold > 0 && currentPrice <= ruinThreshold) {
        breachedRuin = true;
      }

      // Update GARCH variance for next step
      if (enableGARCH) {
        const shock = currentVol * sqrtDt * z;
        currentVariance = garchOmega + garchAlpha * (shock * shock) + garchBeta * currentVariance;
      }
    }

    terminalPrices[p] = currentPrice;
    pathMaxDrawdowns[p] = maxDd;
    if (breachedRuin) ruinBreachCount++;

    if (recordThisPath) {
      samplePaths.push({
        pathIndex: p,
        points: pathTrajectory,
      });
    }
  }

  // Calculate Distribution Statistics
  terminalPrices.sort((a, b) => a - b);
  pathMaxDrawdowns.sort((a, b) => a - b);

  const getPercentile = (arr: number[], pct: number): number => {
    const idx = (pct / 100) * (arr.length - 1);
    const low = Math.floor(idx);
    const high = Math.ceil(idx);
    if (low === high) return arr[low];
    const weight = idx - low;
    return arr[low] * (1 - weight) + arr[high] * weight;
  };

  const percentiles: Record<number, number> = {
    1: getPercentile(terminalPrices, 1),
    5: getPercentile(terminalPrices, 5),
    10: getPercentile(terminalPrices, 10),
    25: getPercentile(terminalPrices, 25),
    50: getPercentile(terminalPrices, 50),
    75: getPercentile(terminalPrices, 75),
    90: getPercentile(terminalPrices, 90),
    95: getPercentile(terminalPrices, 95),
    99: getPercentile(terminalPrices, 99),
  };

  let sumTerminal = 0;
  for (let i = 0; i < terminalPrices.length; i++) sumTerminal += terminalPrices[i];
  const meanTerminalPrice = sumTerminal / numPaths;
  const medianTerminalPrice = percentiles[50];

  // Value-at-Risk calculations (dollar loss from initialPrice)
  const priceP05 = percentiles[5];
  const priceP01 = percentiles[1];
  const var95 = Math.max(0, initialPrice - priceP05);
  const var99 = Math.max(0, initialPrice - priceP01);

  // Conditional Value-at-Risk / Expected Shortfall
  const tail95 = terminalPrices.filter((p) => p <= priceP05);
  const tail99 = terminalPrices.filter((p) => p <= priceP01);

  const meanTail95 = tail95.length > 0
    ? tail95.reduce((acc, v) => acc + v, 0) / tail95.length
    : priceP05;
  const meanTail99 = tail99.length > 0
    ? tail99.reduce((acc, v) => acc + v, 0) / tail99.length
    : priceP01;

  const cvar95 = Math.max(0, initialPrice - meanTail95);
  const cvar99 = Math.max(0, initialPrice - meanTail99);

  let sumMaxDd = 0;
  for (let i = 0; i < pathMaxDrawdowns.length; i++) sumMaxDd += pathMaxDrawdowns[i];
  const meanMaxDrawdown = sumMaxDd / numPaths;
  const worstMaxDrawdown = pathMaxDrawdowns[pathMaxDrawdowns.length - 1];

  const totalYears = timeHorizonDays / 252;
  const expectedReturnAnnual = totalYears > 0
    ? (meanTerminalPrice / initialPrice) ** (1 / totalYears) - 1
    : 0;

  return {
    initialPrice,
    terminalPrices,
    meanTerminalPrice,
    medianTerminalPrice,
    minTerminalPrice: terminalPrices[0],
    maxTerminalPrice: terminalPrices[terminalPrices.length - 1],
    percentiles,
    var95,
    var99,
    cvar95,
    cvar99,
    ruinProbability: ruinBreachCount / numPaths,
    expectedReturnAnnual,
    meanMaxDrawdown,
    worstMaxDrawdown,
    samplePaths,
    timeSteps: totalSteps,
  };
}

