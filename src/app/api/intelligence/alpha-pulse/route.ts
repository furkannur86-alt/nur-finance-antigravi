/**
 * NUR FINANCE — FUTURE DESK ALPHA PULSE API ($0 / 100% KEYLESS OFFICIAL FEEDS)
 *
 * Aggregates 4 live institutional alternative & macro feeds that leap beyond
 * traditional legacy terminals:
 *  1. Polymarket Gamma API — Real-time crowd-priced macro/Fed/geo probabilities
 *  2. US Treasury Fiscal Data API — Daily Debt to the Penny & TGA Liquidity Cash
 *  3. CFTC Commitments of Traders (COT) SODA API — Weekly Hedge Fund vs Asset Manager positioning
 *  4. GDELT 2.0 Global Geopolitical Event Tone API — Real-time macro-geopolitical headlines
 */

import { NextResponse } from "next/server";

export interface PredictionMarketItem {
  id: string;
  title: string;
  slug: string;
  probabilityPct: number | null;
  outcomeLabel: string;
  volume24hUsd: number;
  totalVolumeUsd: number;
  url: string;
}

export interface TreasuryFiscalSnapshot {
  debtDate: string | null;
  totalPublicDebtUsd: number | null;
  debtChangeDailyUsd: number | null;
  tgaDate: string | null;
  tgaBalanceBillionsUsd: number | null;
  source: "us-treasury-fiscal-data";
  live: boolean;
}

export interface CftcCotRow {
  market: string;
  reportDate: string;
  assetMgrNet: number;
  levMoneyNet: number;
  openInterest: number;
}

export interface GdeltMacroArticle {
  title: string;
  url: string;
  domain: string;
  seenDate: string;
  country: string;
}

const NON_FINANCE_RE =
  /\b(counter-strike|dota|valorant|league of legends|esports|nba|nfl|nhl|mlb|ufc|premier league|champions league|la liga|serie a|bundesliga|fifa|tennis|golf|f1|grand prix|vs\.|bo3|bo5|map \d)\b/i;

async function fetchPolymarketTop(): Promise<{ items: PredictionMarketItem[]; live: boolean }> {
  try {
    const res = await fetch(
      "https://gamma-api.polymarket.com/events?active=true&closed=false&order=volume24hr&ascending=false&limit=35",
      {
        headers: { "User-Agent": "NUR-Finance-Terminal/3.2" },
        signal: AbortSignal.timeout(6000),
        cache: "no-store",
      }
    );
    if (!res.ok) return { items: [], live: false };
    const events = (await res.json()) as Array<{
      id?: string;
      title?: string;
      slug?: string;
      volume24hr?: number | string;
      volume?: number | string;
      markets?: Array<{
        groupItemTitle?: string;
        question?: string;
        outcomes?: string;
        outcomePrices?: string;
      }>;
    }>;

    const items: PredictionMarketItem[] = [];
    for (const ev of events ?? []) {
      if (!ev.title || NON_FINANCE_RE.test(ev.title)) continue;
      let probPct: number | null = null;
      let outcomeLabel = "Yes";

      // Pick the leading (highest probability) active outcome across multi-market events
      for (const m of ev.markets ?? []) {
        if (!m?.outcomePrices) continue;
        try {
          const prices = JSON.parse(m.outcomePrices) as string[];
          const outcomes = m.outcomes ? (JSON.parse(m.outcomes) as string[]) : ["Yes", "No"];
          const p0 = Number(prices[0]);
          if (Number.isFinite(p0)) {
            const pct = Math.round(p0 * 1000) / 10;
            if (probPct === null || pct > probPct) {
              probPct = pct;
              outcomeLabel = m.groupItemTitle || outcomes[0] || "Yes";
            }
          }
        } catch {
          // ignore malformed JSON string
        }
      }

      items.push({
        id: String(ev.id ?? ev.slug ?? items.length),
        title: ev.title || "Untitled Event",
        slug: ev.slug || "",
        probabilityPct: probPct,
        outcomeLabel,
        volume24hUsd: Number(ev.volume24hr ?? 0),
        totalVolumeUsd: Number(ev.volume ?? 0),
        url: ev.slug ? `https://polymarket.com/event/${ev.slug}` : "https://polymarket.com",
      });
    }

    return { items: items.slice(0, 10), live: items.length > 0 };
  } catch {
    return { items: [], live: false };
  }
}

