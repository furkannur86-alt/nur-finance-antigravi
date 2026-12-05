/**
 * NUR FINANCE — OFFICIAL US SEC EDGAR XBRL (`companyfacts`), RESTATEMENT AUDITOR & FORENSIC ENGINE
 *
 * Implements PART E Tier 1 (P4) + Review Fixes C, D, E + Tier 2 #1 (Beneish M-Score + Altman Z''):
 *  - Official https://data.sec.gov/api/xbrl/companyfacts/CIK{10d}.json ($0, keyless, generic org UA)
 *  - Shared server-side SEC rate-limiter (<= 5 req/s) + exponential backoff on HTTP 429 (Fix D)
 *  - True Altman (1995) Z''-Score: 6.56*WC/TA + 3.26*RE/TA + 6.72*EBIT/TA + 1.05*Eq/TL (Fix C)
 *  - Deterministic 2-year Beneish (1999) M-Score earnings manipulation detector (Tier 2 #1)
 *  - Point-in-Time Restatement & Cross-Tag Switch Auditor (Fix E: real tagChanged detection)
 */

import { computeAuditFingerprint } from "@/lib/research/claimVerifier";
import type {
  AnnualXbrlSnapshot,
  CanonicalConceptKey,
  ForensicScorecard,
  NormalizedFact,
  RestatementFlag,
  XbrlAuditResponse,
} from "./types";

const SEC_USER_AGENT = "NUR Finance Institutional Research (research@nurfinance.com)";

/** Shared SEC EDGAR rate limiter: spaces requests >= 210ms apart (<= ~4.7 req/s, safe under 10 req/s cap) */
let secQueueTail: Promise<void> = Promise.resolve();
let lastSecReqAt = 0;

