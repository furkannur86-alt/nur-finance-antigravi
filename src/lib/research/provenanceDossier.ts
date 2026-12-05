/**
 * NUR FINANCE — AUDITABLE DATA PROVENANCE & INTERACTIVE STRESS-TEST ENGINE
 *
 * Beyond-Bloomberg Trust Layer:
 *  - Every single displayed metric carries explicit Data Lineage (source, timestamp, formula, citation URL).
 *  - Auditable 5-Pillar Institutional Conviction Score (0-100) — zero black-box hallucination.
 *  - Real-time Interactive Macro Stress-Test & Half-Kelly Position Sizing simulator.
 */

export interface ProvenanceCitation {
  id: string;
  label: string;
  displayValue: string;
  numericValue?: number | null;
  status: "POSITIVE" | "NEUTRAL" | "WARNING" | "NEGATIVE";
  sourceName: string;
  endpoint: string;
  fetchedAt: string;
  formula: string;
  citationUrl?: string;
}

export interface DossierPillarScore {
  id: string;
  name: string;
  score: number; // 0..20 (5 pillars = 100)
  maxScore: number;
  rationale: string;
  citationId: string;
}

export interface InstitutionalDossierPayload {
  symbol: string;
  apiSymbol: string;
  companyName: string;
  generatedAt: string;
  latencyMs: number;
  costUsd: 0;
  convictionScore: number; // 0..100
  convictionVerdict: "HIGH CONVICTION" | "CONSTRUCTIVE" | "NEUTRAL / WATCH" | "DEFENSIVE / CAUTION";
  estimatedBeta: number;
  annualVolatilityPct: number;
  expectedAnnualReturnPct: number;
  pillars: DossierPillarScore[];
  citations: ProvenanceCitation[];
  openFigi: {
    figi: string | null;
    compositeFIGI: string | null;
    exchCode: string | null;
    marketSector: string | null;
    securityType: string | null;
  };
  secFilings: Array<{
    form: string;
    filingDate: string;
    description: string;
    url: string;
  }>;
  macroContext: {
    tgaBalanceBillionsUsd: number | null;
    totalPublicDebtTrillionsUsd: number | null;
    topPredictionEvent: { title: string; outcome: string; probabilityPct: number | null; url: string } | null;
  };
}

export interface StressScenarioInputs {
  marketShockPct: number; // e.g. -15
  rateShockBps: number; // e.g. +100
  vixLevel: number; // e.g. 38
  notionalUsd: number; // e.g. 100000
  beta: number;
  annualVolPct: number;
  expectedReturnPct: number;
}

export interface StressScenarioPreset {
  id: string;
  name: string;
  description: string;
  marketShockPct: number;
  rateShockBps: number;
  vixLevel: number;
}

export const INSTITUTIONAL_STRESS_PRESETS: StressScenarioPreset[] = [
  {
    id: "hormuz-oil",
    name: "Hormuz Oil & Supply Shock",
    description: "Maritime chokepoint closure: -12% equities, +75bps inflation yield spike, VIX 34",
    marketShockPct: -12,
    rateShockBps: 75,
    vixLevel: 34,
  },
  {
    id: "fed-hawk",
    name: "Fed +150bps Hawkish Surprise",
    description: "Inflation resurgence forces emergency tightening: -16% equities, +150bps, VIX 32",
    marketShockPct: -16,
    rateShockBps: 150,
    vixLevel: 32,
  },
  {
    id: "liquidity-crash",
    name: "2020 Liquidity Crash",
    description: "Systemic deleveraging & margin calls: -28% equities, -100bps flight to Treasuries, VIX 55",
    marketShockPct: -28,
    rateShockBps: -100,
    vixLevel: 55,
  },
  {
    id: "ai-meltup",
    name: "AI Capex & Soft-Landing Boom",
    description: "Disinflation + productivity surge: +18% equities, -50bps cuts, VIX 14",
    marketShockPct: 18,
    rateShockBps: -50,
    vixLevel: 14,
  },
];

