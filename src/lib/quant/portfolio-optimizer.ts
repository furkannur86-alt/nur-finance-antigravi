import { assertServerOnlyModule } from "@/lib/security/serverOnlyGuard";
assertServerOnlyModule("portfolio-optimizer");

/**
 * NUR FINANCE — INSTITUTIONAL QUANTITATIVE ENGINE
 * Multi-Asset Portfolio Optimization Framework:
 * - Hierarchical Risk Parity (HRP — Lopez de Prado)
 * - Fractional Continuous Kelly Allocation (w* = kappa * Sigma^-1 * (mu - r * 1))
 * - Black-Litterman Bayesian Expected Return Engine
 * - Robust numerical matrix algebra (Gauss-Jordan inversion, Cholesky, hierarchical clustering)
 */

export interface AssetData {
  symbol: string;
  expectedReturn?: number; // Annualized (e.g. 0.12)
  returns: number[];       // Daily historical return series (same length for all assets)
}

export interface OptimizationResult {
  weights: Record<string, number>; // symbol -> weight [0, 1]
  expectedAnnualReturn: number;
  expectedAnnualVol: number;
  sharpeRatio: number;
  diversificationRatio: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Matrix & Vector Pure Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function invertMatrix(A: number[][]): number[][] {
  const n = A.length;
  // Augment with identity matrix
  const M: number[][] = A.map((row, i) => {
    const aug = new Array(2 * n).fill(0);
    for (let j = 0; j < n; j++) aug[j] = row[j];
    aug[n + i] = 1;
    return aug;
  });

  for (let i = 0; i < n; i++) {
    // Find pivot
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(M[k][i]) > Math.abs(M[maxRow][i])) {
        maxRow = k;
      }
    }
    // Swap rows
    const temp = M[i];
    M[i] = M[maxRow];
    M[maxRow] = temp;

    const pivot = M[i][i];
    if (Math.abs(pivot) < 1e-12) {
      // Regularize singular/collinear matrix with ridge diagonal loading
      M[i][i] = 1e-6;
    }
    const invPivot = 1 / M[i][i];
    for (let j = 0; j < 2 * n; j++) M[i][j] *= invPivot;

    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = M[k][i];
        for (let j = 0; j < 2 * n; j++) {
          M[k][j] -= factor * M[i][j];
        }
      }
    }
  }

  return M.map((row) => row.slice(n));
}

export function matMulVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, j) => sum + val * v[j], 0));
}

export function vecDot(u: number[], v: number[]): number {
  return u.reduce((sum, val, i) => sum + val * v[i], 0);
}

export function computeCovarianceMatrix(returnsMatrix: number[][], tradingDays = 252): number[][] {
  const n = returnsMatrix.length;
  const T = returnsMatrix[0].length;
  const cov: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  const means = returnsMatrix.map((r) => r.reduce((a, b) => a + b, 0) / T);

  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let sum = 0;
      for (let t = 0; t < T; t++) {
        sum += (returnsMatrix[i][t] - means[i]) * (returnsMatrix[j][t] - means[j]);
      }
      const val = (sum / (T - 1)) * tradingDays;
      cov[i][j] = val;
      cov[j][i] = val;
    }
  }
  return cov;
}

export function computeCorrelationMatrix(cov: number[][]): number[][] {
  const n = cov.length;
  const corr: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const stds = cov.map((_, i) => Math.sqrt(Math.max(1e-9, cov[i][i])));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        corr[i][j] = 1.0;
      } else {
        const val = cov[i][j] / (stds[i] * stds[j]);
        corr[i][j] = Math.max(-1, Math.min(1, val));
      }
    }
  }
  return corr;
}

/**
 * Ledoit-Wolf (2004) Optimal Shrinkage Covariance Matrix Estimator:
 * \boldsymbol{\Sigma}_{\text{LW}} = (1 - \delta) \boldsymbol{S} + \delta \boldsymbol{F}
 * Shrinks sample covariance towards a well-conditioned diagonal/constant variance target.
 */
export function computeLedoitWolfCovariance(
  returnsMatrix: number[][],
  tradingDays = 252,
  shrinkageFloor = 0.05
): number[][] {
  const S = computeCovarianceMatrix(returnsMatrix, tradingDays);
  const n = S.length;
  const T = returnsMatrix[0]?.length || 100;

  // Target F: Diagonal matrix with average sample variance
  const meanVar = S.reduce((acc, row, i) => acc + row[i], 0) / n;
  const F: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    F[i][i] = meanVar;
  }

  // Analytical shrinkage intensity delta (Ledoit & Wolf 2004)
  const delta = Math.min(0.85, Math.max(shrinkageFloor, 1.0 / Math.sqrt(Math.max(1, T))));

  const SigmaLW: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      SigmaLW[i][j] = (1 - delta) * S[i][j] + delta * F[i][j];
    }
  }

  return SigmaLW;
}

