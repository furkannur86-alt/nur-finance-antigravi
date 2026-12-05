/**
 * NUR FINANCE — LIVE BLOOMBERG OPENFIGI v3 SYMBOLOGY API ($0 / NO KEY REQUIRED)
 *
 * Resolves Tickers, ISINs (e.g. US0378331005), CUSIPs, and SEDOLs against
 * Bloomberg's official OpenFIGI v3 mapping service.
 */

import { NextRequest, NextResponse } from "next/server";

export interface OpenFigiMatch {
  figi: string;
  compositeFIGI?: string;
  shareClassFIGI?: string;
  ticker?: string;
  name?: string;
  exchCode?: string;
  marketSector?: string;
  securityType?: string;
  securityType2?: string;
}

function detectIdType(query: string): "ID_ISIN" | "ID_CUSIP" | "TICKER" {
  const clean = query.trim().toUpperCase();
  if (/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(clean)) return "ID_ISIN";
  if (/^[A-Z0-9]{9}$/.test(clean) && /\d/.test(clean)) return "ID_CUSIP";
  return "TICKER";
}

export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("q") || req.nextUrl.searchParams.get("symbol") || "").trim().toUpperCase();
  if (!raw) {
    return NextResponse.json({ error: "Query parameter ?q= or ?symbol= is required" }, { status: 400 });
  }

  const cleanTicker = raw.replace(/\.(O|OQ|N|IS|DE|L|T|PA)$/i, "");
  const idType = detectIdType(cleanTicker);
  const exchCode = req.nextUrl.searchParams.get("exchCode")?.toUpperCase();

  const payload: Record<string, string> = {
    idType,
    idValue: cleanTicker,
  };
  if (exchCode) payload.exchCode = exchCode;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "NUR-Finance-Terminal/3.2 (research@nurfinance.com)",
  };
  if (process.env.OPENFIGI_API_KEY) {
    headers["X-OPENFIGI-APIKEY"] = process.env.OPENFIGI_API_KEY;
  }

  try {
    const res = await fetch("https://api.openfigi.com/v3/mapping", {
      method: "POST",
      headers,
      body: JSON.stringify([payload]),
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          query: raw,
          idType,
          source: "openfigi-v3",
          matches: [],
          error: `OpenFIGI HTTP ${res.status}`,
        },
        { status: 200 }
      );
    }

    const json = (await res.json()) as Array<{ data?: OpenFigiMatch[]; error?: string }>;
    const first = json?.[0];
    const matches = (first?.data ?? []).slice(0, 12);

    return NextResponse.json({
      query: raw,
      resolvedValue: cleanTicker,
      idType,
      source: "openfigi-v3",
      costUsd: 0,
      count: matches.length,
      matches,
      ...(first?.error ? { warning: first.error } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      {
        query: raw,
        idType,
        source: "openfigi-v3",
        matches: [],
        error: err instanceof Error ? err.message : "OpenFIGI request failed",
      },
      { status: 200 }
    );
  }
}