export interface StressScenarioOutput {
  projectedReturnPct: number;
  projectedPnlUsd: number;
  stressVar99Usd: number;
  halfKellyFractionPct: number;
  suggestedPositionUsd: number;
  rateImpactPct: number;
  volAmplifier: number;
  formulaAudit: string;
}

/**
 * Auditable deterministic stress-test propagation model (zero opaque black box).
 */
export function computeStressScenario(input: StressScenarioInputs): StressScenarioOutput {
  const beta = Number.isFinite(input.beta) ? Math.max(0.2, Math.min(3.0, input.beta)) : 1.1;
  const vol = Math.max(8, Math.min(120, input.annualVolPct || 28));
  const vixAmp = Math.max(0.75, Math.min(2.5, input.vixLevel / 18));

  // Equity duration sensitivity: ~0.025% per bp (2.5% per 100 bps) scaled by beta
  const rateImpactPct = -(input.rateShockBps / 100) * 2.5 * Math.min(1.6, beta);
  const equityImpactPct = input.marketShockPct * beta * (input.marketShockPct < 0 ? Math.min(1.35, 0.85 + vixAmp * 0.2) : 1.0);
  const projectedReturnPct = Math.round((equityImpactPct + rateImpactPct) * 100) / 100;
  const projectedPnlUsd = Math.round((input.notionalUsd * projectedReturnPct) / 100);

  // 10-day 99% Stress VaR scaled by VIX regime amplifier
  const dailyVol = (vol / 100) / Math.sqrt(252);
  const stressVar99Usd = Math.round(input.notionalUsd * 2.326 * dailyVol * Math.sqrt(10) * vixAmp);

  // Half-Kelly sizing (clamped to institutional 2%..25% single-name risk limit)
  const mu = (input.expectedReturnPct || 8) / 100;
  const rf = 0.042;
  const sigma2 = Math.pow(vol / 100, 2);
  const rawHalfKelly = sigma2 > 0 ? 0.5 * ((mu - rf) / sigma2) : 0.05;
  const stressPenalty = input.vixLevel > 30 ? 0.5 : input.vixLevel > 22 ? 0.75 : 1.0;
  const halfKellyFractionPct = Math.round(Math.max(2, Math.min(25, rawHalfKelly * stressPenalty * 100)) * 10) / 10;
  const suggestedPositionUsd = Math.round((input.notionalUsd * halfKellyFractionPct) / 100);

  return {
    projectedReturnPct,
    projectedPnlUsd,
    stressVar99Usd,
    halfKellyFractionPct,
    suggestedPositionUsd,
    rateImpactPct: Math.round(rateImpactPct * 100) / 100,
    volAmplifier: Math.round(vixAmp * 100) / 100,
    formulaAudit: `R_stress = (${input.marketShockPct}% × β=${beta.toFixed(2)}) + RateDur(${input.rateShockBps}bps → ${rateImpactPct.toFixed(2)}%) | 10d-VaR99 = 2.326 × σ_d × √10 × (VIX/18=${vixAmp.toFixed(2)})`,
  };
}

/**
 * Computes transparent 1Y quant risk/return metrics directly from OHLCV closing prices.
 */