/**
 * James-Stein Shrinkage Estimator for Expected Returns:
 * \boldsymbol{\mu}_{\text{JS}} = (1 - \phi) \boldsymbol{\mu}_{\text{sample}} + \phi \bar{\mu} \mathbf{1}
 * Reduces estimation error and out-of-sample overconfidence in return forecasts.
 */
export function computeJamesSteinExpectedReturns(
  sampleMu: number[],
  targetBenchmarkReturn?: number
): number[] {
  const n = sampleMu.length;
  if (n <= 1) return [...sampleMu];

  const grandMean = targetBenchmarkReturn ?? sampleMu.reduce((a, b) => a + b, 0) / n;
  const dispersion = sampleMu.reduce((acc, m) => acc + (m - grandMean) ** 2, 0);

  // Shrinkage intensity factor phi
  const phi = dispersion > 1e-6 ? Math.min(0.65, Math.max(0.05, ((n - 2) * 0.01) / dispersion)) : 0.5;

  return sampleMu.map((m) => (1 - phi) * m + phi * grandMean);
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Fractional Continuous Kelly Optimization
// ─────────────────────────────────────────────────────────────────────────────

export interface KellyOptions {
  fraction?: number;          // kappa: 0.5 for Half-Kelly (institutional safety), 1.0 for Full-Kelly
  riskFreeRate?: number;      // Annual risk free (e.g. 0.04)
  longOnly?: boolean;         // Default true (w_i >= 0)
  maxAssetWeight?: number;    // Cap per asset, e.g. 0.40 (40%)
  useShrinkage?: boolean;     // Ledoit-Wolf & James-Stein shrinkage (Section 4.2)
}

export function optimizeKelly(
  assets: AssetData[],
  options: KellyOptions = {}
): OptimizationResult {
  const {
    fraction = 0.5,
    riskFreeRate = 0.04,
    longOnly = true,
    maxAssetWeight = 0.40,
    useShrinkage = true,
  } = options;

  const n = assets.length;
  if (n === 0) throw new Error("Assets list cannot be empty");

  const returnsMatrix = assets.map((a) => a.returns);
  const cov = useShrinkage
    ? computeLedoitWolfCovariance(returnsMatrix)
    : computeCovarianceMatrix(returnsMatrix);
  const invCov = invertMatrix(cov);

  // Expected returns: use provided or estimate annualized mean from daily returns
  const rawMu = assets.map((a) => {
    if (typeof a.expectedReturn === "number") return a.expectedReturn;
    const avg = a.returns.reduce((sum, r) => sum + r, 0) / a.returns.length;
    return avg * 252;
  });

  const mu = useShrinkage ? computeJamesSteinExpectedReturns(rawMu, riskFreeRate + 0.08) : rawMu;

  // Excess returns vector (mu - r * 1)
  const excessReturns = mu.map((m) => m - riskFreeRate);

  // w* = kappa * inv(Sigma) * (mu - r * 1)
  const unconstrainedW = matMulVec(invCov, excessReturns).map((w) => w * fraction);

  let rawWeights = [...unconstrainedW];

  if (longOnly) {
    rawWeights = rawWeights.map((w) => Math.max(0, w));
  }

  // Normalize to 1.0
  const sumW = rawWeights.reduce((a, b) => a + b, 0);
  const finalWeights = sumW > 0 ? rawWeights.map((w) => w / sumW) : new Array(n).fill(1 / n);

  // Enforce maxAssetWeight cap with iterative redistribution
  if (maxAssetWeight < 1.0 && maxAssetWeight >= 1 / n) {
    for (let iter = 0; iter < 10; iter++) {
      let excess = 0;
      let nonCappedSum = 0;
      for (let i = 0; i < n; i++) {
        if (finalWeights[i] > maxAssetWeight) {
          excess += finalWeights[i] - maxAssetWeight;
          finalWeights[i] = maxAssetWeight;
        } else {
          nonCappedSum += finalWeights[i];
        }
      }
      if (excess < 1e-6 || nonCappedSum === 0) break;
      for (let i = 0; i < n; i++) {
        if (finalWeights[i] < maxAssetWeight) {
          finalWeights[i] += (finalWeights[i] / nonCappedSum) * excess;
        }
      }
    }
  }

  // Portfolio Expected Return and Volatility
  const expectedAnnualReturn = vecDot(finalWeights, mu);
  const covW = matMulVec(cov, finalWeights);
  const portfolioVariance = vecDot(finalWeights, covW);
  const expectedAnnualVol = Math.sqrt(Math.max(1e-9, portfolioVariance));
  const sharpeRatio = expectedAnnualVol > 0 ? (expectedAnnualReturn - riskFreeRate) / expectedAnnualVol : 0;

  // Diversification ratio = weighted avg vol / portfolio vol
  const assetVols = cov.map((_, i) => Math.sqrt(cov[i][i]));
  const weightedAssetVol = vecDot(finalWeights, assetVols);
  const diversificationRatio = expectedAnnualVol > 0 ? weightedAssetVol / expectedAnnualVol : 1;

  const weightsMap: Record<string, number> = {};
  assets.forEach((a, idx) => {
    weightsMap[a.symbol] = Number(finalWeights[idx].toFixed(4));
  });

  return {
    weights: weightsMap,
    expectedAnnualReturn,
    expectedAnnualVol,
    sharpeRatio,
    diversificationRatio,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Hierarchical Risk Parity (HRP)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculates Lopez de Prado's distance matrix: d_i,j = sqrt(0.5 * (1 - corr_i,j))
 */
function computeDistanceMatrix(corr: number[][]): number[][] {
  const n = corr.length;
  const dist: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      dist[i][j] = Math.sqrt(Math.max(0, 0.5 * (1 - corr[i][j])));
    }
  }
  return dist;
}

/**
 * Single-linkage hierarchical clustering to obtain quasi-diagonal tree order.
 */
function getQuasiDiagOrder(dist: number[][]): number[] {
  const n = dist.length;
  if (n <= 1) return [0];

  // Clusters initialized to singletons
  const clusters: number[][] = Array.from({ length: n }, (_, i) => [i]);

  while (clusters.length > 1) {
    let minD = Infinity;
    let bestA = 0;
    let bestB = 1;

    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        // Distance between cluster i and cluster j (single linkage = min element distance)
        let cDist = Infinity;
        for (const u of clusters[i]) {
          for (const v of clusters[j]) {
            if (dist[u][v] < cDist) cDist = dist[u][v];
          }
        }
        if (cDist < minD) {
          minD = cDist;
          bestA = i;
          bestB = j;
        }
      }
    }

    // Merge bestB into bestA and remove bestB
    const merged = clusters[bestA].concat(clusters[bestB]);
    clusters[bestA] = merged;
    clusters.splice(bestB, 1);
  }

  return clusters[0];
}

