/**
 * NUR FINANCE — OFFICIAL US SEC EDGAR XBRL (`companyfacts`) & POINT-IN-TIME RESTATEMENT AUDITOR
 *
 * Data source: https://data.sec.gov/api/xbrl/companyfacts/CIK{10d}.json ($0, keyless, official US-GAAP)
 * Rate-limit & privacy compliant: generic org User-Agent (zero personal email), 15-min in-memory cache.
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
  TotalAssets: {
    tags: ["Assets"],
    unit: "USD",
  },
  TotalLiabilities: {
    tags: ["Liabilities"],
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
    const res = await fetch("https://www.sec.gov/files/company_tickers.json", {
      headers: { "User-Agent": SEC_USER_AGENT, Accept: "application/json" },
      cache: "no-store",
    });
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
 * Pure deterministic parser & Point-in-Time Restatement Auditor over SEC `companyfacts` JSON.
 * Exported separately so unit tests can verify restatement & forensic math with zero network I/O.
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
        // Focus on official annual 10-K / 10-K/A / 20-F filings for clean comparability & restatement diffing
        const isAnnualForm = /^(10-K|10-K\/A|20-F|20-F\/A)$/i.test(e.form);
        if (!isAnnualForm) continue;

        // For duration concepts (has start & end), require ~full fiscal year (>= 300 days) to avoid quarterly bleed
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

  // Group by (concept, periodEnd) for latest values, and by (concept, rawTag, periodEnd) for true restatements
  // (Excludes per-share/share-count concepts whose prior periods are retroactively adjusted for stock splits)
  const SPLIT_SENSITIVE_CONCEPTS = new Set<CanonicalConceptKey>(["DilutedEPS", "SharesOutstanding"]);
  const byConceptPeriod = new Map<string, NormalizedFact[]>();
  const byTagPeriod = new Map<string, NormalizedFact[]>();
  for (const f of allNormalized) {
    const k = `${f.concept}|${f.periodEnd}`;
    const list = byConceptPeriod.get(k);
    if (list) list.push(f);
    else byConceptPeriod.set(k, [f]);

    if (!SPLIT_SENSITIVE_CONCEPTS.has(f.concept)) {
      const tk = `${f.concept}|${f.rawTag}|${f.periodEnd}`;
      const tlist = byTagPeriod.get(tk);
      if (tlist) tlist.push(f);
      else byTagPeriod.set(tk, [f]);
    }
  }

  const restatements: RestatementFlag[] = [];
  const latestFactByConceptYear = new Map<string, NormalizedFact>();

  for (const [, facts] of byConceptPeriod.entries()) {
    const sorted = [...facts].sort((a, b) => a.filedAt.localeCompare(b.filedAt));
    const latest = sorted[sorted.length - 1];
    const cyKey = `${latest.concept}|${latest.fiscalYear}`;
    const existing = latestFactByConceptYear.get(cyKey);
    if (!existing || latest.filedAt >= existing.filedAt) {
      latestFactByConceptYear.set(cyKey, latest);
    }
  }

  for (const [, facts] of byTagPeriod.entries()) {
    const sorted = [...facts].sort((a, b) => a.filedAt.localeCompare(b.filedAt));
    const earliest = sorted[0];
    const latest = sorted[sorted.length - 1];

    // Detect genuine material restatement across distinct filing accessions (>= 1.0% revision on identical GAAP tag)
    if (
      earliest.accn !== latest.accn &&
      Math.abs(earliest.value) > 0 &&
      Math.abs(latest.value - earliest.value) / Math.abs(earliest.value) >= 0.01
    ) {
      const deltaPct = Number(
        (((latest.value - earliest.value) / Math.abs(earliest.value)) * 100).toFixed(2)
      );
      restatements.push({
        concept: latest.concept,
        fiscalYear: latest.fiscalYear,
        fiscalPeriod: latest.fiscalPeriod,
        originalValue: earliest.value,
        restatedValue: latest.value,
        deltaPct,
        unit: latest.unit,
        originalFiledAt: earliest.filedAt,
        restatedFiledAt: latest.filedAt,
        originalAccn: earliest.accn,
        restatedAccn: latest.accn,
        originalFilingUrl: earliest.sourceUrl,
        restatedFilingUrl: latest.sourceUrl,
        tagChanged: earliest.rawTag !== latest.rawTag,
        originalTag: earliest.rawTag,
        restatedTag: latest.rawTag,
      });
    }
  }

  // Sort restatements newest-first, highest absolute delta first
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
    const op = get("OperatingIncome");
    const ni = get("NetIncome");
    const ocf = get("OperatingCashFlow");
    const capex = get("CapEx");
    const assets = get("TotalAssets");
    const liab = get("TotalLiabilities");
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
      operatingIncome: op?.value ?? null,
      netIncome: ni?.value ?? null,
      operatingCashFlow: ocf?.value ?? null,
      capEx: capex?.value ?? null,
      freeCashFlow: fcf,
      totalAssets: assets?.value ?? null,
      totalLiabilities: liab?.value ?? null,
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
  const forensic = computeForensicScorecard(latestAnnual, restatements);

  const auditHash = computeAuditFingerprint(
    `XBRL|${symbol}|${cik10}|${latestAnnual?.fiscalYear ?? 0}|${latestAnnual?.revenues ?? 0}|${restatements.length}`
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
 * Deterministic Forensic Scorecard (Altman Z-Proxy + Earnings Cash Conversion + Restatement Audit).
 */
export function computeForensicScorecard(
  latest: AnnualXbrlSnapshot | null,
  restatements: RestatementFlag[]
): ForensicScorecard {
  let altmanZScore: number | null = null;
  let altmanZone: ForensicScorecard["altmanZone"] = "INSUFFICIENT_DATA";
  let cashConversionRatio: number | null = null;

  if (latest && latest.totalAssets && latest.totalAssets > 0) {
    const ebitToAssets = (latest.operatingIncome ?? 0) / latest.totalAssets;
    const revToAssets = (latest.revenues ?? 0) / latest.totalAssets;
    const cashToAssets = (latest.cashAndEquivalents ?? 0) / latest.totalAssets;
    const eqToLiab =
      latest.totalLiabilities && latest.totalLiabilities > 0 && latest.stockholdersEquity !== null
        ? Math.min(latest.stockholdersEquity / latest.totalLiabilities, 10)
        : 1.5;

    // Book-value institutional Z''-Score variant (Altman 1995 non-manufacturing/general)
    const z = 1.2 * cashToAssets + 3.3 * ebitToAssets + 0.6 * eqToLiab + 1.0 * revToAssets;
    altmanZScore = Number(z.toFixed(2));
    altmanZone = z >= 2.99 ? "SAFE" : z >= 1.81 ? "GREY" : "DISTRESS";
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
    cashConversionRatio,
    restatementCount: restatements.length,
    restatementSeverity,
    formulaNote:
      "Z-Proxy = 1.2(Cash/Assets) + 3.3(EBIT/Assets) + 0.6(Equity/Liabilities) + 1.0(Rev/Assets); CashConv = OCF/NetIncome",
  };
}

/**
 * Fetches & audits official US SEC XBRL fundamentals + restatements for a US ticker ($0 keyless).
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
  const res = await fetch(url, {
    headers: { "User-Agent": SEC_USER_AGENT, Accept: "application/json" },
    cache: "no-store",
  });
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
