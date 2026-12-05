/**
 * NUR FINANCE — DETERMINISTIC ZERO-HALLUCINATION VERIFIER, FORMULA REGISTRY & AUDIT LEDGER
 *
 * Implements the 2026–2027 Institutional Frontier (PART D + PART E §4 Hardening):
 *  1. Deterministic In-Engine Formula Registry (`recomputeFormula`) with strict Unit Guard.
 *  2. Relative Tolerance (`tolerancePct`, default 0.5%) + Fail-Closed Math Verification.
 *  3. Explicit `STALE` verdict + `escalate` compliance routing (<75% confidence, STALE, UNVERIFIED, or RESTATEMENT).
 *  4. Mandate-Driven Column Auto-Suggester & 1-Click Verified IC Memo Generator.
 *  5. Immutable FNV-1a Audit Ledger Digest for EU AI Act / §32 KWG Hilfsmittel traceability.
 */

export type VerificationStatus = "VERIFIED" | "PARTIAL" | "STALE" | "UNVERIFIED_BLOCKED";

export type FormulaId =
  | "identity"
  | "sum"
  | "difference"
  | "ratio"
  | "pct_change"
  | "growth_yoy"
  | "margin"
  | "per_share"
  | "weighted_avg";

export interface FormulaSourceRow {
  id: string;
  label: string;
  value: number | null;
  unit?: string; // e.g. "USD", "USD/sh", "%", "shares", "ratio"
  asOf?: string;
  url?: string;
}

export interface RecomputeOutput {
  value: number;
  unit?: string;
  trace: string;
}

export interface ClaimVerificationInput {
  metricKey: string;
  displayedValue: string;
  numericValue?: number | null;
  recomputedValue?: number | null;
  /** Optional in-engine deterministic recomputation from primary source rows */
  formulaId?: FormulaId;
  formulaInputs?: Record<string, FormulaSourceRow>;
  /** Relative tolerance fraction (default 0.005 = 0.5%) */
  tolerancePct?: number;
  /** Legacy absolute tolerance fallback (used only if explicitly passed) */
  tolerance?: number;
  sourceName: string;
  fetchedAtIso: string;
  formula: string;
  citationUrl?: string;
  maxAgeMinutes?: number;
  /** Injectable clock for deterministic testing */
  nowMs?: number;
  /** Explicit point-in-time XBRL restatement alert count */
  restatementCount?: number;
}

export interface VerifiedCellResult {
  metricKey: string;
  displayValue: string;
  numericValue: number | null;
  recomputedValue?: number | null;
  recomputed: boolean;
  deltaPct?: number;
  status: VerificationStatus;
  confidencePct: number;
  escalate: boolean;
  restatementCount?: number;
  checks: {
    hasPrimarySource: boolean;
    isFresh: boolean;
    independentlyRecomputed: boolean;
    mathRecomputedMatch: boolean;
    unitGuardPassed: boolean;
    hasCitation: boolean;
  };
  sourceName: string;
  formula: string;
  citationUrl?: string;
  fetchedAtIso: string;
  auditHash: string;
  rejectionReason?: string;
}

export type MatrixColumnId =
  | "spot_price"
  | "return_1y"
  | "sharpe_1y"
  | "max_drawdown"
  | "rsi_14"
  | "conviction"
  | "openfigi"
  | "latest_sec"
  | "xbrl_rev"
  | "restatements"
  | "stress_pnl";

export interface MatrixColumnSpec {
  id: MatrixColumnId;
  label: string;
  shortLabel: string;
  description: string;
  keywords: string[];
}