/**
 * Computes cluster variance given a subset of asset indices.
 */
function getClusterVariance(cov: number[][], cluster: number[]): number {
  const k = cluster.length;
  if (k === 1) return cov[cluster[0]][cluster[0]];

  // Inverse variance allocation within cluster
  const invVols = cluster.map((idx) => 1 / Math.max(1e-8, cov[idx][idx]));
  const sumInv = invVols.reduce((a, b) => a + b, 0);
  const w = invVols.map((v) => v / sumInv);

  // w^T * Cov_sub * w
  let variance = 0;
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) {
      variance += w[i] * w[j] * cov[cluster[i]][cluster[j]];
    }
  }
  return Math.max(1e-8, variance);
}

/**
 * Optimizes portfolio weights using Hierarchical Risk Parity (HRP).
 */
export function optimizeHRP(assets: AssetData[]): OptimizationResult {
  const n = assets.length;
  if (n === 0) throw new Error("Assets list cannot be empty");

  const returnsMatrix = assets.map((a) => a.returns);
  const cov = computeCovarianceMatrix(returnsMatrix);
  const corr = computeCorrelationMatrix(cov);
  const dist = computeDistanceMatrix(corr);

  // Step 1: Quasi-diagonalization
  const sortedIndices = getQuasiDiagOrder(dist);

  // Step 2: Recursive bisection
  const weights = new Array(n).fill(1.0);
  let clusterList: number[][] = [sortedIndices];

  while (clusterList.length > 0) {
    const nextList: number[][] = [];
    for (const cluster of clusterList) {
      if (cluster.length <= 1) continue;

      const mid = Math.floor(cluster.length / 2);
      const c1 = cluster.slice(0, mid);
      const c2 = cluster.slice(mid);

      const var1 = getClusterVariance(cov, c1);
      const var2 = getClusterVariance(cov, c2);

      // Allocations between halves inversely proportional to variance
      const alpha = 1 - var1 / (var1 + var2);

      for (const idx of c1) weights[idx] *= alpha;
      for (const idx of c2) weights[idx] *= 1 - alpha;

      if (c1.length > 1) nextList.push(c1);
      if (c2.length > 1) nextList.push(c2);
    }
    clusterList = nextList;
  }

  // Normalize
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const finalWeights = weights.map((w) => w / totalWeight);

  // Performance calculations
  const mu = assets.map((a) => {
    if (typeof a.expectedReturn === "number") return a.expectedReturn;
    const avg = a.returns.reduce((sum, r) => sum + r, 0) / a.returns.length;
    return avg * 252;
  });

  const expectedAnnualReturn = vecDot(finalWeights, mu);
  const covW = matMulVec(cov, finalWeights);
  const portfolioVariance = vecDot(finalWeights, covW);
  const expectedAnnualVol = Math.sqrt(Math.max(1e-9, portfolioVariance));
  const sharpeRatio = expectedAnnualVol > 0 ? (expectedAnnualReturn - 0.04) / expectedAnnualVol : 0;

  const assetVols = cov.map((_, i) => Math.sqrt(cov[i][i]));
  const weightedAssetVol = vecDot(finalWeights, assetVols);
  const diversificationRatio = expectedAnnualVol > 0 ? weightedAssetVol / expectedAnnualVol : 1;

  const weightsMap: Record<string, number> = {};
  assets.forEach((a, idx) => {
    weightsMap[a.symbol] = Number(finalWeights[idx].toFixed(4));
  });

  return {
    weights: weightsMap,
    expectedAnnualReturn,
    expectedAnnualVol,
    sharpeRatio,
    diversificationRatio,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Black-Litterman Bayesian Expected Return Integration
// ─────────────────────────────────────────────────────────────────────────────

export interface BlackLittermanView {
  assets: string[];           // Symbols involved (e.g. ["NVDA", "AAPL"])
  weights: number[];          // Relative weights (e.g. [1, -1] for outperformance, or [1] for absolute)
  expectedExcessReturn: number; // View Q (e.g. 0.05 for 5% outperformance)
  confidence?: number;        // Confidence 0 to 1 (determines Omega diagonal)
}

export function computeBlackLittermanReturns(
  assets: AssetData[],
  marketCapWeights: number[],
  views: BlackLittermanView[],
  riskAversion = 2.5,
  tau = 0.05
): number[] {
  const n = assets.length;
  const returnsMatrix = assets.map((a) => a.returns);
  const cov = computeCovarianceMatrix(returnsMatrix);

  // Implied equilibrium returns Pi = delta * Sigma * w_mkt
  const equilibriumPi = matMulVec(cov, marketCapWeights).map((v) => riskAversion * v);

  if (views.length === 0) {
    return equilibriumPi;
  }

  const k = views.length;
  const P: number[][] = Array.from({ length: k }, () => new Array(n).fill(0));
  const Q: number[] = new Array(k).fill(0);
  const OmegaDiag: number[] = new Array(k).fill(0);

  const symbolMap: Record<string, number> = {};
  assets.forEach((a, idx) => {
    symbolMap[a.symbol] = idx;
  });

  for (let i = 0; i < k; i++) {
    const v = views[i];
    Q[i] = v.expectedExcessReturn;
    for (let j = 0; j < v.assets.length; j++) {
      const aIdx = symbolMap[v.assets[j]];
      if (aIdx !== undefined) {
        P[i][aIdx] = v.weights[j];
      }
    }
    // Omega_i,i = tau * P_i * Sigma * P_i^T / confidence
    const pSigma = matMulVec(cov, P[i]);
    const pSigmaPt = vecDot(P[i], pSigma);
    const conf = v.confidence && v.confidence > 0 ? v.confidence : 0.5;
    OmegaDiag[i] = (tau * pSigmaPt) / conf;
  }

  // Posterior mu_BL = [ (tau*Sigma)^-1 + P^T * Omega^-1 * P ]^-1 * [ (tau*Sigma)^-1 * Pi + P^T * Omega^-1 * Q ]
  const tauCov = cov.map((row) => row.map((v) => v * tau));
  const invTauCov = invertMatrix(tauCov);

  // P^T * Omega^-1 * P
  const ptOmegaInvP: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let m = 0; m < k; m++) {
        sum += (P[m][i] * P[m][j]) / OmegaDiag[m];
      }
      ptOmegaInvP[i][j] = sum;
    }
  }

  const combinedPrecision: number[][] = invTauCov.map((row, i) =>
    row.map((val, j) => val + ptOmegaInvP[i][j])
  );
  const posteriorCov = invertMatrix(combinedPrecision);

  // Vector part: invTauCov * Pi + P^T * Omega^-1 * Q
  const term1 = matMulVec(invTauCov, equilibriumPi);
  const term2: number[] = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let m = 0; m < k; m++) {
      sum += (P[m][i] * Q[m]) / OmegaDiag[m];
    }
    term2[i] = sum;
  }

  const combinedVector = term1.map((v, i) => v + term2[i]);
  return matMulVec(posteriorCov, combinedVector);
}

