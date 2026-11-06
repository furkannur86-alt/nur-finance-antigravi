import { NextRequest, NextResponse } from "next/server";
import { fetchOverview as fetchAVOverview } from "@/lib/market/alpha-vantage";
import { fetchProfile as fetchFinnhubProfile, fetchQuote as fetchFinnhubQuote } from "@/lib/market/finnhub";

const EODHD_BASE = "https://eodhd.com/api";

function eodhdToken(): string {
  return process.env.EODHD_API_TOKEN || process.env.EODHD_API_KEY || "";
}

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol");
  if (!symbol) {
    return NextResponse.json({ error: "symbol required" }, { status: 400 });
  }

  // ── Preferred: EODHD (richest payload) ─────────────────────────────────────
  const token = eodhdToken();
  if (token) {
    try {
      const res = await fetch(
        `${EODHD_BASE}/fundamentals/${symbol}?api_token=${token}&fmt=json`,
        { next: { revalidate: 3600 } }
      );
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json(normaliseEODHD(symbol, data));
      }
    } catch {
      // fall through
    }
  }

  // ── Fallback 1: Alpha Vantage OVERVIEW (free tier, limited fields) ─────────
  if (process.env.ALPHA_VANTAGE_API_KEY) {
    const overview = await fetchAVOverview(symbol);
    if (overview && overview.Symbol) {
      return NextResponse.json({ ...normaliseAV(symbol, overview), _source: "alpha-vantage" });
    }
  }

  // ── Fallback 2: Finnhub profile + quote (always-on with free key) ──────────
  if (process.env.FINNHUB_API_KEY) {
    const [profile, quote] = await Promise.all([
      fetchFinnhubProfile(symbol),
      fetchFinnhubQuote(symbol),
    ]);
    if (profile) {
      return NextResponse.json({ ...normaliseFinnhub(symbol, profile, quote), _source: "finnhub" });
    }
  }

  // ── No source — degrade gracefully, 200 with empty payload ─────────────────
  return NextResponse.json(
    {
      general: { code: symbol.split(".")[0], name: symbol, exchange: "", currency: "USD", sector: "", industry: "", description: "", isin: "", logo: "", webURL: "", fullTimeEmployees: 0, ipoDate: "" },
      highlights: {},
      valuation: {},
      dividends: null,
      technicals: null,
      _source: "none",
      _message: "No fundamentals provider configured. Set EODHD_API_TOKEN, ALPHA_VANTAGE_API_KEY, or FINNHUB_API_KEY.",
    },
    { status: 200 }
  );
}

// ─── Normalisers ──────────────────────────────────────────────────────────────
function normaliseEODHD(symbol: string, data: Record<string, Record<string, unknown>>) {
  const g = data.General ?? {};
  const h = data.Highlights ?? {};
  const v = data.Valuation ?? {};
  return {
    general: {
      code: (g.Code as string) ?? symbol.split(".")[0],
      name: (g.Name as string) ?? symbol,
      exchange: (g.Exchange as string) ?? "",
      currency: (g.CurrencyCode as string) ?? "USD",
      sector: (g.Sector as string) ?? "N/A",
      industry: (g.Industry as string) ?? "N/A",
      description: (g.Description as string) ?? "",
      isin: (g.ISIN as string) ?? "",
      logo: (g.LogoURL as string) ?? "",
      webURL: (g.WebURL as string) ?? "",
      fullTimeEmployees: Number(g.FullTimeEmployees ?? 0),
      ipoDate: (g.IPODate as string) ?? "",
    },
    highlights: {
      marketCap: Number(h.MarketCapitalization ?? 0),
      ebitda: Number(h.EBITDA ?? 0),
      peRatio: Number(h.PERatio ?? 0),
      pegRatio: Number(h.PEGRatio ?? 0),
      dividendYield: Number(h.DividendYield ?? 0),
      eps: Number(h.EarningsShare ?? 0),
      bookValue: Number(h.BookValue ?? 0),
      profitMargin: Number(h.ProfitMargin ?? 0),
      operatingMargin: Number(h.OperatingMarginTTM ?? 0),
      roe: Number(h.ReturnOnEquityTTM ?? 0),
      roa: Number(h.ReturnOnAssetsTTM ?? 0),
      revenue: Number(h.RevenueTTM ?? 0),
      revenuePerShare: Number(h.RevenuePerShareTTM ?? 0),
      revenueGrowth: Number(h.QuarterlyRevenueGrowthYOY ?? 0),
      grossProfit: Number(h.GrossProfitTTM ?? 0),
      beta: Number(h.Beta ?? 0),
      "52WeekHigh": Number(h["52WeekHigh"] ?? 0),
      "52WeekLow": Number(h["52WeekLow"] ?? 0),
      "50DayMA": Number(h["50DayMA"] ?? 0),
      "200DayMA": Number(h["200DayMA"] ?? 0),
      sharesOutstanding: Number(h.SharesOutstanding ?? 0),
      wallStreetTarget: Number(h.WallStreetTargetPrice ?? 0),
    },
    valuation: {
      trailingPE: Number(v.TrailingPE ?? 0),
      forwardPE: Number(v.ForwardPE ?? 0),
      priceSales: Number(v.PriceSalesTTM ?? 0),
      priceBook: Number(v.PriceBookMRQ ?? 0),
      enterpriseValue: Number(v.EnterpriseValue ?? 0),
    },
    _source: "eodhd",
  };
}

