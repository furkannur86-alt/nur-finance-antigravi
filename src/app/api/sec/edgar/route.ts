/**
 * NUR FINANCE — LIVE SEC EDGAR SUBMISSIONS & OFFICIAL FILINGS API ($0 / NO KEY REQUIRED)
 *
 * Queries official US SEC data.sec.gov endpoints directly:
 *  - Ticker -> 10-digit CIK resolution via sec.gov/files/company_tickers.json (cached)
 *  - Recent 10-K, 10-Q, 8-K, Form 4 filings with direct clickable sec.gov Archive links
 */

import { NextRequest, NextResponse } from "next/server";

const SEC_USER_AGENT =
  process.env.SEC_EDGAR_USER_AGENT || "NUR-Finance-Terminal/3.2 (contact@nurfinance.com)";

interface TickerCikEntry {
  cik_str: number;
  ticker: string;
  title: string;
}

let tickerMapCache: { loadedAt: number; map: Map<string, { cik: string; title: string }> } | null = null;
const TICKER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function resolveCik(ticker: string): Promise<{ cik: string; title: string } | null> {
  const up = ticker.trim().toUpperCase().replace(/\.(O|OQ|N|US)$/i, "");
  const now = Date.now();

  if (!tickerMapCache || now - tickerMapCache.loadedAt > TICKER_CACHE_TTL_MS) {
    const res = await fetch("https://www.sec.gov/files/company_tickers.json", {
      headers: { "User-Agent": SEC_USER_AGENT },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const raw = (await res.json()) as Record<string, TickerCikEntry>;
    const map = new Map<string, { cik: string; title: string }>();
    for (const entry of Object.values(raw)) {
      if (entry?.ticker && entry?.cik_str != null) {
        map.set(entry.ticker.toUpperCase(), {
          cik: String(entry.cik_str).padStart(10, "0"),
          title: entry.title || entry.ticker,
        });
      }
    }
    tickerMapCache = { loadedAt: now, map };
  }

  return tickerMapCache.map.get(up) ?? null;
}

export interface SecFilingItem {
  form: string;
  filingDate: string;
  reportDate: string;
  accessionNumber: string;
  primaryDocument: string;
  description: string;
  url: string;
}

export async function GET(req: NextRequest) {
  const symbol = (req.nextUrl.searchParams.get("symbol") || "AAPL").trim().toUpperCase();
  const limit = Math.min(25, Math.max(5, parseInt(req.nextUrl.searchParams.get("limit") || "12", 10) || 12));

  try {
    const resolved = await resolveCik(symbol);
    if (!resolved) {
      return NextResponse.json({
        symbol,
        source: "sec-edgar",
        found: false,
        filings: [],
        message: `No SEC CIK found for ${symbol} (SEC EDGAR covers US-listed issuers & ADR filings).`,
      });
    }

    const subRes = await fetch(`https://data.sec.gov/submissions/CIK${resolved.cik}.json`, {
      headers: { "User-Agent": SEC_USER_AGENT },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!subRes.ok) {
      return NextResponse.json({
        symbol,
        cik: resolved.cik,
        companyName: resolved.title,
        source: "sec-edgar",
        found: true,
        filings: [],
        error: `SEC EDGAR returned HTTP ${subRes.status}`,
      });
    }

    const sub = (await subRes.json()) as {
      name?: string;
      sicDescription?: string;
      exchanges?: string[];
      filings?: {
        recent?: {
          form?: string[];
          filingDate?: string[];
          reportDate?: string[];
          accessionNumber?: string[];
          primaryDocument?: string[];
          primaryDocDescription?: string[];
        };
      };
    };

    const recent = sub.filings?.recent;
    const forms = recent?.form ?? [];
    const filingDates = recent?.filingDate ?? [];
    const reportDates = recent?.reportDate ?? [];
    const accessions = recent?.accessionNumber ?? [];
    const docs = recent?.primaryDocument ?? [];
    const descs = recent?.primaryDocDescription ?? [];

    const cikNum = String(Number(resolved.cik));
    const filings: SecFilingItem[] = [];
    const keyForms = new Set(["10-K", "10-Q", "8-K", "4", "13F-HR", "20-F", "6-K", "DEF 14A", "S-1"]);

    for (let i = 0; i < forms.length && filings.length < limit; i++) {
      const form = forms[i] || "";
      if (!keyForms.has(form)) continue;
      const acc = accessions[i] || "";
      const accClean = acc.replace(/-/g, "");
      const doc = docs[i] || "";
      filings.push({
        form,
        filingDate: filingDates[i] || "",
        reportDate: reportDates[i] || "",
        accessionNumber: acc,
        primaryDocument: doc,
        description: descs[i] || form,
        url: accClean && doc
          ? `https://www.sec.gov/Archives/edgar/data/${cikNum}/${accClean}/${doc}`
          : `https://www.sec.gov/edgar/browse/?CIK=${resolved.cik}`,
      });
    }

    return NextResponse.json({
      symbol,
      cik: resolved.cik,
      companyName: sub.name || resolved.title,
      sicDescription: sub.sicDescription || "",
      exchanges: sub.exchanges || [],
      source: "sec-edgar",
      costUsd: 0,
      found: true,
      count: filings.length,
      filings,
    });
  } catch (err) {
    return NextResponse.json({
      symbol,
      source: "sec-edgar",
      found: false,
      filings: [],
      error: err instanceof Error ? err.message : "SEC EDGAR fetch failed",
    });
  }
}