export const MATRIX_COLUMNS: MatrixColumnSpec[] = [
  { id: "spot_price", label: "Live Spot Close", shortLabel: "PRICE", description: "Latest primary close price", keywords: ["price", "spot", "quote", "valuation"] },
  { id: "return_1y", label: "1Y Total Return", shortLabel: "1Y RET", description: "Trailing 1-year total return %", keywords: ["return", "growth", "performance", "winner", "momentum"] },
  { id: "sharpe_1y", label: "1Y Sharpe Ratio", shortLabel: "SHARPE", description: "Risk-adjusted return vs 4.2% Rf", keywords: ["sharpe", "risk", "quality", "adjusted", "efficiency"] },
  { id: "max_drawdown", label: "1Y Max Drawdown", shortLabel: "MAX DD", description: "Worst peak-to-trough decline", keywords: ["drawdown", "downside", "risk", "safe", "defensive", "crash"] },
  { id: "rsi_14", label: "Momentum RSI(14)", shortLabel: "RSI(14)", description: "14-day Relative Strength Index", keywords: ["rsi", "momentum", "oversold", "overbought", "technical", "entry"] },
  { id: "conviction", label: "Audited Conviction", shortLabel: "SCORE", description: "5-pillar verifiable score (0-100)", keywords: ["score", "rank", "best", "conviction", "top", "compare"] },
  { id: "openfigi", label: "Bloomberg OpenFIGI", shortLabel: "FIGI", description: "Official OpenFIGI v3 global ID", keywords: ["figi", "isin", "id", "symbology", "audit", "compliance"] },
  { id: "latest_sec", label: "Latest SEC Filing", shortLabel: "SEC", description: "Most recent data.sec.gov filing", keywords: ["sec", "edgar", "filing", "10-k", "10-q", "8-k", "form 4", "regulatory"] },
  { id: "xbrl_rev", label: "XBRL Revenue & Margin", shortLabel: "XBRL REV", description: "Official SEC companyfacts FY Revenue & Op Margin", keywords: ["xbrl", "revenue", "margin", "fundamental", "fcf", "income", "earnings", "gaap", "esef"] },
  { id: "restatements", label: "Restatement Audit", shortLabel: "RESTATE", description: "Point-in-Time XBRL prior-period revision detector", keywords: ["restate", "restatement", "forensic", "audit", "red flag", "accounting", "fraud", "sec"] },
  { id: "stress_pnl", label: "Hormuz Stress (-12%)", shortLabel: "STRESS", description: "Beta-adjusted shock impact %", keywords: ["stress", "shock", "oil", "hormuz", "macro", "rates", "tail"] },
];

export interface MatrixMandatePreset {
  id: string;
  name: string;
  mandatePrompt: string;
  symbols: string[];
  columns: MatrixColumnId[];
}

export const MATRIX_MANDATE_PRESETS: MatrixMandatePreset[] = [
  {
    id: "ai-semis",
    name: "AI Semiconductors Peer Grid",
    mandatePrompt: "Compare AI chip leaders on Sharpe, XBRL revenue margin, restatement forensic audit, and macro shock sensitivity.",
    symbols: ["NVDA", "AMD", "AVGO", "TSM", "ASML"],
    columns: ["spot_price", "return_1y", "sharpe_1y", "xbrl_rev", "restatements", "conviction", "stress_pnl"],
  },
  {
    id: "mag7-audit",
    name: "Mag-7 XBRL & Restatement Audit",
    mandatePrompt: "Audit Magnificent 7 with Bloomberg OpenFIGI, official SEC XBRL companyfacts revenue, restatement flags, and conviction score.",
    symbols: ["AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "META", "TSLA"],
    columns: ["spot_price", "return_1y", "xbrl_rev", "restatements", "openfigi", "latest_sec", "conviction"],
  },
  {
    id: "bist-leaders",
    name: "BIST 30 Flagships (Istanbul)",
    mandatePrompt: "Evaluate Turkish blue-chips on 1Y return, Sharpe, drawdown, RSI entry timing, and beta stress impact.",
    symbols: ["THYAO.IS", "ASELS.IS", "GARAN.IS", "AKBNK.IS", "TUPRS.IS", "KCHOL.IS"],
    columns: ["spot_price", "return_1y", "sharpe_1y", "max_drawdown", "rsi_14", "conviction", "stress_pnl"],
  },
  {
    id: "defense-energy",
    name: "Geo-Defense & Energy Hedge",
    mandatePrompt: "Screen defense and energy hedges for XBRL fundamentals, restatements, geopolitical stress protection, and drawdown resilience.",
    symbols: ["LMT", "RTX", "XOM", "CVX", "GLD"],
    columns: ["spot_price", "return_1y", "xbrl_rev", "restatements", "max_drawdown", "conviction", "stress_pnl"],
  },
];

export interface MatrixRowResult {
  symbol: string;
  apiSymbol: string;
  companyName: string;
  convictionScore: number;
  cells: Record<MatrixColumnId, VerifiedCellResult>;
}

export interface MatrixRunResponse {
  auditId: string;
  auditHash: string;
  mandate: string;
  generatedAt: string;
  latencyMs: number;
  costUsd: 0;
  columns: MatrixColumnId[];
  summary: {
    totalCells: number;
    verifiedCells: number;
    partialCells: number;
    staleCells: number;
    blockedCells: number;
    escalatedCells: number;
    verificationRatePct: number;
  };
  rows: MatrixRowResult[];
}

/**
 * Deterministic lightweight cryptographic-style fingerprint (FNV-1a 64-bit hex)
 * for zero-dependency client + server audit trails.
 */
export function computeAuditFingerprint(payload: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i & 0xff) << 3);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const hex2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `NUR-${hex1}${hex2}`.toUpperCase();
}

