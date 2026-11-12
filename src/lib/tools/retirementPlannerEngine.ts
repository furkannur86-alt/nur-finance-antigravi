/**
 * Pure-TS Retirement Monte Carlo & Trinity Safe-Withdrawal Planner (Vertical #5)
 * Uses deterministic Mulberry32 PRNG + Box-Muller transform for reproducible quantile curves.
 */

export interface RetirementPlanInput {
  currentAge: number;
  retirementAge: number;
  lifeExpectancyAge: number;
  currentPortfolio: number;
  monthlyContribution: number;
  monthlyRetirementSpend: number;
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
  annualInflationPct: number;
  simulations?: number;
  seed?: number;
}

export interface YearlyPercentilePoint {
  age: number;
  p10: number;
  p50: number;
  p90: number;
}

export interface RetirementSimulationResult {
  successProbabilityPct: number;
  ruinProbabilityPct: number;
  medianWealthAtRetirement: number;
  medianEndingWealth: number;
  p10EndingWealth: number;
  p90EndingWealth: number;
  recommendedMonthlySaveFor90Pct: number;
  yearlyTrajectory: YearlyPercentilePoint[];
  trinityStatus: "RESILIENT" | "MODERATE_RISK" | "HIGH_SHORTFALL_RISK";
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nextStandardNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function quantile(sortedValues: number[], q: number): number {
  if (sortedValues.length === 0) return 0;
  const idx = Math.min(sortedValues.length - 1, Math.max(0, Math.floor(q * (sortedValues.length - 1))));
  return sortedValues[idx];
}

/**
 * Runs inflation-adjusted real-wealth Monte Carlo simulation across accumulation and withdrawal phases.
 */
export function simulateRetirementPlan(input: RetirementPlanInput): RetirementSimulationResult {
  const safeCurrentAge = Number.isFinite(input.currentAge) ? input.currentAge : 32;
  const safeLifeAge = Number.isFinite(input.lifeExpectancyAge)
    ? input.lifeExpectancyAge
    : safeCurrentAge + 30;
  const safeRetireAge = Number.isFinite(input.retirementAge)
    ? input.retirementAge
    : safeCurrentAge + 25;

  const totalYears = Math.max(2, Math.min(70, Math.round(safeLifeAge - safeCurrentAge)));
  // Clamp accumYears to [0, totalYears] so retirementAge >= lifeExpectancyAge or clamped horizon
  // still records retirement wealth at the horizon rather than leaving retirementValues empty (0).
  const accumYears = Math.min(totalYears, Math.max(0, Math.round(safeRetireAge - safeCurrentAge)));
  const requestedPaths = Number.isFinite(input.simulations) ? (input.simulations as number) : 2000;
  const paths = Math.max(100, Math.min(2500, Math.round(requestedPaths)));
  const rng = createMulberry32(input.seed ?? 20260711);

  const expectedReturn = Number.isFinite(input.expectedAnnualReturnPct) ? input.expectedAnnualReturnPct : 7;
  const inflationPct = Number.isFinite(input.annualInflationPct) ? input.annualInflationPct : 2.3;
  const annualVolPct = Number.isFinite(input.annualVolatilityPct) ? input.annualVolatilityPct : 14;
  const startPortfolio = Number.isFinite(input.currentPortfolio) ? Math.max(0, input.currentPortfolio) : 0;
  const monthlyContrib = Number.isFinite(input.monthlyContribution) ? Math.max(0, input.monthlyContribution) : 0;
  const monthlySpend = Number.isFinite(input.monthlyRetirementSpend) ? Math.max(0, input.monthlyRetirementSpend) : 0;

  const realMean = (1 + expectedReturn / 100) / (1 + inflationPct / 100) - 1;
  const vol = Math.max(0.01, annualVolPct / 100);
  const annualContrib = monthlyContrib * 12;
  const annualSpend = monthlySpend * 12;

  const yearBuckets: number[][] = Array.from({ length: totalYears + 1 }, () => []);
  const retirementValues: number[] = [];
  let survivedCount = 0;

  for (let p = 0; p < paths; p++) {
    let wealth = startPortfolio;
    let ruined = false;
    yearBuckets[0].push(wealth);

    for (let y = 1; y <= totalYears; y++) {
      const z = nextStandardNormal(rng);
      const logReturn = (realMean - 0.5 * vol * vol) + vol * z;
      const growthFactor = Math.exp(logReturn);

      if (y <= accumYears) {
        wealth = wealth * growthFactor + annualContrib;
      } else {
        wealth = wealth * growthFactor - annualSpend;
      }

      if (wealth <= 0) {
        wealth = 0;
        ruined = true;
      }
      yearBuckets[y].push(wealth);
      if (y === accumYears) {
        retirementValues.push(wealth);
      }
    }

    if (accumYears === 0) retirementValues.push(startPortfolio);
    if (!ruined) survivedCount++;
  }

  const yearlyTrajectory: YearlyPercentilePoint[] = yearBuckets.map((vals, idx) => {
    const sorted = [...vals].sort((a, b) => a - b);
    return {
      age: safeCurrentAge + idx,
      p10: Math.round(quantile(sorted, 0.1)),
      p50: Math.round(quantile(sorted, 0.5)),
      p90: Math.round(quantile(sorted, 0.9)),
    };
  });

  const sortedFinal = [...yearBuckets[totalYears]].sort((a, b) => a - b);
  const sortedRetire = [...retirementValues].sort((a, b) => a - b);

  const successProbabilityPct = Number(((survivedCount / paths) * 100).toFixed(1));
  const ruinProbabilityPct = Number((100 - successProbabilityPct).toFixed(1));

  // Target Trinity 25x annual spend corpus heuristic if below 90% success
  const targetCorpusAtRetirement = annualSpend * 26.5;
  const medianRetire = quantile(sortedRetire, 0.5);
  let recommendedMonthlySave = monthlyContrib;
  if (successProbabilityPct < 90 && accumYears > 0 && medianRetire < targetCorpusAtRetirement) {
    const gap = targetCorpusAtRetirement - medianRetire;
    const months = accumYears * 12;
    recommendedMonthlySave = Math.round(monthlyContrib + gap / Math.max(12, months * 1.35));
  }

  const trinityStatus =
    successProbabilityPct >= 88
      ? "RESILIENT"
      : successProbabilityPct >= 65
        ? "MODERATE_RISK"
        : "HIGH_SHORTFALL_RISK";

  return {
    successProbabilityPct,
    ruinProbabilityPct,
    medianWealthAtRetirement: Math.round(medianRetire),
    medianEndingWealth: Math.round(quantile(sortedFinal, 0.5)),
    p10EndingWealth: Math.round(quantile(sortedFinal, 0.1)),
    p90EndingWealth: Math.round(quantile(sortedFinal, 0.9)),
    recommendedMonthlySaveFor90Pct: recommendedMonthlySave,
    yearlyTrajectory,
    trinityStatus,
  };
}

