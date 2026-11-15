/**
 * NUR Finance — Portfolio Attribution & Risk Suite
 * Bloomberg PORT equivalent: Brinson-Hood-Beebower attribution,
 * parametric + Monte Carlo VaR, factor exposure, what-if scenarios.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PortfolioHolding {
  symbol: string;
  name: string;
  sector: string;
  country: string;
  weight: number;
  returnPct: number;
  benchmarkWeight: number;
  benchmarkReturn: number;
}

export interface BrinsonAttribution {
  sector: string;
  allocationEffect: number;
  selectionEffect: number;
  interactionEffect: number;
  totalEffect: number;
}

export interface PortfolioRiskMetrics {
  portfolioReturn: number;
  benchmarkReturn: number;
  activeReturn: number;
  trackingError: number;
  informationRatio: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  var95: number;
  cvar95: number;
  beta: number;
  volatility: number;
}

export interface FactorExposure {
  factor: string;
  exposure: number;
  contribution: number;
}

export type BenchmarkId =
  | "SPX"
  | "DAX"
  | "BIST100"
  | "MSCI_EM"
  | "MSCI_WORLD"
  | "NIKKEI"
  | "FTSE100";

export interface MonteCarloVaRResult {
  var95: number;
  var99: number;
  cvar95: number;
}

export interface ShockScenario {
  factor: string;
  changePct: number;
}

// ─── Mock Benchmark Data ─────────────────────────────────────────────────────

const SPX_SECTORS: PortfolioHolding[] = [
  { symbol: "XLK", name: "Information Technology", sector: "Technology", country: "US", weight: 0.295, returnPct: 4.2, benchmarkWeight: 0.295, benchmarkReturn: 4.2 },
  { symbol: "XLF", name: "Financials", sector: "Financials", country: "US", weight: 0.132, returnPct: 2.8, benchmarkWeight: 0.132, benchmarkReturn: 2.8 },
  { symbol: "XLV", name: "Health Care", sector: "Health Care", country: "US", weight: 0.122, returnPct: 1.5, benchmarkWeight: 0.122, benchmarkReturn: 1.5 },
  { symbol: "XLY", name: "Consumer Discretionary", sector: "Consumer Discretionary", country: "US", weight: 0.105, returnPct: 3.1, benchmarkWeight: 0.105, benchmarkReturn: 3.1 },
  { symbol: "XLC", name: "Communication Services", sector: "Communication Services", country: "US", weight: 0.089, returnPct: 3.8, benchmarkWeight: 0.089, benchmarkReturn: 3.8 },
  { symbol: "XLI", name: "Industrials", sector: "Industrials", country: "US", weight: 0.086, returnPct: 2.1, benchmarkWeight: 0.086, benchmarkReturn: 2.1 },
  { symbol: "XLP", name: "Consumer Staples", sector: "Consumer Staples", country: "US", weight: 0.060, returnPct: 0.8, benchmarkWeight: 0.060, benchmarkReturn: 0.8 },
  { symbol: "XLE", name: "Energy", sector: "Energy", country: "US", weight: 0.037, returnPct: -1.2, benchmarkWeight: 0.037, benchmarkReturn: -1.2 },
  { symbol: "XLRE", name: "Real Estate", sector: "Real Estate", country: "US", weight: 0.024, returnPct: 1.0, benchmarkWeight: 0.024, benchmarkReturn: 1.0 },
  { symbol: "XLU", name: "Utilities", sector: "Utilities", country: "US", weight: 0.025, returnPct: 0.6, benchmarkWeight: 0.025, benchmarkReturn: 0.6 },
  { symbol: "XLB", name: "Materials", sector: "Materials", country: "US", weight: 0.025, returnPct: 1.4, benchmarkWeight: 0.025, benchmarkReturn: 1.4 },
];

const DAX_SECTORS: PortfolioHolding[] = [
  { symbol: "DAX-IND", name: "Industrials", sector: "Industrials", country: "DE", weight: 0.22, returnPct: 1.8, benchmarkWeight: 0.22, benchmarkReturn: 1.8 },
  { symbol: "DAX-FIN", name: "Financials", sector: "Financials", country: "DE", weight: 0.18, returnPct: 2.5, benchmarkWeight: 0.18, benchmarkReturn: 2.5 },
  { symbol: "DAX-TECH", name: "Technology", sector: "Technology", country: "DE", weight: 0.16, returnPct: 3.4, benchmarkWeight: 0.16, benchmarkReturn: 3.4 },
  { symbol: "DAX-HC", name: "Health Care", sector: "Health Care", country: "DE", weight: 0.14, returnPct: 1.2, benchmarkWeight: 0.14, benchmarkReturn: 1.2 },
  { symbol: "DAX-CD", name: "Consumer Discretionary", sector: "Consumer Discretionary", country: "DE", weight: 0.12, returnPct: 2.0, benchmarkWeight: 0.12, benchmarkReturn: 2.0 },
  { symbol: "DAX-MAT", name: "Materials", sector: "Materials", country: "DE", weight: 0.08, returnPct: 0.9, benchmarkWeight: 0.08, benchmarkReturn: 0.9 },
  { symbol: "DAX-UTL", name: "Utilities", sector: "Utilities", country: "DE", weight: 0.05, returnPct: 0.4, benchmarkWeight: 0.05, benchmarkReturn: 0.4 },
  { symbol: "DAX-RE", name: "Real Estate", sector: "Real Estate", country: "DE", weight: 0.05, returnPct: -0.3, benchmarkWeight: 0.05, benchmarkReturn: -0.3 },
];

const BIST100_SECTORS: PortfolioHolding[] = [
  { symbol: "BIST-FIN", name: "Bankacılık & Finans", sector: "Financials", country: "TR", weight: 0.34, returnPct: 3.2, benchmarkWeight: 0.34, benchmarkReturn: 3.2 },
  { symbol: "BIST-IND", name: "Sanayi", sector: "Industrials", country: "TR", weight: 0.18, returnPct: 1.9, benchmarkWeight: 0.18, benchmarkReturn: 1.9 },
  { symbol: "BIST-MTL", name: "Demir Çelik & Metal", sector: "Materials", country: "TR", weight: 0.12, returnPct: 2.5, benchmarkWeight: 0.12, benchmarkReturn: 2.5 },
  { symbol: "BIST-ENR", name: "Enerji", sector: "Energy", country: "TR", weight: 0.10, returnPct: 1.1, benchmarkWeight: 0.10, benchmarkReturn: 1.1 },
  { symbol: "BIST-HLD", name: "Holding", sector: "Conglomerates", country: "TR", weight: 0.10, returnPct: 2.8, benchmarkWeight: 0.10, benchmarkReturn: 2.8 },
  { symbol: "BIST-TEL", name: "Telekomünikasyon", sector: "Communication Services", country: "TR", weight: 0.08, returnPct: 0.7, benchmarkWeight: 0.08, benchmarkReturn: 0.7 },
  { symbol: "BIST-CS", name: "Tüketim", sector: "Consumer Staples", country: "TR", weight: 0.08, returnPct: 1.4, benchmarkWeight: 0.08, benchmarkReturn: 1.4 },
];

const BENCHMARK_MAP: Record<BenchmarkId, PortfolioHolding[]> = {
  SPX: SPX_SECTORS,
  DAX: DAX_SECTORS,
  BIST100: BIST100_SECTORS,
  MSCI_EM: SPX_SECTORS.map((h) => ({ ...h, country: "EM", weight: h.weight * 0.9, benchmarkWeight: h.weight * 0.9 })),
  MSCI_WORLD: SPX_SECTORS.map((h) => ({ ...h, country: "Global", weight: h.weight * 0.95, benchmarkWeight: h.weight * 0.95 })),
  NIKKEI: DAX_SECTORS.map((h) => ({ ...h, country: "JP" })),
  FTSE100: DAX_SECTORS.map((h) => ({ ...h, country: "GB" })),
};

// ─── Statistics Helpers ──────────────────────────────────────────────────────

function mean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function stddev(arr: number[]): number {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  const variance = arr.reduce((s, v) => s + (v - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(variance);
}

function downsideDeviation(arr: number[], threshold: number = 0): number {
  if (arr.length < 2) return 0;
  const downside = arr.filter((v) => v < threshold).map((v) => (v - threshold) ** 2);
  if (downside.length === 0) return 0;
  return Math.sqrt(downside.reduce((s, v) => s + v, 0) / arr.length);
}

function covariance(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 2) return 0;
  const ma = mean(a.slice(0, n));
  const mb = mean(b.slice(0, n));
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += (a[i] - ma) * (b[i] - mb);
  }
  return sum / (n - 1);
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

// Seeded PRNG for deterministic Monte Carlo
function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boxMullerFromRng(rng: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ─── Core Functions ──────────────────────────────────────────────────────────

export function calculateBrinsonAttribution(
  holdings: PortfolioHolding[],
): BrinsonAttribution[] {
  const sectorMap = new Map<
    string,
    { wp: number; wb: number; rp: number; rb: number; count: number }
  >();

  for (const h of holdings) {
    const existing = sectorMap.get(h.sector);
    if (existing) {
      existing.wp += h.weight;
      existing.wb += h.benchmarkWeight;
      existing.rp += h.weight * h.returnPct;
      existing.rb += h.benchmarkWeight * h.benchmarkReturn;
      existing.count++;
    } else {
      sectorMap.set(h.sector, {
        wp: h.weight,
        wb: h.benchmarkWeight,
        rp: h.weight * h.returnPct,
        rb: h.benchmarkWeight * h.benchmarkReturn,
        count: 1,
      });
    }
  }

  const totalBenchmarkReturn = Array.from(sectorMap.values()).reduce(
    (s, v) => s + v.rb,
    0,
  );

  const attributions: BrinsonAttribution[] = [];

  for (const [sector, data] of sectorMap) {
    const wp = data.wp;
    const wb = data.wb;
    const rp = wp > 0 ? data.rp / wp : 0;
    const rb = wb > 0 ? data.rb / wb : 0;

    const allocation = (wp - wb) * (rb - totalBenchmarkReturn);
    const selection = wb * (rp - rb);
    const interaction = (wp - wb) * (rp - rb);

    attributions.push({
      sector,
      allocationEffect: Number(allocation.toFixed(4)),
      selectionEffect: Number(selection.toFixed(4)),
      interactionEffect: Number(interaction.toFixed(4)),
      totalEffect: Number((allocation + selection + interaction).toFixed(4)),
    });
  }

  return attributions.sort((a, b) => Math.abs(b.totalEffect) - Math.abs(a.totalEffect));
}

export function calculateRiskMetrics(
  returns: number[],
  benchmarkReturns: number[],
  riskFreeRate: number = 0.04,
): PortfolioRiskMetrics {
  const n = Math.min(returns.length, benchmarkReturns.length);
  const pr = returns.slice(0, n);
  const br = benchmarkReturns.slice(0, n);

  const portReturn = mean(pr);
  const benchReturn = mean(br);
  const activeReturn = portReturn - benchReturn;

  const activeReturns = pr.map((r, i) => r - br[i]);
  const trackingError = stddev(activeReturns);

  const vol = stddev(pr);
  const benchVol = stddev(br);

  const informationRatio = trackingError > 0 ? activeReturn / trackingError : 0;
  const annualizedExcess = portReturn - riskFreeRate / 252;
  const sharpeRatio = vol > 0 ? annualizedExcess / vol : 0;

  const dd = downsideDeviation(pr, riskFreeRate / 252);
  const sortinoRatio = dd > 0 ? annualizedExcess / dd : 0;

  let peak = 0;
  let maxDD = 0;
  let cumulative = 0;
  for (const r of pr) {
    cumulative += r;
    if (cumulative > peak) peak = cumulative;
    const drawdown = peak - cumulative;
    if (drawdown > maxDD) maxDD = drawdown;
  }

  const sorted = [...pr].sort((a, b) => a - b);
  const var95 = sorted.length > 0 ? -percentile(sorted, 5) : 0;
  const tail = sorted.filter((v) => v <= -var95);
  const cvar95 = tail.length > 0 ? -mean(tail) : var95;

  const cov = covariance(pr, br);
  const benchVar = benchVol ** 2;
  const beta = benchVar > 0 ? cov / benchVar : 1;

  return {
    portfolioReturn: Number(portReturn.toFixed(6)),
    benchmarkReturn: Number(benchReturn.toFixed(6)),
    activeReturn: Number(activeReturn.toFixed(6)),
    trackingError: Number(trackingError.toFixed(6)),
    informationRatio: Number(informationRatio.toFixed(4)),
    sharpeRatio: Number(sharpeRatio.toFixed(4)),
    sortinoRatio: Number(sortinoRatio.toFixed(4)),
    maxDrawdown: Number(maxDD.toFixed(6)),
    var95: Number(var95.toFixed(6)),
    cvar95: Number(cvar95.toFixed(6)),
    beta: Number(beta.toFixed(4)),
    volatility: Number(vol.toFixed(6)),
  };
}

export function calculateFactorExposures(
  holdings: PortfolioHolding[],
): FactorExposure[] {
  const factors = ["momentum", "value", "quality", "size", "volatility"];

  const sectorFactorMap: Record<string, Record<string, number>> = {
    Technology: { momentum: 0.8, value: -0.3, quality: 0.6, size: -0.2, volatility: 0.4 },
    Financials: { momentum: 0.1, value: 0.5, quality: 0.2, size: 0.3, volatility: 0.3 },
    "Health Care": { momentum: 0.3, value: 0.1, quality: 0.7, size: -0.1, volatility: -0.2 },
    "Consumer Discretionary": { momentum: 0.5, value: -0.1, quality: 0.3, size: 0.1, volatility: 0.2 },
    "Communication Services": { momentum: 0.6, value: -0.2, quality: 0.4, size: -0.3, volatility: 0.3 },
    Industrials: { momentum: 0.2, value: 0.3, quality: 0.4, size: 0.2, volatility: 0.1 },
    "Consumer Staples": { momentum: -0.3, value: 0.4, quality: 0.5, size: 0.0, volatility: -0.4 },
    Energy: { momentum: -0.1, value: 0.6, quality: 0.1, size: 0.4, volatility: 0.6 },
    "Real Estate": { momentum: -0.2, value: 0.3, quality: 0.2, size: 0.1, volatility: 0.2 },
    Utilities: { momentum: -0.4, value: 0.5, quality: 0.3, size: 0.0, volatility: -0.5 },
    Materials: { momentum: 0.0, value: 0.4, quality: 0.2, size: 0.3, volatility: 0.3 },
    Conglomerates: { momentum: 0.1, value: 0.3, quality: 0.3, size: 0.2, volatility: 0.2 },
  };

  const defaultFactors = { momentum: 0, value: 0, quality: 0, size: 0, volatility: 0 };

  return factors.map((factor) => {
    let exposure = 0;
    let contribution = 0;

    for (const h of holdings) {
      const sectorFactors = sectorFactorMap[h.sector] ?? defaultFactors;
      const factorLoading = sectorFactors[factor] ?? 0;
      exposure += h.weight * factorLoading;
      contribution += h.weight * factorLoading * h.returnPct;
    }

    return {
      factor,
      exposure: Number(exposure.toFixed(4)),
      contribution: Number(contribution.toFixed(4)),
    };
  });
}

export function calculateVaR(
  returns: number[],
  confidence: number = 0.95,
): number {
  if (returns.length === 0) return 0;
  const sorted = [...returns].sort((a, b) => a - b);
  const pctile = (1 - confidence) * 100;
  return Number((-percentile(sorted, pctile)).toFixed(6));
}

export function calculateMonteCarloVaR(
  holdings: PortfolioHolding[],
  simulations: number = 10000,
  days: number = 10,
  seed: number = 42,
): MonteCarloVaRResult {
  const portReturn = holdings.reduce((s, h) => s + h.weight * h.returnPct, 0);
  const dailyReturn = portReturn / 252;
  const dailyVol = Math.abs(portReturn) * 0.06 + 0.01;

  const rng = mulberry32(seed);
  const simReturns: number[] = [];

  for (let i = 0; i < simulations; i++) {
    let cumReturn = 0;
    for (let d = 0; d < days; d++) {
      const z = boxMullerFromRng(rng);
      cumReturn += dailyReturn + dailyVol * z;
    }
    simReturns.push(cumReturn);
  }

  simReturns.sort((a, b) => a - b);

  const var95 = -percentile(simReturns, 5);
  const var99 = -percentile(simReturns, 1);
  const tail95 = simReturns.filter((v) => v <= -var95);
  const cvar95 = tail95.length > 0 ? -mean(tail95) : var95;

  return {
    var95: Number(var95.toFixed(6)),
    var99: Number(var99.toFixed(6)),
    cvar95: Number(cvar95.toFixed(6)),
  };
}

export function generateWhatIfScenario(
  holdings: PortfolioHolding[],
  shockScenario: ShockScenario[],
): PortfolioRiskMetrics {
  const factorSensitivity: Record<string, Record<string, number>> = {
    "interest_rate": { Financials: 0.8, "Real Estate": -1.2, Utilities: -0.6, Technology: -0.3 },
    "oil_price": { Energy: 1.5, Industrials: -0.3, "Consumer Discretionary": -0.4, Materials: 0.4 },
    "fx_usd": { Technology: 0.2, "Consumer Staples": -0.3, Industrials: -0.2, Energy: 0.3 },
    "inflation": { Energy: 0.6, Materials: 0.4, "Consumer Staples": -0.5, Financials: 0.2 },
    "growth": { Technology: 0.9, "Consumer Discretionary": 0.7, Financials: 0.5, Utilities: -0.3 },
  };

  const shockedHoldings = holdings.map((h) => {
    let shockedReturn = h.returnPct;
    for (const shock of shockScenario) {
      const sensitivity = factorSensitivity[shock.factor]?.[h.sector] ?? 0;
      shockedReturn += sensitivity * (shock.changePct / 100);
    }
    return { ...h, returnPct: shockedReturn };
  });

  const n = 60;
  const dailyReturn = shockedHoldings.reduce((s, h) => s + h.weight * h.returnPct, 0) / 252;
  const dailyVol = 0.015;

  const rng = mulberry32(123);
  const returns: number[] = [];
  const benchReturns: number[] = [];
  for (let i = 0; i < n; i++) {
    returns.push(dailyReturn + dailyVol * boxMullerFromRng(rng));
    benchReturns.push(dailyReturn * 0.9 + dailyVol * 0.8 * boxMullerFromRng(rng));
  }

  return calculateRiskMetrics(returns, benchReturns);
}

export function getBenchmarkWeights(benchmarkId: BenchmarkId): PortfolioHolding[] {
  return [...(BENCHMARK_MAP[benchmarkId] ?? SPX_SECTORS)];
}

export function getAllBenchmarkIds(): BenchmarkId[] {
  return ["SPX", "DAX", "BIST100", "MSCI_EM", "MSCI_WORLD", "NIKKEI", "FTSE100"];
}