export function computeQuantFromCloses(closes: number[]): {
  lastPrice: number;
  return1yPct: number;
  annualVolPct: number;
  sharpeRatio: number;
  maxDrawdownPct: number;
  rsi14: number;
  sma20: number;
  sma50: number;
  estimatedBeta: number;
} {
  const valid = closes.filter((c) => Number.isFinite(c) && c > 0);
  if (valid.length < 2) {
    return {
      lastPrice: valid[0] ?? 0,
      return1yPct: 0,
      annualVolPct: 25,
      sharpeRatio: 0,
      maxDrawdownPct: 0,
      rsi14: 50,
      sma20: valid[0] ?? 0,
      sma50: valid[0] ?? 0,
      estimatedBeta: 1.0,
    };
  }

  const first = valid[0];
  const last = valid[valid.length - 1];
  const return1yPct = ((last - first) / first) * 100;

  const dailyReturns: number[] = [];
  for (let i = 1; i < valid.length; i++) {
    dailyReturns.push((valid[i] - valid[i - 1]) / valid[i - 1]);
  }
  const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
  const variance =
    dailyReturns.reduce((a, r) => a + Math.pow(r - mean, 2), 0) / Math.max(1, dailyReturns.length - 1);
  const annualVolPct = Math.sqrt(variance * 252) * 100;
  const rfAnnual = 4.2;
  const sharpeRatio = annualVolPct > 0 ? (return1yPct - rfAnnual) / annualVolPct : 0;

  let peak = valid[0];
  let maxDd = 0;
  for (const p of valid) {
    if (p > peak) peak = p;
    const dd = ((peak - p) / peak) * 100;
    if (dd > maxDd) maxDd = dd;
  }

  // RSI(14)
  const lookback = Math.min(14, dailyReturns.length);
  let gains = 0;
  let losses = 0;
  for (let i = dailyReturns.length - lookback; i < dailyReturns.length; i++) {
    const r = dailyReturns[i];
    if (r > 0) gains += r;
    else losses -= r;
  }
  const avgGain = gains / lookback;
  const avgLoss = losses / lookback;
  const rsi14 = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  const avgSlice = (n: number) => {
    const slice = valid.slice(-Math.min(n, valid.length));
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  };

  // Approximate beta from volatility ratio vs SPX baseline (~16% ann. vol)
  const estimatedBeta = Math.max(0.45, Math.min(2.4, Math.round((annualVolPct / 18) * 100) / 100));

  return {
    lastPrice: last,
    return1yPct: Math.round(return1yPct * 100) / 100,
    annualVolPct: Math.round(annualVolPct * 100) / 100,
    sharpeRatio: Math.round(sharpeRatio * 100) / 100,
    maxDrawdownPct: Math.round(maxDd * 100) / 100,
    rsi14: Math.round(rsi14 * 10) / 10,
    sma20: Math.round(avgSlice(20) * 100) / 100,
    sma50: Math.round(avgSlice(50) * 100) / 100,
    estimatedBeta,
  };
}

/**
 * Generates an Investment-Committee-ready Markdown export with every citation URL attached.
 */
export function exportDossierMarkdown(d: InstitutionalDossierPayload): string {
  const lines = [
    `# NUR FINANCE — AUDITABLE DUE DILIGENCE DOSSIER: ${d.symbol} (${d.companyName})`,
    ``,
    `- **Generated:** ${d.generatedAt} (Latency: ${d.latencyMs}ms · Data Cost: $0.00 Keyless Institutional Feeds)`,
    `- **Conviction Score:** **${d.convictionScore}/100** (${d.convictionVerdict})`,
    `- **OpenFIGI:** ${d.openFigi.figi ?? "N/A"} | Exchange: ${d.openFigi.exchCode ?? "N/A"} | Sector: ${d.openFigi.marketSector ?? "N/A"}`,
    ``,
    `## 5-Pillar Auditable Scorecard`,
    `| Pillar | Score | Rationale |`,
    `|---|---:|---|`,
    ...d.pillars.map((p) => `| ${p.name} | ${p.score}/${p.maxScore} | ${p.rationale} |`),
    ``,
    `## Verified Metrics & Click-to-Source Data Provenance`,
    `| Metric | Value | Source | Formula | Citation |`,
    `|---|---|---|---|---|`,
    ...d.citations.map(
      (c) => `| ${c.label} | **${c.displayValue}** | ${c.sourceName} | \`${c.formula}\` | ${c.citationUrl ?? c.endpoint} |`
    ),
    ``,
    `## Official SEC EDGAR Filings`,
    ...(d.secFilings.length > 0
      ? d.secFilings.map((f) => `- **${f.form}** (${f.filingDate}) — ${f.description}: ${f.url}`)
      : [`- Non-US issuer or no SEC filings indexed for ${d.symbol}.`]),
  ];
  return lines.join("\n");
}
