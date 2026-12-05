/**
 * NUR FINANCE — MULTI-JURISDICTION $0 OFFICIAL XBRL FUNDAMENTALS & RESTATEMENT TYPES
 *
 * Implements PART E Tier 1 (P4):
 *  - US_SEC: Official SEC EDGAR `data.sec.gov/api/xbrl/companyfacts/CIK{10d}.json`
 *  - EU_ESEF: Official XBRL International `filings.xbrl.org/api/filings` (ESMA ESEF)
 *  - TR_KAP: Best-effort disclosure metadata (explicitly flagged non-primary until official JSON API exists)
 */

export type Jurisdiction = "US_SEC" | "EU_ESEF" | "TR_KAP";

export type CanonicalConceptKey =
  | "Revenues"
  | "OperatingIncome"
  | "NetIncome"
  | "OperatingCashFlow"
  | "CapEx"
  | "TotalAssets"
  | "TotalLiabilities"
  | "StockholdersEquity"
  | "CashAndEquivalents"
  | "LongTermDebt"
  | "DilutedEPS"
  | "SharesOutstanding";

export interface NormalizedFact {
  cik?: string;
  isin?: string;
  lei?: string;
  concept: CanonicalConceptKey;
  rawTag: string;
  value: number;
  unit: string;
  fiscalYear: number;
  fiscalPeriod: "FY" | "Q1" | "Q2" | "Q3" | "Q4";
  form: string;
  accn: string;
  filedAt: string;
  periodEnd: string;
  sourceUrl: string;
  jurisdiction: Jurisdiction;
}

export interface RestatementFlag {
  concept: CanonicalConceptKey;
  fiscalYear: number;
  fiscalPeriod: "FY" | "Q1" | "Q2" | "Q3" | "Q4";
  originalValue: number;
  restatedValue: number;
  deltaPct: number;
  unit: string;
  originalFiledAt: string;
  restatedFiledAt: string;
  originalAccn: string;
  restatedAccn: string;
  originalFilingUrl: string;
  restatedFilingUrl: string;
  tagChanged: boolean;
  originalTag: string;
  restatedTag: string;
}

export interface AnnualXbrlSnapshot {
  fiscalYear: number;
  revenues: number | null;
  operatingIncome: number | null;
  netIncome: number | null;
  operatingCashFlow: number | null;
  capEx: number | null;
  freeCashFlow: number | null;
  totalAssets: number | null;
  totalLiabilities: number | null;
  stockholdersEquity: number | null;
  cashAndEquivalents: number | null;
  longTermDebt: number | null;
  dilutedEps: number | null;
  sharesOutstanding: number | null;
  operatingMarginPct: number | null;
  netMarginPct: number | null;
  fcfMarginPct: number | null;
  debtToEquity: number | null;
  filingUrl?: string;
  filedAt?: string;
}

export interface ForensicScorecard {
  altmanZScore: number | null;
  altmanZone: "SAFE" | "GREY" | "DISTRESS" | "INSUFFICIENT_DATA";
  cashConversionRatio: number | null; // OCF / NetIncome (>1.0 = high earnings quality)
  restatementCount: number;
  restatementSeverity: "CLEAN" | "WATCH" | "ELEVATED";
  formulaNote: string;
}

export interface XbrlAuditResponse {
  symbol: string;
  entityName: string;
  cik?: string;
  jurisdiction: Jurisdiction;
  sourceName: string;
  sourceUrl: string;
  costUsd: 0;
  fetchedAtIso: string;
  auditHash: string;
  latestAnnual: AnnualXbrlSnapshot | null;
  history: AnnualXbrlSnapshot[]; // Up to 10 fiscal years
  restatements: RestatementFlag[];
  forensic: ForensicScorecard;
  esefFilings?: EsefFilingRecord[];
  note?: string;
}

export interface EsefFilingRecord {
  id: string;
  entityName: string;
  country: string;
  periodEnd: string;
  processedAt: string;
  packageUrl?: string;
  viewerUrl?: string;
  jsonUrl?: string;
  errorCount: number;
  warningCount: number;
}