function normaliseAV(symbol: string, o: Record<string, string>) {
  return {
    general: {
      code: o.Symbol ?? symbol,
      name: o.Name ?? symbol,
      exchange: o.Exchange ?? "",
      currency: o.Currency ?? "USD",
      sector: o.Sector ?? "N/A",
      industry: o.Industry ?? "N/A",
      description: o.Description ?? "",
      isin: "",
      logo: "",
      webURL: o.OfficialSite ?? "",
      fullTimeEmployees: Number(o.FullTimeEmployees ?? 0),
      ipoDate: "",
    },
    highlights: {
      marketCap: Number(o.MarketCapitalization ?? 0),
      peRatio: Number(o.PERatio ?? 0),
      pegRatio: Number(o.PEGRatio ?? 0),
      dividendYield: Number(o.DividendYield ?? 0),
      eps: Number(o.EPS ?? 0),
      bookValue: Number(o.BookValue ?? 0),
      profitMargin: Number(o.ProfitMargin ?? 0),
      operatingMargin: Number(o.OperatingMarginTTM ?? 0),
      roe: Number(o.ReturnOnEquityTTM ?? 0),
      roa: Number(o.ReturnOnAssetsTTM ?? 0),
      revenue: Number(o.RevenueTTM ?? 0),
      beta: Number(o.Beta ?? 0),
      "52WeekHigh": Number(o["52WeekHigh"] ?? 0),
      "52WeekLow": Number(o["52WeekLow"] ?? 0),
      "50DayMA": Number(o["50DayMovingAverage"] ?? 0),
      "200DayMA": Number(o["200DayMovingAverage"] ?? 0),
      sharesOutstanding: Number(o.SharesOutstanding ?? 0),
    },
    valuation: {
      trailingPE: Number(o.TrailingPE ?? 0),
      forwardPE: Number(o.ForwardPE ?? 0),
      priceSales: Number(o.PriceToSalesRatioTTM ?? 0),
      priceBook: Number(o.PriceToBookRatio ?? 0),
      enterpriseValue: 0,
    },
  };
}

function normaliseFinnhub(symbol: string, p: NonNullable<Awaited<ReturnType<typeof fetchFinnhubProfile>>>, q: Awaited<ReturnType<typeof fetchFinnhubQuote>>) {
  return {
    general: {
      code: p.ticker,
      name: p.name,
      exchange: p.exchange,
      currency: p.currency,
      sector: p.industry,
      industry: p.industry,
      description: "",
      isin: "",
      logo: p.logo,
      webURL: p.weburl,
      fullTimeEmployees: 0,
      ipoDate: p.ipo,
    },
    highlights: {
      marketCap: p.marketCap * 1_000_000,
      "52WeekHigh": q?.high ?? 0,
      "52WeekLow": q?.low ?? 0,
    },
    valuation: {},
  };
}