export async function secFetchWithRateLimit(url: string, retries = 2): Promise<Response> {
  const waitSlot = secQueueTail.then(async () => {
    const now = Date.now();
    const waitMs = Math.max(0, 210 - (now - lastSecReqAt));
    if (waitMs > 0) {
      await new Promise((r) => setTimeout(r, waitMs));
    }
    lastSecReqAt = Date.now();
  });
  secQueueTail = waitSlot.catch(() => undefined);
  await waitSlot;

  let attempt = 0;
  while (true) {
    const res = await fetch(url, {
      headers: { "User-Agent": SEC_USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (res.status === 429 && attempt < retries) {
      const backoffMs = 500 * Math.pow(3, attempt);
      attempt++;
      await new Promise((r) => setTimeout(r, backoffMs));
      continue;
    }
    return res;
  }
}

/** Canonical cross-GAAP tag priority lists (ordered from modern ASC 606 / GAAP to legacy fallbacks) */
export const US_GAAP_TAG_MAP: Record<CanonicalConceptKey, { tags: string[]; unit: "USD" | "USD/shares" | "shares" }> = {
  Revenues: {
    tags: [
      "RevenueFromContractWithCustomerExcludingAssessedTax",
      "Revenues",
      "SalesRevenueNet",
      "RevenueFromContractWithCustomerIncludingAssessedTax",
      "SalesRevenueGoodsNet",
    ],
    unit: "USD",
  },
  GrossProfit: {
    tags: ["GrossProfit"],
    unit: "USD",
  },
  OperatingIncome: {
    tags: ["OperatingIncomeLoss"],
    unit: "USD",
  },
  NetIncome: {
    tags: ["NetIncomeLoss", "ProfitLoss"],
    unit: "USD",
  },
  OperatingCashFlow: {
    tags: ["NetCashProvidedByUsedInOperatingActivities", "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations"],
    unit: "USD",
  },
  CapEx: {
    tags: [
      "PaymentsToAcquirePropertyPlantAndEquipment",
      "PaymentsToAcquireProductiveAssets",
      "CapitalExpendituresIncurredButNotYetPaid",
    ],
    unit: "USD",
  },
  Depreciation: {
    tags: [
      "DepreciationDepletionAndAmortization",
      "DepreciationAndAmortization",
      "Depreciation",
    ],
    unit: "USD",
  },
  SGA: {
    tags: [
      "SellingGeneralAndAdministrativeExpense",
      "GeneralAndAdministrativeExpense",
    ],
    unit: "USD",
  },
  TotalAssets: {
    tags: ["Assets"],
    unit: "USD",
  },
  AssetsCurrent: {
    tags: ["AssetsCurrent"],
    unit: "USD",
  },
  AccountsReceivable: {
    tags: ["AccountsReceivableNetCurrent", "ReceivablesNetCurrent"],
    unit: "USD",
  },
  PropertyPlantEquipment: {
    tags: ["PropertyPlantAndEquipmentNet"],
    unit: "USD",
  },
  TotalLiabilities: {
    tags: ["Liabilities"],
    unit: "USD",
  },
  LiabilitiesCurrent: {
    tags: ["LiabilitiesCurrent"],
    unit: "USD",
  },
  RetainedEarnings: {
    tags: ["RetainedEarningsAccumulatedDeficit"],
    unit: "USD",
  },
  StockholdersEquity: {
    tags: ["StockholdersEquity", "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest"],
    unit: "USD",
  },
  CashAndEquivalents: {
    tags: [
      "CashAndCashEquivalentsAtCarryingValue",
      "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents",
    ],
    unit: "USD",
  },
  LongTermDebt: {
    tags: ["LongTermDebtNoncurrent", "LongTermDebt", "LongTermDebtAndCapitalLeaseObligations"],
    unit: "USD",
  },
  DilutedEPS: {
    tags: ["EarningsPerShareDiluted"],
    unit: "USD/shares",
  },
  SharesOutstanding: {
    tags: ["WeightedAverageNumberOfDilutedSharesOutstanding", "CommonStockSharesOutstanding"],
    unit: "shares",
  },
};

interface SecFactEntry {
  start?: string;
  end?: string;
  val?: number;
  accn?: string;
  fy?: number;
  fp?: string;
  form?: string;
  filed?: string;
  frame?: string;
}

interface SecCompanyFactsJson {
  cik?: number | string;
  entityName?: string;
  facts?: {
    "us-gaap"?: Record<string, { label?: string; units?: Record<string, SecFactEntry[]> }>;
    dei?: Record<string, { label?: string; units?: Record<string, SecFactEntry[]> }>;
  };
}

const tickerCikCache = new Map<string, { cik: string; title: string }>();
let tickerMapLoadedAt = 0;
const xbrlResponseCache = new Map<string, { expiresAt: number; data: XbrlAuditResponse }>();

export function buildSecFilingUrl(cik10: string, accn: string): string {
  const cikNum = String(Number(cik10));
  const accnNoDash = accn.replace(/-/g, "");
  return `https://www.sec.gov/Archives/edgar/data/${cikNum}/${accnNoDash}/${accn}-index.htm`;
}

async function resolveUsCik(symbol: string): Promise<{ cik: string; title: string } | null> {
  const clean = symbol.trim().toUpperCase().replace(/\.(US|O|N|OQ|K)$/i, "");
  if (!clean || clean.includes(".")) return null;

  const now = Date.now();
  if (tickerCikCache.size === 0 || now - tickerMapLoadedAt > 6 * 60 * 60 * 1000) {
    const res = await secFetchWithRateLimit("https://www.sec.gov/files/company_tickers.json");
    if (!res.ok) return null;
    const raw = (await res.json()) as Record<string, { cik_str: number; ticker: string; title: string }>;
    tickerCikCache.clear();
    for (const item of Object.values(raw)) {
      if (item?.ticker && item?.cik_str !== undefined) {
        tickerCikCache.set(item.ticker.toUpperCase(), {
          cik: String(item.cik_str).padStart(10, "0"),
          title: item.title || item.ticker,
        });
      }
    }
    tickerMapLoadedAt = now;
  }

  return tickerCikCache.get(clean) ?? null;
}

/**
 * Pure deterministic parser, Point-in-Time Restatement & Cross-Tag Auditor,
 * and Altman Z'' + Beneish M-Score Forensic Engine over SEC `companyfacts` JSON.
 */
export function parseSecCompanyFacts(
  symbol: string,
  cik10: string,
  payload: SecCompanyFactsJson,
  fetchedAtIso = new Date().toISOString()
): XbrlAuditResponse {
  const entityName = payload.entityName || symbol;
  const gaap = payload.facts?.["us-gaap"] ?? {};
  const sourceUrl = `https://data.sec.gov/api/xbrl/companyfacts/CIK${cik10}.json`;

  const allNormalized: NormalizedFact[] = [];

  for (const [concept, spec] of Object.entries(US_GAAP_TAG_MAP) as Array<
    [CanonicalConceptKey, { tags: string[]; unit: "USD" | "USD/shares" | "shares" }]
  >) {
    for (const tag of spec.tags) {
      const node = gaap[tag];
      const entries = node?.units?.[spec.unit];
      if (!entries || entries.length === 0) continue;

      for (const e of entries) {
        if (
          typeof e.val !== "number" ||
          !Number.isFinite(e.val) ||
          !e.accn ||
          !e.filed ||
          !e.end ||
          !e.form
        ) {
          continue;
        }
        const isAnnualForm = /^(10-K|10-K\/A|20-F|20-F\/A)$/i.test(e.form);
        if (!isAnnualForm) continue;

        if (e.start && e.end) {
          const days = (new Date(e.end).getTime() - new Date(e.start).getTime()) / (1000 * 60 * 60 * 24);
          if (Number.isFinite(days) && days < 300) continue;
        }

        const fy = Number(e.end.slice(0, 4));
        if (!Number.isFinite(fy) || fy < 2012) continue;

        allNormalized.push({
          cik: cik10,
          concept,
          rawTag: tag,
          value: e.val,
          unit: spec.unit,
          fiscalYear: fy,
          fiscalPeriod: "FY",
          form: e.form,
          accn: e.accn,
          filedAt: e.filed,
          periodEnd: e.end,
          sourceUrl: buildSecFilingUrl(cik10, e.accn),
          jurisdiction: "US_SEC",
        });
      }
    }
  }

  // Group by (concept, periodEnd) for latest values + cross-tag swap detection
  // Exclude split-sensitive concepts (EPS, Shares) and composite/non-equivalent balance-sheet tags (LongTermDebt)
  const RESTATEMENT_EXCLUDED = new Set<CanonicalConceptKey>([
    "DilutedEPS",
    "SharesOutstanding",
    "LongTermDebt",
    "CashAndEquivalents",
  ]);
  const CROSS_TAG_ELIGIBLE = new Set<CanonicalConceptKey>([
    "Revenues",
    "OperatingIncome",
    "NetIncome",
    "OperatingCashFlow",
    "TotalAssets",
    "StockholdersEquity",
  ]);

  const byConceptPeriod = new Map<string, NormalizedFact[]>();
  const byTagPeriod = new Map<string, NormalizedFact[]>();
  for (const f of allNormalized) {
    const k = `${f.concept}|${f.periodEnd}`;
    const list = byConceptPeriod.get(k);
    if (list) list.push(f);
    else byConceptPeriod.set(k, [f]);

    if (!RESTATEMENT_EXCLUDED.has(f.concept)) {
      const tk = `${f.concept}|${f.rawTag}|${f.periodEnd}`;
      const tlist = byTagPeriod.get(tk);
      if (tlist) tlist.push(f);
      else byTagPeriod.set(tk, [f]);
    }
  }

  const restatements: RestatementFlag[] = [];
  const seenRestateKey = new Set<string>();
  const latestFactByConceptYear = new Map<string, NormalizedFact>();

  // Pass 1: latest reported fact per (concept, fiscalYear) + cross-tag swap detection (Fix E)
  for (const [, facts] of byConceptPeriod.entries()) {
    const sorted = [...facts].sort((a, b) => a.filedAt.localeCompare(b.filedAt));
    const earliest = sorted[0];
    const latest = sorted[sorted.length - 1];

    const cyKey = `${latest.concept}|${latest.fiscalYear}`;
    const existing = latestFactByConceptYear.get(cyKey);
    if (!existing || latest.filedAt >= existing.filedAt) {
      latestFactByConceptYear.set(cyKey, latest);
    }

    // Cross-tag restatement / silent tag switch detector on core income/cashflow/equity statements
    if (
      CROSS_TAG_ELIGIBLE.has(latest.concept) &&
      earliest.accn !== latest.accn &&
      earliest.rawTag !== latest.rawTag &&
      Math.abs(earliest.value) > 0 &&
      Math.abs(latest.value - earliest.value) / Math.abs(earliest.value) >= 0.01
    ) {
      const rk = `${latest.concept}|${latest.periodEnd}|${earliest.accn}|${latest.accn}`;
      if (!seenRestateKey.has(rk)) {
        seenRestateKey.add(rk);
        restatements.push({
          concept: latest.concept,
          fiscalYear: latest.fiscalYear,
          fiscalPeriod: latest.fiscalPeriod,
          originalValue: earliest.value,
          restatedValue: latest.value,
          deltaPct: Number((((latest.value - earliest.value) / Math.abs(earliest.value)) * 100).toFixed(2)),
          unit: latest.unit,
          originalFiledAt: earliest.filedAt,
          restatedFiledAt: latest.filedAt,
          originalAccn: earliest.accn,
          restatedAccn: latest.accn,
          originalFilingUrl: earliest.sourceUrl,
          restatedFilingUrl: latest.sourceUrl,
          tagChanged: true,
          originalTag: earliest.rawTag,
          restatedTag: latest.rawTag,
        });
      }
    }
  }

  // Pass 2: identical-tag prior-period restatement detector across distinct filing accessions
  for (const [, facts] of byTagPeriod.entries()) {
    const sorted = [...facts].sort((a, b) => a.filedAt.localeCompare(b.filedAt));
    const earliest = sorted[0];
    const latest = sorted[sorted.length - 1];

    if (
      earliest.accn !== latest.accn &&
      Math.abs(earliest.value) > 0 &&
      Math.abs(latest.value - earliest.value) / Math.abs(earliest.value) >= 0.01
    ) {
      const rk = `${latest.concept}|${latest.periodEnd}|${earliest.accn}|${latest.accn}`;
      if (seenRestateKey.has(rk)) continue;
      seenRestateKey.add(rk);
      restatements.push({
        concept: latest.concept,
        fiscalYear: latest.fiscalYear,
        fiscalPeriod: latest.fiscalPeriod,
        originalValue: earliest.value,
        restatedValue: latest.value,
        deltaPct: Number((((latest.value - earliest.value) / Math.abs(earliest.value)) * 100).toFixed(2)),
        unit: latest.unit,
        originalFiledAt: earliest.filedAt,
        restatedFiledAt: latest.filedAt,
        originalAccn: earliest.accn,
        restatedAccn: latest.accn,
        originalFilingUrl: earliest.sourceUrl,
        restatedFilingUrl: latest.sourceUrl,
        tagChanged: false,
        originalTag: earliest.rawTag,
        restatedTag: latest.rawTag,
      });
    }
  }

  restatements.sort((a, b) => b.fiscalYear - a.fiscalYear || Math.abs(b.deltaPct) - Math.abs(a.deltaPct));

  // Build up to 10-year annual snapshot timeline
  const years = Array.from(
    new Set(Array.from(latestFactByConceptYear.values()).map((f) => f.fiscalYear))
  )
    .sort((a, b) => b - a)
    .slice(0, 10);

  const history: AnnualXbrlSnapshot[] = years.map((fy) => {
    const get = (c: CanonicalConceptKey) => latestFactByConceptYear.get(`${c}|${fy}`);
    const rev = get("Revenues");
    const gp = get("GrossProfit");
    const op = get("OperatingIncome");
    const ni = get("NetIncome");
    const ocf = get("OperatingCashFlow");
    const capex = get("CapEx");
    const dep = get("Depreciation");
    const sga = get("SGA");
    const assets = get("TotalAssets");
    const ca = get("AssetsCurrent");
    const ar = get("AccountsReceivable");
    const ppe = get("PropertyPlantEquipment");
    const liab = get("TotalLiabilities");
    const cl = get("LiabilitiesCurrent");
    const re = get("RetainedEarnings");
    const eq = get("StockholdersEquity");
    const cash = get("CashAndEquivalents");
    const debt = get("LongTermDebt");
    const eps = get("DilutedEPS");
    const shares = get("SharesOutstanding");

    const fcf =
      ocf && capex
        ? ocf.value - Math.abs(capex.value)
        : ocf
        ? ocf.value
        : null;

    const operatingMarginPct =
      rev && op && rev.value > 0 ? Number(((op.value / rev.value) * 100).toFixed(2)) : null;
    const netMarginPct =
      rev && ni && rev.value > 0 ? Number(((ni.value / rev.value) * 100).toFixed(2)) : null;
    const fcfMarginPct =
      rev && fcf !== null && rev.value > 0 ? Number(((fcf / rev.value) * 100).toFixed(2)) : null;
    const debtToEquity =
      debt && eq && eq.value > 0 ? Number((debt.value / eq.value).toFixed(2)) : null;

    const primaryRef = rev || ni || assets || ocf;

    return {
      fiscalYear: fy,
      revenues: rev?.value ?? null,
      grossProfit: gp?.value ?? null,
      operatingIncome: op?.value ?? null,
      netIncome: ni?.value ?? null,
      operatingCashFlow: ocf?.value ?? null,
      capEx: capex?.value ?? null,
      depreciation: dep?.value ?? null,
      sga: sga?.value ?? null,
      freeCashFlow: fcf,
      totalAssets: assets?.value ?? null,
      assetsCurrent: ca?.value ?? null,
      accountsReceivable: ar?.value ?? null,
      ppe: ppe?.value ?? null,
      totalLiabilities: liab?.value ?? null,
      liabilitiesCurrent: cl?.value ?? null,
      retainedEarnings: re?.value ?? null,
      stockholdersEquity: eq?.value ?? null,
      cashAndEquivalents: cash?.value ?? null,
      longTermDebt: debt?.value ?? null,
      dilutedEps: eps?.value ?? null,
      sharesOutstanding: shares?.value ?? null,
      operatingMarginPct,
      netMarginPct,
      fcfMarginPct,
      debtToEquity,
      filingUrl: primaryRef?.sourceUrl,
      filedAt: primaryRef?.filedAt,
    };
  });

  const latestAnnual = history[0] ?? null;
  const priorAnnual = history[1] ?? null;
  const forensic = computeForensicScorecard(latestAnnual, priorAnnual, restatements);

  const auditHash = computeAuditFingerprint(
    `XBRL|${symbol}|${cik10}|${latestAnnual?.fiscalYear ?? 0}|${latestAnnual?.revenues ?? 0}|${restatements.length}|${forensic.altmanZScore ?? "NA"}|${forensic.beneishMScore ?? "NA"}`
  );

  return {
    symbol: symbol.toUpperCase(),
    entityName,
    cik: cik10,
    jurisdiction: "US_SEC",
    sourceName: "US SEC EDGAR XBRL companyfacts (data.sec.gov)",
    sourceUrl,
    costUsd: 0,
    fetchedAtIso,
    auditHash,
    latestAnnual,
    history,
    restatements: restatements.slice(0, 15),
    forensic,
  };
}

/**
 * Deterministic Forensic Scorecard (Review Fix C + Tier 2 #1):
 *  1. Official Altman (1995) Z''-Score: 6.56*X1 + 3.26*X2 + 6.72*X3 + 1.05*X4
 *     Cutoffs: Z'' > 2.60 (SAFE), 1.10 <= Z'' <= 2.60 (GREY), Z'' < 1.10 (DISTRESS)
 *     Returns INSUFFICIENT_DATA if Working Capital or Retained Earnings are missing (no proxy substitution).
 *  2. Deterministic Beneish (1999) M-Score (8-variable earnings manipulation screen):
 *     M = -4.84 + 0.92*DSRI + 0.528*GMI + 0.404*AQI + 0.892*SGI + 0.115*DEPI - 0.172*SGAI + 4.679*TATA - 0.327*LVGI
 *     Cutoffs: M > -1.78 (FLAGGED_MANIPULATION_RISK), M <= -1.78 (LOW_RISK).
 */
export function computeForensicScorecard(
  latest: AnnualXbrlSnapshot | null,
  prior: AnnualXbrlSnapshot | null,
  restatements: RestatementFlag[]
): ForensicScorecard {
  let altmanZScore: number | null = null;
  let altmanZone: ForensicScorecard["altmanZone"] = "INSUFFICIENT_DATA";
  let beneishMScore: number | null = null;
  let beneishZone: ForensicScorecard["beneishZone"] = "INSUFFICIENT_DATA";
  let cashConversionRatio: number | null = null;

  // 1. Official Altman (1995) Z''-Score (requires exact WC, RE, EBIT, Eq, TL, TA)
  if (
    latest &&
    latest.totalAssets &&
    latest.totalAssets > 0 &&
    latest.assetsCurrent !== null &&
    latest.liabilitiesCurrent !== null &&
    latest.retainedEarnings !== null &&
    latest.operatingIncome !== null &&
    latest.stockholdersEquity !== null &&
    latest.totalLiabilities &&
    latest.totalLiabilities > 0
  ) {
    const x1 = (latest.assetsCurrent - latest.liabilitiesCurrent) / latest.totalAssets;
    const x2 = latest.retainedEarnings / latest.totalAssets;
    const x3 = latest.operatingIncome / latest.totalAssets;
    const x4 = Math.min(latest.stockholdersEquity / latest.totalLiabilities, 15);
    const z = 6.56 * x1 + 3.26 * x2 + 6.72 * x3 + 1.05 * x4;
    altmanZScore = Number(z.toFixed(2));
    altmanZone = z > 2.6 ? "SAFE" : z >= 1.1 ? "GREY" : "DISTRESS";
  }

  // 2. Deterministic Beneish (1999) M-Score (requires 2 consecutive fiscal years of core income/assets/OCF)
  if (
    latest &&
    prior &&
    latest.revenues &&
    prior.revenues &&
    latest.revenues > 0 &&
    prior.revenues > 0 &&
    latest.totalAssets &&
    prior.totalAssets &&
    latest.totalAssets > 0 &&
    prior.totalAssets > 0 &&
    latest.netIncome !== null &&
    latest.operatingCashFlow !== null
  ) {
    const safeRatio = (num: number, den: number, fallback = 1) =>
      Number.isFinite(num) && Number.isFinite(den) && Math.abs(den) > 1e-6
        ? Math.max(0.1, Math.min(5, num / den))
        : fallback;

    const dsri =
      latest.accountsReceivable !== null && prior.accountsReceivable !== null && prior.accountsReceivable > 0
        ? safeRatio(latest.accountsReceivable / latest.revenues, prior.accountsReceivable / prior.revenues, 1)
        : 1;

    const gmLatest = latest.grossProfit !== null ? latest.grossProfit / latest.revenues : null;
    const gmPrior = prior.grossProfit !== null ? prior.grossProfit / prior.revenues : null;
    const gmi = gmLatest !== null && gmPrior !== null && gmLatest > 0 ? safeRatio(gmPrior, gmLatest, 1) : 1;

    const aqLatest =
      latest.assetsCurrent !== null && latest.ppe !== null
        ? Math.max(0, 1 - (latest.assetsCurrent + latest.ppe) / latest.totalAssets)
        : null;
    const aqPrior =
      prior.assetsCurrent !== null && prior.ppe !== null
        ? Math.max(0, 1 - (prior.assetsCurrent + prior.ppe) / prior.totalAssets)
        : null;
    const aqi = aqLatest !== null && aqPrior !== null && aqPrior > 0.01 ? safeRatio(aqLatest, aqPrior, 1) : 1;

    const sgi = safeRatio(latest.revenues, prior.revenues, 1);

    const depRateLatest =
      latest.depreciation !== null && latest.ppe !== null && latest.depreciation + latest.ppe > 0
        ? latest.depreciation / (latest.depreciation + latest.ppe)
        : null;
    const depRatePrior =
      prior.depreciation !== null && prior.ppe !== null && prior.depreciation + prior.ppe > 0
        ? prior.depreciation / (prior.depreciation + prior.ppe)
        : null;
    const depi = depRateLatest && depRatePrior ? safeRatio(depRatePrior, depRateLatest, 1) : 1;

    const sgai =
      latest.sga !== null && prior.sga !== null && prior.sga > 0
        ? safeRatio(latest.sga / latest.revenues, prior.sga / prior.revenues, 1)
        : 1;

    const levLatest =
      latest.totalLiabilities !== null ? latest.totalLiabilities / latest.totalAssets : null;
    const levPrior =
      prior.totalLiabilities !== null ? prior.totalLiabilities / prior.totalAssets : null;
    const lvgi = levLatest !== null && levPrior !== null && levPrior > 0 ? safeRatio(levLatest, levPrior, 1) : 1;

    const tata = Math.max(-0.5, Math.min(0.5, (latest.netIncome - latest.operatingCashFlow) / latest.totalAssets));

    const m =
      -4.84 +
      0.92 * dsri +
      0.528 * gmi +
      0.404 * aqi +
      0.892 * sgi +
      0.115 * depi -
      0.172 * sgai +
      4.679 * tata -
      0.327 * lvgi;

    beneishMScore = Number(m.toFixed(2));
    beneishZone = m > -1.78 ? "FLAGGED_MANIPULATION_RISK" : "LOW_RISK";
  }

  if (
    latest &&
    latest.operatingCashFlow !== null &&
    latest.netIncome !== null &&
    Math.abs(latest.netIncome) > 0
  ) {
    cashConversionRatio = Number((latest.operatingCashFlow / latest.netIncome).toFixed(2));
  }

  const recentRestatements = restatements.filter((r) => r.fiscalYear >= new Date().getFullYear() - 5);
  const restatementSeverity: ForensicScorecard["restatementSeverity"] =
    recentRestatements.length >= 3
      ? "ELEVATED"
      : recentRestatements.length >= 1
      ? "WATCH"
      : "CLEAN";

  return {
    altmanZScore,
    altmanZone,
    beneishMScore,
    beneishZone,
    cashConversionRatio,
    restatementCount: restatements.length,
    restatementSeverity,
    formulaNote:
      "Altman Z'' (1995) = 6.56(WC/TA) + 3.26(RE/TA) + 6.72(EBIT/TA) + 1.05(Eq/TL) [>2.60 SAFE]; Beneish M (1999) [>-1.78 FLAGGED]",
  };
}

/**
 * Fetches & audits official US SEC XBRL fundamentals + restatements + Altman Z'' + Beneish M-Score ($0 keyless).
 */
export async function fetchSecXbrlAudit(symbol: string): Promise<XbrlAuditResponse | null> {
  const key = symbol.trim().toUpperCase();
  const cached = xbrlResponseCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const resolved = await resolveUsCik(key);
  if (!resolved) return null;

  const url = `https://data.sec.gov/api/xbrl/companyfacts/CIK${resolved.cik}.json`;
  const res = await secFetchWithRateLimit(url);
  if (!res.ok) return null;

  const json = (await res.json()) as SecCompanyFactsJson;
  const audit = parseSecCompanyFacts(key, resolved.cik, json);

  xbrlResponseCache.set(key, {
    expiresAt: Date.now() + 15 * 60 * 1000,
    data: audit,
  });

  return audit;
}

export function formatCompactUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return "—";
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  return `${sign}$${abs.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}
