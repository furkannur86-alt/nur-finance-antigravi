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
  // Variance Reduction & Quasi-Monte Carlo
  useAntitheticVariates?: boolean; // Complementary (+Z, -Z) pairs for first-order drift variance elimination
  useQuasiSobol?: boolean;         // Low-discrepancy Sobol sequence via inverse normal CDF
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
 * Acklam's inverse normal cumulative distribution function approximation.
 * Absolute error is strictly bounded below 1.15e-9 across (0, 1).
 */
export function inverseNormalCDF(p: number): number {
  if (p <= 0) return -8.0;
  if (p >= 1) return 8.0;

  const a = [
    -3.969683028665376e+01,
     2.209460984245205e+02,
    -2.759285104469687e+02,
     1.383577518672690e+02,
    -3.066479806614716e+01,
     2.506628277459239e+00,
  ];
  const b = [
    -5.447609879822406e+01,
     1.615858368580409e+02,
    -1.556989798598866e+02,
     6.680131188771972e+01,
    -1.328068155288572e+01,
  ];
  const c = [
    -7.784894002430293e-03,
    -3.223964580411365e-01,
    -2.400758277161838e+00,
    -2.549732539343734e+00,
     4.374664141464968e+00,
     2.938163982698783e+00,
  ];
  const d = [
     7.784695709041462e-03,
     3.224671290700398e-01,
     2.445134137142996e+00,
     3.754408661907416e+00,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
           ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
           (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
            ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
}

/**
 * Van der Corput radical inverse sequence in base 2.
 */
export function vanDerCorputBase2(n: number): number {
  let q = 0;
  let bk = 0.5;
  let temp = n;
  while (temp > 0) {
    if (temp & 1) {
      q += bk;
    }
    bk *= 0.5;
    temp >>>= 1;
  }
  return q;
}

/**
 * 1D Sobol sequence element using Gray-coded radical inversion.
 */
export function sobolGray(index: number): number {
  const gray = (index + 1) ^ ((index + 1) >>> 1);
  return vanDerCorputBase2(gray);
}

const GOLDEN_RATIO_CONJUGATE = 0.6180339887498949; // (sqrt(5) - 1) / 2

function getSobolGaussian(pathIndex: number, stepIndex: number, seedShift: number): number {
  const baseSobol = sobolGray(pathIndex);
  let u = (baseSobol + (stepIndex + 1) * GOLDEN_RATIO_CONJUGATE + seedShift) % 1.0;
  if (u <= 0) u += 1.0;
  const clampedU = Math.min(1 - 1e-7, Math.max(1e-7, u));
  return inverseNormalCDF(clampedU);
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
    useAntitheticVariates = false,
    useQuasiSobol = false,
  } = config;

  const totalSteps = Math.max(1, Math.round(timeHorizonDays * stepsPerDay));
  const dt = 1 / (252 * stepsPerDay); // dt in years
  const sqrtDt = Math.sqrt(dt);

  const sampler = new GaussianSampler(seed ?? 424242);
  const seedShift = ((seed ?? 424242) % 10007) / 10007;

  // Merton drift compensator: lambda * (E[exp(J)] - 1)
  const jumpCompensator = enableJumpDiffusion
    ? jumpIntensity * (Math.exp(jumpMean + 0.5 * jumpStdDev * jumpStdDev) - 1)
    : 0;

  // Optimized typed arrays for sub-second 100K-path simulations
  const terminalPrices = new Float64Array(numPaths);
  const pathMaxDrawdowns = new Float64Array(numPaths);
  let ruinBreachCount = 0;

  // Decide how many sample paths to retain for charting
  const samplePathCount = Math.min(50, numPaths);
  const sampleStride = Math.max(1, Math.floor(numPaths / samplePathCount));
  const samplePaths: { pathIndex: number; points: number[] }[] = [];

  const getGaussian = (pathIdx: number, stepIdx: number): number => {
    if (useQuasiSobol) {
      return getSobolGaussian(pathIdx, stepIdx, seedShift);
    }
    return sampler.nextGaussian();
  };

  if (useAntitheticVariates) {
    let p = 0;
    while (p < numPaths) {
      const hasPair = p + 1 < numPaths;
      let priceA = initialPrice;
      let priceB = initialPrice;
      let peakA = initialPrice;
      let peakB = initialPrice;
      let maxDdA = 0;
      let maxDdB = 0;
      let breachedRuinA = false;
      let breachedRuinB = false;

      let varA = (sigma * sigma) / 252;
      let varB = (sigma * sigma) / 252;

      const recordA = p % sampleStride === 0 && samplePaths.length < samplePathCount;
      const trajA: number[] = recordA ? [initialPrice] : [];

      const recordB = hasPair && (p + 1) % sampleStride === 0 && samplePaths.length < samplePathCount;
      const trajB: number[] = recordB ? [initialPrice] : [];

      for (let t = 0; t < totalSteps; t++) {
        let volA = sigma;
        let volB = sigma;
        if (enableGARCH) {
          volA = Math.sqrt(Math.max(1e-8, varA * 252));
          volB = Math.sqrt(Math.max(1e-8, varB * 252));
        }

        const z = getGaussian(p, t);
        const zA = z;
        const zB = -z;

        let dLogSA = (mu - jumpCompensator - 0.5 * volA * volA) * dt + volA * sqrtDt * zA;
        let dLogSB = (mu - jumpCompensator - 0.5 * volB * volB) * dt + volB * sqrtDt * zB;

        if (enableJumpDiffusion) {
          const jumpCount = sampler.nextPoisson(jumpIntensity * dt);
          for (let j = 0; j < jumpCount; j++) {
            const jumpZ = sampler.nextGaussian();
            dLogSA += jumpMean + jumpStdDev * jumpZ;
            dLogSB += jumpMean - jumpStdDev * jumpZ;
          }
        }

        priceA = Math.max(0.0001, priceA * Math.exp(dLogSA));
        if (recordA) trajA.push(priceA);

        if (priceA > peakA) {
          peakA = priceA;
        } else {
          const dd = (peakA - priceA) / peakA;
          if (dd > maxDdA) maxDdA = dd;
        }
        if (ruinThreshold > 0 && priceA <= ruinThreshold) breachedRuinA = true;

        if (enableGARCH) {
          const shockA = volA * sqrtDt * zA;
          varA = garchOmega + garchAlpha * (shockA * shockA) + garchBeta * varA;
        }

        if (hasPair) {
          priceB = Math.max(0.0001, priceB * Math.exp(dLogSB));
          if (recordB) trajB.push(priceB);

          if (priceB > peakB) {
            peakB = priceB;
          } else {
            const dd = (peakB - priceB) / peakB;
            if (dd > maxDdB) maxDdB = dd;
          }
          if (ruinThreshold > 0 && priceB <= ruinThreshold) breachedRuinB = true;

          if (enableGARCH) {
            const shockB = volB * sqrtDt * zB;
            varB = garchOmega + garchAlpha * (shockB * shockB) + garchBeta * varB;
          }
        }
      }

      terminalPrices[p] = priceA;
      pathMaxDrawdowns[p] = maxDdA;
      if (breachedRuinA) ruinBreachCount++;
      if (recordA) samplePaths.push({ pathIndex: p, points: trajA });

      if (hasPair) {
        terminalPrices[p + 1] = priceB;
        pathMaxDrawdowns[p + 1] = maxDdB;
        if (breachedRuinB) ruinBreachCount++;
        if (recordB) samplePaths.push({ pathIndex: p + 1, points: trajB });
      }

      p += 2;
    }
  } else {
    for (let p = 0; p < numPaths; p++) {
      let currentPrice = initialPrice;
      let peakPrice = initialPrice;
      let maxDd = 0;
      let breachedRuin = false;

      let currentVariance = (sigma * sigma) / 252;

      const recordThisPath = p % sampleStride === 0 && samplePaths.length < samplePathCount;
      const pathTrajectory: number[] = recordThisPath ? [initialPrice] : [];

      for (let t = 0; t < totalSteps; t++) {
        let currentVol = sigma;
        if (enableGARCH) {
          currentVol = Math.sqrt(Math.max(1e-8, currentVariance * 252));
        }

        const z = getGaussian(p, t);
        let dLogS = (mu - jumpCompensator - 0.5 * currentVol * currentVol) * dt + currentVol * sqrtDt * z;

        if (enableJumpDiffusion) {
          const jumpCount = sampler.nextPoisson(jumpIntensity * dt);
          for (let j = 0; j < jumpCount; j++) {
            const jumpZ = sampler.nextGaussian();
            dLogS += jumpMean + jumpStdDev * jumpZ;
          }
        }

        currentPrice = Math.max(0.0001, currentPrice * Math.exp(dLogS));

        if (recordThisPath) {
          pathTrajectory.push(currentPrice);
        }

        if (currentPrice > peakPrice) {
          peakPrice = currentPrice;
        } else {
          const dd = (peakPrice - currentPrice) / peakPrice;
          if (dd > maxDd) maxDd = dd;
        }

        if (ruinThreshold > 0 && currentPrice <= ruinThreshold) {
          breachedRuin = true;
        }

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
  }

  // Calculate Distribution Statistics via native Float64Array sort
  terminalPrices.sort();
  pathMaxDrawdowns.sort();

  const getPercentile = (arr: Float64Array, pct: number): number => {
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
  for (let i = 0; i < numPaths; i++) sumTerminal += terminalPrices[i];
  const meanTerminalPrice = sumTerminal / numPaths;
  const medianTerminalPrice = percentiles[50];

  // Value-at-Risk calculations (dollar loss from initialPrice)
  const priceP05 = percentiles[5];
  const priceP01 = percentiles[1];
  const var95 = Math.max(0, initialPrice - priceP05);
  const var99 = Math.max(0, initialPrice - priceP01);

  // Conditional Value-at-Risk / Expected Shortfall (linear scan over sorted array)
  let sumTail95 = 0;
  let countTail95 = 0;
  let sumTail99 = 0;
  let countTail99 = 0;

  for (let i = 0; i < numPaths; i++) {
    const pVal = terminalPrices[i];
    if (pVal <= priceP05) {
      sumTail95 += pVal;
      countTail95++;
    }
    if (pVal <= priceP01) {
      sumTail99 += pVal;
      countTail99++;
    }
    if (pVal > priceP05) break;
  }

  const meanTail95 = countTail95 > 0 ? sumTail95 / countTail95 : priceP05;
  const meanTail99 = countTail99 > 0 ? sumTail99 / countTail99 : priceP01;

  const cvar95 = Math.max(0, initialPrice - meanTail95);
  const cvar99 = Math.max(0, initialPrice - meanTail99);

  let sumMaxDd = 0;
  for (let i = 0; i < numPaths; i++) sumMaxDd += pathMaxDrawdowns[i];
  const meanMaxDrawdown = sumMaxDd / numPaths;
  const worstMaxDrawdown = pathMaxDrawdowns[numPaths - 1];

  const totalYears = timeHorizonDays / 252;
  const expectedReturnAnnual = totalYears > 0
    ? (meanTerminalPrice / initialPrice) ** (1 / totalYears) - 1
    : 0;

  return {
    initialPrice,
    terminalPrices: Array.from(terminalPrices),
    meanTerminalPrice,
    medianTerminalPrice,
    minTerminalPrice: terminalPrices[0],
    maxTerminalPrice: terminalPrices[numPaths - 1],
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

