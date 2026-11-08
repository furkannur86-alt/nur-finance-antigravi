/**
 * SEC EDGAR direct REST helper.
 *
 * SEC EDGAR is a free, no-key public data source. The only requirement is a
 * descriptive User-Agent that identifies the caller + a contact email. The
 * published rate limit is 10 requests/second/IP — this module enforces that
 * cap with an in-process token bucket.
 *
 * Docs: https://www.sec.gov/edgar/sec-api-documentation
 *
 * Endpoints covered:
 *   - https://www.sec.gov/files/company_tickers.json              (ticker → CIK)
 *   - https://data.sec.gov/api/xbrl/companyfacts/CIK{cik10}.json  (all facts)
 *   - https://data.sec.gov/submissions/CIK{cik10}.json            (recent filings)
 *   - https://data.sec.gov/api/xbrl/companyconcept/CIK{cik10}/us-gaap/{tag}.json
 *
 * SSR-safe: no DOM-only / Node-only globals. Callable from Next route handlers
 * (server), Server Components, and Client Components.
 */

// ─── Public types ─────────────────────────────────────────────────────────────

export interface CompanyTicker {
  /** 10-digit zero-padded CIK, as used in URL paths. */
  cik: string;
  /** Upper-case trading symbol. */
  ticker: string;
  /** Legal entity name as registered with the SEC. */
  title: string;
}

export interface CompanyFactUnit {
  val: number;
  end: string;
  fy: number;
  fp: string;
  form: string;
  filed: string;
}

export interface CompanyFact {
  label: string;
  description: string;
  units: Record<string, CompanyFactUnit[]>;
}

export interface CompanyFactsResponse {
  cik: number;
  entityName: string;
  facts: {
    "us-gaap"?: Record<string, CompanyFact>;
    dei?: Record<string, CompanyFact>;
  };
}

export interface RecentFiling {
  accessionNumber: string;
  filingDate: string;
  form: string;
  primaryDocument: string;
  primaryDocDescription: string;
}

// ─── Errors ───────────────────────────────────────────────────────────────────

export class SECError extends Error {
  readonly status: number;
  readonly url: string;
  constructor(status: number, url: string, message?: string) {
    super(message ?? `SEC EDGAR responded ${status} for ${url}`);
    this.name = "SECError";
    this.status = status;
    this.url = url;
  }
}

// ─── User-Agent ───────────────────────────────────────────────────────────────

function userAgent(): string {
  const env =
    (typeof process !== "undefined" && process.env
      ? process.env.SEC_USER_AGENT ?? process.env.SEC_EDGAR_USER_AGENT
      : undefined) ?? "";
  return env.trim() || "NUR Finance research@nurfinance.ai";
}

// ─── Rate limiter (token bucket, 10 req/sec) ──────────────────────────────────

const BUCKET_CAPACITY = 10;
const REFILL_PER_MS = 10 / 1000; // tokens per millisecond

interface Bucket {
  tokens: number;
  lastRefill: number;
}

const bucket: Bucket = { tokens: BUCKET_CAPACITY, lastRefill: Date.now() };

function refill(): void {
  const now = Date.now();
  const elapsed = now - bucket.lastRefill;
  if (elapsed <= 0) return;
  bucket.tokens = Math.min(
    BUCKET_CAPACITY,
    bucket.tokens + elapsed * REFILL_PER_MS,
  );
  bucket.lastRefill = now;
}

async function acquireToken(): Promise<void> {
  // Cooperative loop; each miss sleeps just long enough to earn one token.
  // Safe for parallel callers — each one re-reads the bucket after its wait.
   
  while (true) {
    refill();
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return;
    }
    const need = 1 - bucket.tokens;
    const waitMs = Math.max(5, Math.ceil(need / REFILL_PER_MS));
    await new Promise<void>((resolve) => setTimeout(resolve, waitMs));
  }
}

// ─── Low-level fetch ──────────────────────────────────────────────────────────

async function secFetch(url: string): Promise<Response> {
  await acquireToken();
  return fetch(url, {
    headers: {
      "User-Agent": userAgent(),
      Accept: "application/json",
    },
  });
}

/**
 * Returns parsed JSON on 2xx, `null` on 404, throws `SECError` on 429 / 5xx
 * or other non-2xx responses.
 */
async function secGetJSON<T>(url: string): Promise<T | null> {
  const res = await secFetch(url);
  if (res.status === 404) return null;
  if (res.status === 429 || res.status >= 500) {
    throw new SECError(res.status, url);
  }
  if (!res.ok) throw new SECError(res.status, url);
  return (await res.json()) as T;
}

// ─── CIK utilities ────────────────────────────────────────────────────────────

/** Normalises any CIK input (number, `"320193"`, `"CIK0000320193"`) to 10 digits. */
export function padCIK(cik: string | number): string {
  const digits = String(cik).replace(/^CIK/i, "").replace(/\D/g, "");
  if (!digits) throw new SECError(400, "", `Invalid CIK: ${String(cik)}`);
  return digits.padStart(10, "0");
}

// ─── Ticker cache (module-scope, 1 hour TTL) ──────────────────────────────────

interface TickerCache {
  byTicker: Map<string, CompanyTicker>;
  fetchedAt: number;
}
const TICKER_TTL_MS = 60 * 60 * 1000;
let tickerCache: TickerCache | null = null;
let tickerInflight: Promise<TickerCache> | null = null;

type RawTickerRow = { cik_str: number; ticker: string; title: string };
type RawTickerMap = Record<string, RawTickerRow>;

