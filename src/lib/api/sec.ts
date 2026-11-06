/**
 * SEC EDGAR direct API client.
 * FREE, no key needed — SEC public data.
 *
 * API docs: https://www.sec.gov/edgar/sec-api-documentation
 * Rate limit: 10 req/sec per IP. Caller must send a User-Agent identifying
 * the application + contact email (SEC requirement; requests without it 403).
 *
 * Common uses:
 *   - CIK lookup by ticker
 *   - Company filings (10-K, 10-Q, 8-K, Form 4 insider, 13F institutional)
 *   - Latest financial facts (`companyfacts`)
 */

const UA =
  process.env.SEC_EDGAR_USER_AGENT ||
  "NUR Finance Terminal nur-finance@nur.finance";

async function get<T>(url: string, revalidateSec = 3600): Promise<T | null> {
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      next: { revalidate: revalidateSec },
    });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

// ─── Ticker → CIK mapping ─────────────────────────────────────────────────────
let tickerMapCache: Record<string, { cik: number; title: string }> | null = null;

export async function loadTickerMap(): Promise<Record<string, { cik: number; title: string }>> {
  if (tickerMapCache) return tickerMapCache;
  const raw = await get<Record<string, { cik_str: number; ticker: string; title: string }>>(
    "https://www.sec.gov/files/company_tickers.json",
    86400
  );
  if (!raw) return {};
  const out: Record<string, { cik: number; title: string }> = {};
  for (const row of Object.values(raw)) {
    out[row.ticker.toUpperCase()] = { cik: row.cik_str, title: row.title };
  }
  tickerMapCache = out;
  return out;
}

export async function cikFromTicker(ticker: string): Promise<string | null> {
  const map = await loadTickerMap();
  const row = map[ticker.toUpperCase()];
  if (!row) return null;
  return String(row.cik).padStart(10, "0");
}

// ─── Company submissions (recent filings) ─────────────────────────────────────
export interface SECFiling {
  form: string;
  filingDate: string;
  reportDate: string;
  acceptanceDateTime: string;
  accessionNumber: string;
  primaryDocument: string;
  primaryDocDescription: string;
  size: number;
}

export async function fetchRecentFilings(ticker: string, forms?: string[]): Promise<SECFiling[]> {
  const cik = await cikFromTicker(ticker);
  if (!cik) return [];
  const data = await get<{
    filings?: { recent?: Record<string, (string | number)[]> };
  }>(`https://data.sec.gov/submissions/CIK${cik}.json`, 1800);
  const recent = data?.filings?.recent;
  if (!recent) return [];
  const n = (recent.form ?? []).length;
  const out: SECFiling[] = [];
  for (let i = 0; i < n; i++) {
    const form = String(recent.form?.[i] ?? "");
    if (forms && !forms.includes(form)) continue;
    out.push({
      form,
      filingDate: String(recent.filingDate?.[i] ?? ""),
      reportDate: String(recent.reportDate?.[i] ?? ""),
      acceptanceDateTime: String(recent.acceptanceDateTime?.[i] ?? ""),
      accessionNumber: String(recent.accessionNumber?.[i] ?? ""),
      primaryDocument: String(recent.primaryDocument?.[i] ?? ""),
      primaryDocDescription: String(recent.primaryDocDescription?.[i] ?? ""),
      size: Number(recent.size?.[i] ?? 0),
    });
  }
  return out;
}

// ─── Latest financial facts (as-reported numbers from filings) ───────────────
export interface CompanyFact {
  tag: string;
  unit: string;
  value: number;
  asOf: string;      // reporting period end
  filed: string;     // filing date
  accn: string;      // accession number
  form: string;      // 10-K, 10-Q
  fp: string;        // FY, Q1..Q4
  fy: number;
}

/**
 * Pulls the most recent value of a US-GAAP tag.
 *   tag — e.g. "Revenues", "NetIncomeLoss", "Assets", "StockholdersEquity"
 */
export async function fetchFact(ticker: string, tag: string, unit = "USD"): Promise<CompanyFact | null> {
  const cik = await cikFromTicker(ticker);
  if (!cik) return null;
  const data = await get<{
    facts?: { "us-gaap"?: Record<string, { units?: Record<string, Array<Record<string, unknown>>> }> };
  }>(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik}.json`, 3600);
  const points = data?.facts?.["us-gaap"]?.[tag]?.units?.[unit] ?? [];
  if (!points.length) return null;
  const last = points.sort((a, b) => String(a.end).localeCompare(String(b.end))).at(-1)!;
  return {
    tag,
    unit,
    value: Number(last.val ?? 0),
    asOf: String(last.end ?? ""),
    filed: String(last.filed ?? ""),
    accn: String(last.accn ?? ""),
    form: String(last.form ?? ""),
    fp: String(last.fp ?? ""),
    fy: Number(last.fy ?? 0),
  };
}

// ─── Convenience: compact financial snapshot ──────────────────────────────────
export async function fetchSnapshot(ticker: string): Promise<{
  ticker: string;
  cik: string | null;
  revenue: CompanyFact | null;
  netIncome: CompanyFact | null;
  assets: CompanyFact | null;
  equity: CompanyFact | null;
}> {
  const cik = await cikFromTicker(ticker);
  if (!cik) {
    return { ticker, cik: null, revenue: null, netIncome: null, assets: null, equity: null };
  }
  const [revenue, netIncome, assets, equity] = await Promise.all([
    fetchFact(ticker, "Revenues"),
    fetchFact(ticker, "NetIncomeLoss"),
    fetchFact(ticker, "Assets"),
    fetchFact(ticker, "StockholdersEquity"),
  ]);
  return { ticker, cik, revenue, netIncome, assets, equity };
}
