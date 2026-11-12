import { NextRequest, NextResponse } from "next/server";
import {
  fetchEODHDRealtime, fetchEODHDBatchQuotes, fetchEODHDHistory,
  fetchEODHDFundamentals, searchEODHDSymbols,
  MAJOR_INDICES, COMMODITIES, CRYPTO_PAIRS, FOREX_PAIRS,
} from "@/lib/market/eodhd";
import { fetchQuotes } from "@/lib/market/yahoo-finance";
import { fetchKeylessYahooQuotes } from "@/lib/market/keyless-feeds";

const INDEX_YAHOO_MAP: Record<string, string> = {
  "GSPC.INDX": "^GSPC", "DJI.INDX": "^DJI", "IXIC.INDX": "^IXIC",
  "RUT.INDX": "^RUT", "FTSE.INDX": "^FTSE", "GDAXI.INDX": "^GDAXI",
  "FCHI.INDX": "^FCHI", "N225.INDX": "^N225", "HSI.INDX": "^HSI",
  "BIST100.INDX": "XU100.IS",
};

const MOCK_PRICES: Record<string, number> = {
  "GSPC.INDX": 5850, "DJI.INDX": 43200, "IXIC.INDX": 18400, "RUT.INDX": 2280,
  "FTSE.INDX": 8150, "GDAXI.INDX": 19200, "FCHI.INDX": 7350, "N225.INDX": 38900,
  "HSI.INDX": 20100, "000001.SHG": 3080, "BIST100.INDX": 9800,
  "MERVAL.INDX": 1650000, "BVSP.INDX": 131000,
  "GC.COMM": 2680, "SI.COMM": 31.5, "CL.COMM": 71.2, "BZ.COMM": 75.8,
  "NG.COMM": 2.85, "ZW.COMM": 580, "ZC.COMM": 435,
  "EURUSD.FOREX": 1.085, "USDJPY.FOREX": 149.5, "GBPUSD.FOREX": 1.268,
  "USDTRY.FOREX": 34.2, "USDCHF.FOREX": 0.878, "AUDUSD.FOREX": 0.655,
  "BTC-USD.CC": 72500, "ETH-USD.CC": 3850, "SOL-USD.CC": 185,
  "BNB-USD.CC": 610, "MATIC-USD.CC": 0.72,
};