async function loadTickerCache(): Promise<TickerCache> {
  if (tickerCache && Date.now() - tickerCache.fetchedAt < TICKER_TTL_MS) {
    return tickerCache;
  }
  if (tickerInflight) return tickerInflight;

  tickerInflight = (async () => {
    const raw = await secGetJSON<RawTickerMap>(
      "https://www.sec.gov/files/company_tickers.json",
    );
    const byTicker = new Map<string, CompanyTicker>();
    if (raw) {
      for (const row of Object.values(raw)) {
        const entry: CompanyTicker = {
          cik: padCIK(row.cik_str),
          ticker: String(row.ticker).toUpperCase(),
          title: String(row.title),
        };
        byTicker.set(entry.ticker, entry);
      }
    }
    const cache: TickerCache = { byTicker, fetchedAt: Date.now() };
    tickerCache = cache;
    tickerInflight = null;
    return cache;
  })();

  try {
    return await tickerInflight;
  } catch (err) {
    tickerInflight = null;
    throw err;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function getCompanyByTicker(
  ticker: string,
): Promise<CompanyTicker | null> {
  if (!ticker) return null;
  const cache = await loadTickerCache();
  return cache.byTicker.get(ticker.toUpperCase()) ?? null;
}

export async function getCompanyFacts(
  cik: string | number,
): Promise<CompanyFactsResponse> {
  const cik10 = padCIK(cik);
  const url = `https://data.sec.gov/api/xbrl/companyfacts/CIK${cik10}.json`;
  const data = await secGetJSON<CompanyFactsResponse>(url);
  if (!data) throw new SECError(404, url, `No company facts for CIK ${cik10}`);
  return data;
}

interface SubmissionsResponse {
  filings?: {
    recent?: {
      accessionNumber?: string[];
      filingDate?: string[];
      form?: string[];
      primaryDocument?: string[];
      primaryDocDescription?: string[];
      reportDate?: string[];
      acceptanceDateTime?: string[];
      size?: number[];
    };
  };
}

export async function getRecentFilings(
  cik: string | number,
  opts?: { limit?: number; form?: "10-K" | "10-Q" | "8-K" | "S-1" },
): Promise<RecentFiling[]> {
  const cik10 = padCIK(cik);
  const url = `https://data.sec.gov/submissions/CIK${cik10}.json`;
  const data = await secGetJSON<SubmissionsResponse>(url);
  const recent = data?.filings?.recent;
  if (!recent || !recent.accessionNumber) return [];
  const n = recent.accessionNumber.length;
  const out: RecentFiling[] = [];
  const limit = opts?.limit ?? Infinity;
  for (let i = 0; i < n; i++) {
    const form = recent.form?.[i] ?? "";
    if (opts?.form && form !== opts.form) continue;
    out.push({
      accessionNumber: recent.accessionNumber[i] ?? "",
      filingDate: recent.filingDate?.[i] ?? "",
      form,
      primaryDocument: recent.primaryDocument?.[i] ?? "",
      primaryDocDescription: recent.primaryDocDescription?.[i] ?? "",
    });
    if (out.length >= limit) break;
  }
  return out;
}

export async function getFinancialConcept(
  cik: string | number,
  concept: string,
): Promise<CompanyFact | null> {
  const cik10 = padCIK(cik);
  const url = `https://data.sec.gov/api/xbrl/companyconcept/CIK${cik10}/us-gaap/${encodeURIComponent(concept)}.json`;
  return secGetJSON<CompanyFact>(url);
}

// ─── Test hooks (internal) ────────────────────────────────────────────────────

/** @internal — clears the module-scope ticker cache; for use in unit tests. */
export function __resetTickerCache(): void {
  tickerCache = null;
  tickerInflight = null;
}

/** @internal — refills the rate-limit bucket; for use in unit tests. */
export function __resetRateLimiter(): void {
  bucket.tokens = BUCKET_CAPACITY;
  bucket.lastRefill = Date.now();
}

// ─── Backward-compat shims (existing consumers) ───────────────────────────────
// src/app/live-snapshot/page.tsx imports `fetchRecentFilings` — preserve it.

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

export async function cikFromTicker(ticker: string): Promise<string | null> {
  const row = await getCompanyByTicker(ticker);
  return row ? row.cik : null;
}

export async function fetchRecentFilings(
  ticker: string,
  forms?: string[],
): Promise<SECFiling[]> {
  const cik = await cikFromTicker(ticker);
  if (!cik) return [];
  const url = `https://data.sec.gov/submissions/CIK${cik}.json`;
  let data: SubmissionsResponse | null = null;
  try {
    data = await secGetJSON<SubmissionsResponse>(url);
  } catch {
    return [];
  }
  const recent = data?.filings?.recent;
  if (!recent || !recent.form) return [];
  const n = recent.form.length;
  const out: SECFiling[] = [];
  for (let i = 0; i < n; i++) {
    const form = recent.form[i] ?? "";
    if (forms && !forms.includes(form)) continue;
    out.push({
      form,
      filingDate: recent.filingDate?.[i] ?? "",
      reportDate: recent.reportDate?.[i] ?? "",
      acceptanceDateTime: recent.acceptanceDateTime?.[i] ?? "",
      accessionNumber: recent.accessionNumber?.[i] ?? "",
      primaryDocument: recent.primaryDocument?.[i] ?? "",
      primaryDocDescription: recent.primaryDocDescription?.[i] ?? "",
      size: recent.size?.[i] ?? 0,
    });
  }
  return out;
}