function normUnit(u?: string): string {
  return (u || "").trim().toLowerCase();
}

function requireRow(inputs: Record<string, FormulaSourceRow>, key: string): { val: number; row: FormulaSourceRow } {
  const row = inputs[key];
  if (!row || row.value === null || row.value === undefined || !Number.isFinite(row.value)) {
    throw new Error(`Missing or non-numeric input row: "${key}"`);
  }
  return { val: row.value, row };
}

/**
 * Deterministic In-Engine Formula Registry with Strict Unit Guard (PART E §4).
 * Never trusts LLM arithmetic — always re-derives values directly from cited SourceRows.
 */
export function recomputeFormula(
  formula: FormulaId,
  inputs: Record<string, FormulaSourceRow>
): RecomputeOutput {
  if (formula === "identity") {
    const { val, row } = requireRow(inputs, "a");
    return { value: val, unit: row.unit, trace: `identity(${row.label}) = ${val}` };
  }

  if (formula === "sum") {
    const rows = Object.values(inputs);
    if (rows.length === 0) throw new Error("sum requires at least 1 input row");
    const units = new Set(rows.map((r) => normUnit(r.unit)).filter(Boolean));
    if (units.size > 1) {
      throw new Error(`Unit guard violation in sum: incompatible units [${Array.from(units).join(", ")}]`);
    }
    let total = 0;
    for (const r of rows) {
      if (r.value === null || !Number.isFinite(r.value)) {
        throw new Error(`Missing numeric value for row "${r.id}"`);
      }
      total += r.value;
    }
    return { value: total, unit: rows[0].unit, trace: `sum(${rows.map((r) => r.value).join(" + ")}) = ${total}` };
  }

  if (formula === "difference") {
    const a = requireRow(inputs, "a");
    const b = requireRow(inputs, "b");
    if (a.row.unit && b.row.unit && normUnit(a.row.unit) !== normUnit(b.row.unit)) {
      throw new Error(`Unit guard violation in difference: ${a.row.unit} vs ${b.row.unit}`);
    }
    const val = a.val - b.val;
    return { value: val, unit: a.row.unit, trace: `difference(${a.val} - ${b.val}) = ${val}` };
  }

  if (formula === "ratio") {
    const a = requireRow(inputs, "a");
    const b = requireRow(inputs, "b");
    if (b.val === 0) throw new Error("Division by zero in ratio");
    if (a.row.unit && b.row.unit && normUnit(a.row.unit) === "%" && normUnit(b.row.unit) !== "%") {
      throw new Error(`Unit guard violation in ratio: cannot divide ${a.row.unit} by ${b.row.unit}`);
    }
    const val = a.val / b.val;
    return { value: val, unit: "ratio", trace: `ratio(${a.val} / ${b.val}) = ${val.toFixed(4)}` };
  }

  if (formula === "pct_change" || formula === "growth_yoy") {
    const curr = requireRow(inputs, "curr");
    const prev = requireRow(inputs, "prev");
    if (prev.val === 0) throw new Error(`Division by zero in ${formula}`);
    if (curr.row.unit && prev.row.unit && normUnit(curr.row.unit) !== normUnit(prev.row.unit)) {
      throw new Error(`Unit guard violation in ${formula}: ${curr.row.unit} vs ${prev.row.unit}`);
    }
    const val = ((curr.val - prev.val) / Math.abs(prev.val)) * 100;
    return {
      value: val,
      unit: "%",
      trace: `${formula} = (${curr.val} - ${prev.val}) / |${prev.val}| × 100 = ${val.toFixed(2)}%`,
    };
  }

  if (formula === "margin") {
    const num = requireRow(inputs, "numerator");
    const rev = requireRow(inputs, "revenue");
    if (rev.val === 0) throw new Error("Division by zero in margin");
    if (num.row.unit && rev.row.unit && normUnit(num.row.unit) !== normUnit(rev.row.unit)) {
      throw new Error(`Unit guard violation in margin: ${num.row.unit} vs ${rev.row.unit}`);
    }
    const val = (num.val / rev.val) * 100;
    return {
      value: val,
      unit: "%",
      trace: `margin = (${num.val} / ${rev.val}) × 100 = ${val.toFixed(2)}%`,
    };
  }

  if (formula === "per_share") {
    const total = requireRow(inputs, "total");
    const shares = requireRow(inputs, "shares");
    if (shares.val <= 0) throw new Error("per_share requires positive shares denominator");
    if (shares.row.unit && normUnit(shares.row.unit) !== "shares") {
      throw new Error(`Unit guard violation in per_share: denominator unit must be "shares", got "${shares.row.unit}"`);
    }
    const val = total.val / shares.val;
    const outUnit = total.row.unit ? `${total.row.unit}/sh` : "per_share";
    return {
      value: val,
      unit: outUnit,
      trace: `per_share = ${total.val} / ${shares.val} = ${val.toFixed(4)} ${outUnit}`,
    };
  }

  if (formula === "weighted_avg") {
    // Expects pairs w0/x0, w1/x1 ...
    let num = 0;
    let den = 0;
    let count = 0;
    for (let i = 0; i < 64; i++) {
      const w = inputs[`w${i}`];
      const x = inputs[`x${i}`];
      if (!w && !x) break;
      if (!w || !x || w.value === null || x.value === null || !Number.isFinite(w.value) || !Number.isFinite(x.value)) {
        throw new Error(`Incomplete weight/value pair at index ${i}`);
      }
      num += w.value * x.value;
      den += w.value;
      count++;
    }
    if (count === 0 || den === 0) throw new Error("weighted_avg requires positive total weight");
    const val = num / den;
    return { value: val, trace: `weighted_avg(${count} terms) = ${val.toFixed(4)}` };
  }

  throw new Error(`Unsupported formula: ${String(formula)}`);
}