async function fetchTreasuryFiscal(): Promise<TreasuryFiscalSnapshot> {
  const base: TreasuryFiscalSnapshot = {
    debtDate: null,
    totalPublicDebtUsd: null,
    debtChangeDailyUsd: null,
    tgaDate: null,
    tgaBalanceBillionsUsd: null,
    source: "us-treasury-fiscal-data",
    live: false,
  };

  try {
    const [debtRes, tgaRes] = await Promise.allSettled([
      fetch(
        "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=2",
        { signal: AbortSignal.timeout(6000), cache: "no-store" }
      ),
      fetch(
        "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/dts/operating_cash_balance?sort=-record_date&page[size]=6",
        { signal: AbortSignal.timeout(6000), cache: "no-store" }
      ),
    ]);

    if (debtRes.status === "fulfilled" && debtRes.value.ok) {
      const dj = (await debtRes.value.json()) as {
        data?: Array<{ record_date: string; tot_pub_debt_out_amt: string }>;
      };
      const rows = dj.data ?? [];
      if (rows[0]) {
        const latest = Number(rows[0].tot_pub_debt_out_amt);
        const prev = rows[1] ? Number(rows[1].tot_pub_debt_out_amt) : null;
        base.debtDate = rows[0].record_date;
        base.totalPublicDebtUsd = Number.isFinite(latest) ? latest : null;
        base.debtChangeDailyUsd =
          prev !== null && Number.isFinite(prev) && Number.isFinite(latest) ? latest - prev : null;
        base.live = true;
      }
    }

    if (tgaRes.status === "fulfilled" && tgaRes.value.ok) {
      const tj = (await tgaRes.value.json()) as {
        data?: Array<{
          record_date: string;
          account_type?: string;
          close_today_bal?: string;
          open_today_bal?: string;
        }>;
      };
      const row = (tj.data ?? []).find(
        (r) =>
          (r.account_type || "").toLowerCase().includes("closing balance") &&
          Number.isFinite(Number(r.open_today_bal ?? r.close_today_bal))
      ) ?? (tj.data ?? []).find((r) => Number.isFinite(Number(r.open_today_bal ?? r.close_today_bal)));

      if (row) {
        const rawBal = row.close_today_bal && row.close_today_bal !== "null"
          ? row.close_today_bal
          : row.open_today_bal;
        const balMillions = Number(rawBal ?? NaN);
        if (Number.isFinite(balMillions) && balMillions > 0) {
          base.tgaDate = row.record_date;
          base.tgaBalanceBillionsUsd = Math.round((balMillions / 1000) * 10) / 10;
          base.live = true;
        }
      }
    }
  } catch {
    // graceful empty
  }

  return base;
}

const KEY_COT_MATCHERS = [
  "E-MINI S&P 500",
  "NASDAQ MINI",
  "EURO FX",
  "JAPANESE YEN",
  "UST 10Y NOTE",
  "BITCOIN",
  "USD INDEX",
];

async function fetchCftcCot(): Promise<{ rows: CftcCotRow[]; live: boolean }> {
  try {
    const res = await fetch(
      "https://publicreporting.cftc.gov/resource/gpe5-46if.json?$order=report_date_as_yyyy_mm_dd%20DESC&$limit=80",
      {
        headers: { "User-Agent": "NUR-Finance-Terminal/3.2" },
        signal: AbortSignal.timeout(7000),
        cache: "no-store",
      }
    );
    if (!res.ok) return { rows: [], live: false };
    const raw = (await res.json()) as Array<Record<string, string>>;
    const seen = new Set<string>();
    const rows: CftcCotRow[] = [];

    for (const r of raw) {
      const name = (r.market_and_exchange_names || "").toUpperCase();
      const matchedKey = KEY_COT_MATCHERS.find((k) => name.includes(k));
      if (!matchedKey || seen.has(matchedKey)) continue;
      seen.add(matchedKey);

      const amLong = Number(r.asset_mgr_positions_long ?? 0);
      const amShort = Number(r.asset_mgr_positions_short ?? 0);
      const lmLong = Number(r.lev_money_positions_long ?? 0);
      const lmShort = Number(r.lev_money_positions_short ?? 0);
      const oi = Number(r.open_interest_all ?? 0);

      rows.push({
        market: matchedKey,
        reportDate: r.report_date_as_yyyy_mm_dd || "",
        assetMgrNet: amLong - amShort,
        levMoneyNet: lmLong - lmShort,
        openInterest: oi,
      });
    }

    return { rows, live: rows.length > 0 };
  } catch {
    return { rows: [], live: false };
  }
}

async function fetchGdeltMacro(): Promise<{ articles: GdeltMacroArticle[]; live: boolean }> {
  try {
    const res = await fetch(
      "https://api.gdeltproject.org/api/v2/doc/doc?query=(central%20bank%20OR%20tariffs%20OR%20oil%20OR%20sanctions%20OR%20inflation)%20sourcelang:eng&mode=ArtList&maxrecords=8&sort=datedesc&format=json",
      {
        signal: AbortSignal.timeout(6000),
        cache: "no-store",
      }
    );
    if (!res.ok) return { articles: [], live: false };
    const json = (await res.json()) as {
      articles?: Array<{
        title?: string;
        url?: string;
        domain?: string;
        seendate?: string;
        sourcecountry?: string;
      }>;
    };
    const articles: GdeltMacroArticle[] = (json.articles ?? []).slice(0, 8).map((a) => ({
      title: a.title || "",
      url: a.url || "",
      domain: a.domain || "",
      seenDate: a.seendate || "",
      country: a.sourcecountry || "Global",
    }));
    return { articles, live: articles.length > 0 };
  } catch {
    return { articles: [], live: false };
  }
}

export async function GET() {
  const t0 = Date.now();
  const [predictionMarkets, treasuryFiscal, cftcCot, gdelt] = await Promise.all([
    fetchPolymarketTop(),
    fetchTreasuryFiscal(),
    fetchCftcCot(),
    fetchGdeltMacro(),
  ]);

  return NextResponse.json(
    {
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - t0,
      costUsd: 0,
      feeds: {
        polymarket: predictionMarkets.live,
        treasuryFiscal: treasuryFiscal.live,
        cftcCot: cftcCot.live,
        gdelt: gdelt.live,
      },
      predictionMarkets: predictionMarkets.items,
      treasuryFiscal,
      cftcCot: cftcCot.rows,
      gdelt: gdelt.articles,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    }
  );
}