function mockQuote(symbol: string) {
  const base = MOCK_PRICES[symbol] ?? 100;
  const seed = symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const pct = ((Math.sin(seed + Date.now() / 86400000) * 2) - 0.1);
  const change = base * pct / 100;
  return { close: +(base + change).toFixed(4), change: +change.toFixed(4), change_p: +pct.toFixed(2) };
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const type = searchParams.get("type") || "indices";
  const symbol = searchParams.get("symbol");
  const query = searchParams.get("q");
  const exchange = searchParams.get("exchange");
  const range = searchParams.get("range") || "3mo";

  try {
    if (type === "indices") {
      const region = searchParams.get("region");
      const filtered = region
        ? MAJOR_INDICES.filter((idx) => idx.region === region)
        : MAJOR_INDICES;
      const symbols = filtered.map((idx) => idx.symbol);
      if (symbols.length === 0) {
        return NextResponse.json({ data: [], meta: MAJOR_INDICES });
      }

      const quotes = await fetchEODHDBatchQuotes(symbols);
      let source = "eodhd";

      if (quotes.length === 0) {
        source = "yahoo";
        const yahooSymbols = filtered.map((idx) => INDEX_YAHOO_MAP[idx.symbol]).filter(Boolean);
        if (yahooSymbols.length > 0) {
          let yQuotes = await fetchQuotes(yahooSymbols as string[]);
          if (yQuotes.length === 0) {
            yQuotes = await fetchKeylessYahooQuotes(yahooSymbols as string[]);
          }
          if (yQuotes.length > 0) {
            const data = filtered.map((idx) => {
              const ySymbol = INDEX_YAHOO_MAP[idx.symbol];
              const yq = yQuotes.find((q) => q.symbol === ySymbol);
              return {
                symbol: idx.symbol, name: idx.name, region: idx.region,
                price: yq?.price ?? 0, change: yq?.change ?? 0, changePercent: yq?.changePercent ?? 0,
              };
            });
            return NextResponse.json({ source, data, meta: { total: MAJOR_INDICES.length } });
          }
        }
        source = "mock";
      }

      const data = filtered.map((idx) => {
        if (source === "mock") {
          const m = mockQuote(idx.symbol);
          return { symbol: idx.symbol, name: idx.name, region: idx.region, price: m.close, change: m.change, changePercent: m.change_p };
        }
        const q = quotes.find((qt) => qt.code === idx.symbol.split(".")[0]);
        return { symbol: idx.symbol, name: idx.name, region: idx.region, price: q?.close ?? 0, change: q?.change ?? 0, changePercent: q?.change_p ?? 0 };
      });
      return NextResponse.json({ source, data, meta: { total: MAJOR_INDICES.length } });
    }

    if (type === "commodities") {
      const symbols = COMMODITIES.map((c) => c.symbol);
      const quotes = await fetchEODHDBatchQuotes(symbols);
      const source = quotes.length > 0 ? "eodhd" : "mock";
      const data = COMMODITIES.map((c) => {
        if (source === "mock") {
          const m = mockQuote(c.symbol);
          return { symbol: c.symbol, name: c.name, unit: c.unit, price: m.close, change: m.change, changePercent: m.change_p };
        }
        const q = quotes.find((qt) => qt.code === c.symbol.split(".")[0]);
        return { symbol: c.symbol, name: c.name, unit: c.unit, price: q?.close ?? 0, change: q?.change ?? 0, changePercent: q?.change_p ?? 0 };
      });
      return NextResponse.json({ source, data });
    }

    if (type === "forex") {
      const fxSymbols = FOREX_PAIRS.map((p) => `${p.replace("/", "")}.FOREX`);
      const quotes = await fetchEODHDBatchQuotes(fxSymbols);
      const source = quotes.length > 0 ? "eodhd" : "mock";
      const data = FOREX_PAIRS.map((pair, i) => {
        if (source === "mock") {
          const m = mockQuote(fxSymbols[i]);
          return { pair, price: m.close, change: m.change, changePercent: m.change_p };
        }
        const q = quotes[i];
        return { pair, price: q?.close ?? 0, change: q?.change ?? 0, changePercent: q?.change_p ?? 0 };
      });
      return NextResponse.json({ source, data });
    }

    if (type === "crypto") {
      const cryptoSymbols = CRYPTO_PAIRS.map((p) => `${p}.CC`);
      const quotes = await fetchEODHDBatchQuotes(cryptoSymbols);
      let source = "eodhd";

      if (quotes.length === 0) {
        let yQuotes = await fetchQuotes(CRYPTO_PAIRS);
        if (yQuotes.length === 0) {
          yQuotes = await fetchKeylessYahooQuotes(CRYPTO_PAIRS);
        }
        if (yQuotes.length > 0) {
          source = "yahoo";
          const data = CRYPTO_PAIRS.map((pair) => {
            const yq = yQuotes.find((q) => q.symbol === pair);
            return { pair, price: yq?.price ?? 0, change: yq?.change ?? 0, changePercent: yq?.changePercent ?? 0 };
          });
          return NextResponse.json({ source, data });
        }
        source = "mock";
      }

      const data = CRYPTO_PAIRS.map((pair, i) => {
        if (source === "mock") {
          const m = mockQuote(cryptoSymbols[i]);
          return { pair, price: m.close, change: m.change, changePercent: m.change_p };
        }
        const q = quotes[i];
        return { pair, price: q?.close ?? 0, change: q?.change ?? 0, changePercent: q?.change_p ?? 0 };
      });
      return NextResponse.json({ source, data });
    }

    if (type === "quote" && symbol) {
      const s = exchange ? `${symbol}.${exchange}` : symbol;
      const quote = await fetchEODHDRealtime(s);
      if (!quote) {
        let yQuotes = await fetchQuotes([symbol]);
        if (yQuotes.length === 0) {
          yQuotes = await fetchKeylessYahooQuotes([symbol]);
        }
        if (yQuotes.length > 0) return NextResponse.json({ source: "yahoo", data: yQuotes[0] });
        return NextResponse.json({ source: "mock", data: mockQuote(s) });
      }
      return NextResponse.json({ source: "eodhd", data: quote });
    }

    if (type === "history" && symbol) {
      const s = exchange ? `${symbol}.${exchange}` : symbol;
      const days = range === "1mo" ? 30 : range === "6mo" ? 180 : range === "1y" ? 365 : 90;
      const from = new Date(Date.now() - days * 86400000).toISOString().split("T")[0];
      const bars = await fetchEODHDHistory(s, from);
      return NextResponse.json({ symbol: s, data: bars });
    }

    if (type === "fundamentals" && symbol) {
      const s = exchange ? `${symbol}.${exchange}` : `${symbol}.US`;
      const data = await fetchEODHDFundamentals(s);
      return NextResponse.json({ data });
    }

    if (type === "search" && query) {
      const results = await searchEODHDSymbols(query, exchange || undefined);
      return NextResponse.json({ data: results });
    }

    return NextResponse.json({
      error: "Invalid request",
      types: ["indices", "commodities", "forex", "crypto", "quote", "history", "fundamentals", "search"],
    }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: "Global markets fetch failed", detail: err instanceof Error ? err.message : "Unknown" },
      { status: 500 },
    );
  }
}