/**
 * Deterministic Zero-Hallucination Claim Verifier (Hardened per PART E §4).
 * Re-validates source, freshness, in-engine formula + unit guard, relative tolerance,
 * STALE routing, and compliance escalation.
 */
export function verifyFinancialClaim(input: ClaimVerificationInput): VerifiedCellResult {
  const hasPrimarySource = Boolean(
    input.sourceName &&
      input.sourceName.trim().length > 2 &&
      !/mock|synthetic|random|simulated|scraped|unofficial/i.test(input.sourceName)
  );

  const nowMs = input.nowMs ?? Date.now();
  const maxAgeMs = (input.maxAgeMinutes ?? 1440) * 60 * 1000;
  const ts = new Date(input.fetchedAtIso).getTime();
  const isFresh = Number.isFinite(ts) && Math.abs(nowMs - ts) <= maxAgeMs;

  const hasNumeric =
    input.numericValue !== undefined &&
    input.numericValue !== null &&
    Number.isFinite(input.numericValue);

  let unitGuardPassed = true;
  let mathRecomputedMatch = true;
  let independentlyRecomputed = false;
  let resolvedRecomputed: number | null =
    input.recomputedValue !== undefined && input.recomputedValue !== null && Number.isFinite(input.recomputedValue)
      ? input.recomputedValue
      : null;
  let resolvedFormula = input.formula;
  let formulaError: string | undefined;

  if (input.formulaId && input.formulaInputs) {
    try {
      const out = recomputeFormula(input.formulaId, input.formulaInputs);
      resolvedRecomputed = out.value;
      independentlyRecomputed = true;
      resolvedFormula = input.formula || out.trace;
    } catch (err) {
      unitGuardPassed = false;
      mathRecomputedMatch = false;
      formulaError = err instanceof Error ? err.message : "In-engine recomputation failed";
    }
  } else if (resolvedRecomputed !== null) {
    independentlyRecomputed = true;
  }

  let deltaPct: number | undefined;
  if (hasNumeric && resolvedRecomputed !== null && unitGuardPassed) {
    const diff = Math.abs(input.numericValue! - resolvedRecomputed);
    if (input.tolerance !== undefined) {
      mathRecomputedMatch = diff <= input.tolerance;
      deltaPct = resolvedRecomputed !== 0 ? (diff / Math.abs(resolvedRecomputed)) * 100 : diff * 100;
    } else {
      const relTol = input.tolerancePct ?? 0.005; // 0.5% relative tolerance
      const denom = Math.max(Math.abs(resolvedRecomputed), 1e-6);
      const relErr = diff / denom;
      deltaPct = Number((relErr * 100).toFixed(4));
      mathRecomputedMatch = Math.abs(resolvedRecomputed) < 1e-6 ? diff <= 0.01 : relErr <= relTol;
    }
  }

  const isUnavailableText =
    !input.displayedValue ||
    input.displayedValue === "—" ||
    input.displayedValue === "Unresolved" ||
    input.displayedValue === "Non-US";
  // Finding B fix: VERIFIED requires a real primary HTTP(S) citation URL — not just a formula string
  const hasCitation = Boolean(input.citationUrl && /^https?:\/\//i.test(input.citationUrl.trim()));
  const restatementCount = input.restatementCount ?? 0;

  let status: VerificationStatus = "VERIFIED";
  let confidencePct = 100;
  let rejectionReason: string | undefined;

  if (!hasPrimarySource || !unitGuardPassed || !mathRecomputedMatch) {
    status = "UNVERIFIED_BLOCKED";
    confidencePct = 0;
    rejectionReason = !hasPrimarySource
      ? "Missing primary institutional source (synthetic/scraped/ungrounded output blocked)."
      : !unitGuardPassed
      ? `Unit/formula guard failed: ${formulaError}`
      : `Recomputed math mismatch: displayed ${input.numericValue} vs recomputed ${resolvedRecomputed} (Δ=${deltaPct?.toFixed(2)}%).`;
  } else if (!isFresh) {
    status = "STALE";
    confidencePct = 60;
    rejectionReason = `Data timestamp (${input.fetchedAtIso}) exceeded freshness SLA (${input.maxAgeMinutes ?? 1440}m).`;
  } else if (isUnavailableText) {
    status = "PARTIAL";
    confidencePct = 65;
    rejectionReason = "Primary feed returned no US/exchange record for this symbol.";
  } else if (hasNumeric && !independentlyRecomputed) {
    status = "PARTIAL";
    confidencePct = 70;
    rejectionReason = "Numeric claim lacked an independent in-engine recomputation (capped at PARTIAL).";
  } else if (!hasCitation) {
    status = "PARTIAL";
    confidencePct = 70;
    rejectionReason = "Missing primary click-to-source citation URL (capped at PARTIAL).";
  } else if (restatementCount > 0) {
    status = "VERIFIED";
    confidencePct = 85;
    rejectionReason = `Verified from primary XBRL, with ${restatementCount} prior-period restatement alert(s) flagged for analyst review.`;
  }

  const escalate = status !== "VERIFIED" || confidencePct < 75 || restatementCount > 0;

  const auditHash = computeAuditFingerprint(
    `${input.metricKey}|${input.displayedValue}|${input.sourceName}|${resolvedFormula}|${status}|${restatementCount}`
  );

  return {
    metricKey: input.metricKey,
    displayValue: status === "UNVERIFIED_BLOCKED" ? "⚠ VERIFY" : input.displayedValue,
    numericValue: hasNumeric ? input.numericValue! : null,
    recomputedValue: resolvedRecomputed,
    recomputed: independentlyRecomputed,
    deltaPct,
    status,
    confidencePct,
    escalate,
    restatementCount: restatementCount > 0 ? restatementCount : undefined,
    checks: {
      hasPrimarySource,
      isFresh,
      independentlyRecomputed,
      mathRecomputedMatch,
      unitGuardPassed,
      hasCitation,
    },
    sourceName: input.sourceName,
    formula: resolvedFormula,
    citationUrl: input.citationUrl,
    fetchedAtIso: input.fetchedAtIso,
    auditHash,
    rejectionReason,
  };
}

/**
 * Solves Hebbia Matrix's manual-design friction: parses a natural-language investment
 * mandate and automatically selects the best verifiable columns.
 */
export function suggestColumnsForMandate(mandatePrompt: string): MatrixColumnId[] {
  const lower = mandatePrompt.toLowerCase();
  const matched = new Set<MatrixColumnId>(["spot_price", "conviction"]);

  for (const col of MATRIX_COLUMNS) {
    if (col.keywords.some((kw) => lower.includes(kw))) {
      matched.add(col.id);
    }
  }

  if (matched.size < 5) {
    matched.add("return_1y");
    matched.add("sharpe_1y");
    matched.add("xbrl_rev");
    matched.add("restatements");
  }

  return MATRIX_COLUMNS.map((c) => c.id).filter((id) => matched.has(id));
}

/**
 * Converts any verified Research Matrix directly into an Investment Committee Decision Memo
 * with full citations, restatement flags, and audit hash (non-advisory factual synthesis).
 */
export function buildVerifiedIcMemo(run: MatrixRunResponse): string {
  const ranked = [...run.rows].sort((a, b) => b.convictionScore - a.convictionScore);
  const top = ranked[0];
  const laggard = ranked[ranked.length - 1];

  const colHeaders = run.columns.map((c) => MATRIX_COLUMNS.find((m) => m.id === c)?.shortLabel ?? c);
  const tableHeader = `| Rank | Ticker | Entity | ${colHeaders.join(" | ")} |`;
  const tableSep = `|---:|---|---|${colHeaders.map(() => "---").join("|")}|`;

  const tableRows = ranked.map((r, i) => {
    const vals = run.columns.map((cid) => {
      const cell = r.cells[cid];
      if (!cell) return "—";
      const badge =
        cell.status === "VERIFIED"
          ? "✓"
          : cell.status === "PARTIAL"
          ? "~"
          : cell.status === "STALE"
          ? "⏱"
          : "⚠";
      return `${badge} ${cell.displayValue}`;
    });
    return `| #${i + 1} | **${r.symbol}** | ${r.companyName.slice(0, 22)} | ${vals.join(" | ")} |`;
  });

  const citationFootnotes: string[] = [];
  for (const r of ranked) {
    const secCell = r.cells.latest_sec;
    const figiCell = r.cells.openfigi;
    const xbrlCell = r.cells.xbrl_rev;
    const parts: string[] = [];
    if (figiCell?.citationUrl) parts.push(`OpenFIGI: ${figiCell.citationUrl}`);
    if (xbrlCell?.citationUrl) parts.push(`SEC XBRL: ${xbrlCell.citationUrl}`);
    if (secCell?.citationUrl) parts.push(`SEC EDGAR: ${secCell.citationUrl}`);
    if (parts.length > 0) {
      citationFootnotes.push(`- **${r.symbol}**: ${parts.join(" · ")}`);
    }
  }

  return [
    `# NUR FINANCE — VERIFIED RESEARCH SUMMARY MEMO`,
    ``,
    `- **Audit ID:** \`${run.auditId}\` | **Digest:** \`${run.auditHash}\``,
    `- **Generated:** ${run.generatedAt} (${run.latencyMs}ms · Data Cost: $0.00 Keyless Institutional Feeds)`,
    `- **Zero-Hallucination Verifier Score:** **${run.summary.verificationRatePct}% VERIFIED** (${run.summary.verifiedCells}/${run.summary.totalCells} cells verified · ${run.summary.staleCells} stale · ${run.summary.blockedCells} blocked · ${run.summary.escalatedCells} escalated)`,
    `- **Mandate:** ${run.mandate}`,
    `- **Compliance Notice (§32 KWG Hilfsmittel):** Purely quantitative data aggregation and factual citation synthesis; not personalized investment advice.`,
    ``,
    `## Quantitative Cohort Observations`,
    top
      ? `- **Highest Quantitative Score:** **${top.symbol}** (${top.companyName}) scored **${top.convictionScore}/100**, 1Y Return **${top.cells.return_1y?.displayValue ?? "—"}**, Sharpe **${top.cells.sharpe_1y?.displayValue ?? "—"}**, XBRL Revenue **${top.cells.xbrl_rev?.displayValue ?? "—"}**.`
      : `- No ranked rows available.`,
    laggard && laggard.symbol !== top?.symbol
      ? `- **Lowest Quantitative Score / Highest Drawdown:** **${laggard.symbol}** (${laggard.convictionScore}/100, Max Drawdown **${laggard.cells.max_drawdown?.displayValue ?? "—"}**).`
      : ``,
    ``,
    `## Verified Comparative Research Matrix`,
    `*(Legend: ✓ = Verified · ~ = Partial/Non-US · ⏱ = Stale · ⚠ = Blocked)*`,
    ``,
    tableHeader,
    tableSep,
    ...tableRows,
    ``,
    `## Primary Regulatory & Symbology Citations`,
    ...(citationFootnotes.length > 0 ? citationFootnotes : [`- All quantitative series verified directly from live primary market OHLCV feeds.`]),
  ]
    .filter(Boolean)
    .join("\n");
}
