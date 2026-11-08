import { NextRequest, NextResponse } from "next/server";

const EODHD_BASE = "https://eodhd.com/api";

function getApiToken(): string {
  return process.env.EODHD_API_TOKEN || "";
}

const MOCK_SCREENER = [
  { code: "AAPL", name: "Apple Inc.", exchange: "US", sector: "Technology", industry: "Consumer Electronics", marketCap: 3.4e12, peRatio: 33.2, price: 198, change: 1.42, changePercent: 0.72, volume: 54000000, dividendYield: 0.51, eps: 5.96, beta: 1.24, "52WeekHigh": 210, "52WeekLow": 164, revenue: 3.83e11 },
  { code: "MSFT", name: "Microsoft Corp.", exchange: "US", sector: "Technology", industry: "Software", marketCap: 3.1e12, peRatio: 36.8, price: 425, change: -0.85, changePercent: -0.20, volume: 22000000, dividendYield: 0.72, eps: 11.54, beta: 0.89, "52WeekHigh": 445, "52WeekLow": 360, revenue: 2.27e11 },
  { code: "NVDA", name: "NVIDIA Corp.", exchange: "US", sector: "Technology", industry: "Semiconductors", marketCap: 2.9e12, peRatio: 62.5, price: 875, change: 12.30, changePercent: 1.42, volume: 48000000, dividendYield: 0.02, eps: 14.0, beta: 1.67, "52WeekHigh": 950, "52WeekLow": 470, revenue: 7.9e10 },
  { code: "GOOGL", name: "Alphabet Inc.", exchange: "US", sector: "Technology", industry: "Internet", marketCap: 2.2e12, peRatio: 25.1, price: 176, change: 0.55, changePercent: 0.31, volume: 25000000, dividendYield: 0.0, eps: 7.02, beta: 1.06, "52WeekHigh": 185, "52WeekLow": 130, revenue: 3.28e11 },
  { code: "AMZN", name: "Amazon.com Inc.", exchange: "US", sector: "Consumer Cyclical", industry: "E-Commerce", marketCap: 1.9e12, peRatio: 58.3, price: 185, change: -0.92, changePercent: -0.50, volume: 35000000, dividendYield: 0.0, eps: 3.17, beta: 1.15, "52WeekHigh": 195, "52WeekLow": 140, revenue: 5.75e11 },
  { code: "META", name: "Meta Platforms", exchange: "US", sector: "Technology", industry: "Social Media", marketCap: 1.3e12, peRatio: 27.4, price: 505, change: 3.10, changePercent: 0.62, volume: 18000000, dividendYield: 0.40, eps: 18.43, beta: 1.21, "52WeekHigh": 530, "52WeekLow": 390, revenue: 1.35e11 },
  { code: "TSLA", name: "Tesla Inc.", exchange: "US", sector: "Consumer Cyclical", industry: "Auto Manufacturers", marketCap: 7.9e11, peRatio: 78.2, price: 248, change: -4.20, changePercent: -1.67, volume: 85000000, dividendYield: 0.0, eps: 3.17, beta: 2.04, "52WeekHigh": 300, "52WeekLow": 138, revenue: 9.67e10 },
  { code: "JPM", name: "JPMorgan Chase", exchange: "US", sector: "Financial Services", industry: "Banks", marketCap: 5.8e11, peRatio: 11.9, price: 198, change: 0.88, changePercent: 0.45, volume: 10000000, dividendYield: 2.21, eps: 16.63, beta: 1.05, "52WeekHigh": 205, "52WeekLow": 150, revenue: 1.54e11 },
  { code: "JNJ", name: "Johnson & Johnson", exchange: "US", sector: "Healthcare", industry: "Pharmaceuticals", marketCap: 3.9e11, peRatio: 21.5, price: 162, change: 0.32, changePercent: 0.20, volume: 7000000, dividendYield: 2.98, eps: 7.53, beta: 0.52, "52WeekHigh": 175, "52WeekLow": 148, revenue: 8.54e10 },
  { code: "XOM", name: "Exxon Mobil", exchange: "US", sector: "Energy", industry: "Oil & Gas", marketCap: 4.5e11, peRatio: 13.4, price: 108, change: -0.65, changePercent: -0.60, volume: 15000000, dividendYield: 3.35, eps: 8.06, beta: 0.85, "52WeekHigh": 120, "52WeekLow": 95, revenue: 3.39e11 },
];

export async function GET(req: NextRequest) {
  const exchange = req.nextUrl.searchParams.get("exchange") || "US";
  const sortBy = req.nextUrl.searchParams.get("sort") || "market_capitalization";
  const order = req.nextUrl.searchParams.get("order") || "d";
  const limit = Math.min(parseInt(req.nextUrl.searchParams.get("limit") || "50"), 100);

  const token = getApiToken();
  if (!token) {
    const mockStocks = MOCK_SCREENER.slice(0, limit);
    return NextResponse.json({ source: "mock", stocks: mockStocks, total: mockStocks.length });
  }

  try {
    const params = new URLSearchParams({
      api_token: token,
      fmt: "json",
      sort: `${sortBy}.${order}`,
      limit: String(limit),
    });

    const filters = req.nextUrl.searchParams.get("filters");
    if (filters) {
      const parsed = JSON.parse(filters);
      for (const [key, value] of Object.entries(parsed)) {
        if (value && typeof value === "string") {
          params.set(key, value);
        }
      }
    }

    const res = await fetch(
      `${EODHD_BASE}/screener?${params}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) {
      return NextResponse.json({ error: `EODHD screener returned ${res.status}` }, { status: 502 });
    }

    const data = await res.json();

    const stocks = (data.data || []).map((s: Record<string, unknown>) => ({
      code: s.code || "",
      name: s.name || "",
      exchange: s.exchange || exchange,
      sector: s.sector || "N/A",
      industry: s.industry || "N/A",
      marketCap: s.market_capitalization || 0,
      peRatio: s.earnings_share && Number(s.earnings_share) !== 0
        ? Number(s.close) / Number(s.earnings_share)
        : 0,
      price: s.close || 0,
      change: s.change || 0,
      changePercent: s.change_p || 0,
      volume: s.volume || 0,
      dividendYield: s.dividend_yield || 0,
      eps: s.earnings_share || 0,
      beta: s.beta || 0,
      "52WeekHigh": s["52_week_high"] || 0,
      "52WeekLow": s["52_week_low"] || 0,
      revenue: s.revenue || 0,
    }));

    return NextResponse.json({
      stocks,
      total: data.count || stocks.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
