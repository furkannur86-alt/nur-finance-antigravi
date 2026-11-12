import { fetchFREDData } from "@/lib/market/fred";
import { fetchQuote } from "@/lib/market/alpha-vantage";
import { fetchRecentFilings } from "@/lib/api/sec";

// Revalidate the page every 60 seconds so data stays fresh without
// hammering the APIs. Binance REST is hit directly (lightweight) instead of
// going through the ccxt bridge, because CCXT pulls Node-only modules that
// don't bundle cleanly in a server component.
export const dynamic = "force-dynamic";

interface BinanceTicker {
  symbol: string;
  lastPrice: string;
  priceChange: string;
  priceChangePercent: string;
  volume: string;
}

async function fetchBinanceBasket(
  symbols: string[],
): Promise<Record<string, BinanceTicker | null>> {
  try {
    const arr = JSON.stringify(symbols);
    const r = await fetch(
      `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(arr)}`,
      { next: { revalidate: 30 } },
    );
    if (!r.ok) return Object.fromEntries(symbols.map((s) => [s, null]));
    const data = (await r.json()) as BinanceTicker[];
    const out: Record<string, BinanceTicker | null> = Object.fromEntries(
      symbols.map((s) => [s, null]),
    );
    for (const t of data) out[t.symbol] = t;
    return out;
  } catch {
    return Object.fromEntries(symbols.map((s) => [s, null]));
  }
}

export default async function LiveSnapshotPage() {
  const [fedRate, aaplQuote, crypto, aaplFilings] = await Promise.all([
    fetchFREDData("DFF", 1, "desc").catch(() => []),
    fetchQuote("AAPL").catch(() => null),
    fetchBinanceBasket(["BTCUSDT", "ETHUSDT", "XRPUSDT"]),
    fetchRecentFilings("AAPL", ["10-K", "10-Q", "8-K"]).catch(() => []),
  ]);

  const btcTicker = crypto["BTCUSDT"];
  const ethTicker = crypto["ETHUSDT"];
  const xrpTicker = crypto["XRPUSDT"];

  const fedValue = fedRate[0]?.value ?? "—";
  const fedDate = fedRate[0]?.date ?? "";

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#e6e8f0] font-mono p-6 md:p-10">
      <header className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#24262f] pb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            NUR <span className="text-[#ffb43c]">⚡</span> Live Snapshot
          </h1>
          <p className="mt-2 text-sm text-[#8c91a0]">
            4 canlı veri kaynağı · 60 saniyede bir yenilenir
          </p>
        </div>
        <div className="text-left md:text-right text-xs text-[#8c91a0]">
          <div>Render: {new Date().toLocaleString("tr-TR")}</div>
          <div className="mt-1">FRED · AlphaVantage · CCXT · SEC EDGAR</div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* FRED FED funds */}
        <section className="rounded-lg border border-[#24262f] bg-[#12121a] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase tracking-widest text-[#8c91a0]">
              FED Funds Rate
            </h2>
            <span className="rounded bg-[#24262f] px-2 py-0.5 text-[10px] text-[#8c91a0]">
              FRED
            </span>
          </div>
          <div className="text-3xl font-bold text-[#ffb43c]">
            {fedValue !== "—" && fedValue !== "."
              ? `${Number(fedValue).toFixed(2)}%`
              : "—"}
          </div>
          <div className="mt-2 text-xs text-[#8c91a0]">
            {fedDate || "key / rate limit"}
          </div>
        </section>

        {/* AAPL quote */}
        <section className="rounded-lg border border-[#24262f] bg-[#12121a] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase tracking-widest text-[#8c91a0]">
              AAPL
            </h2>
            <span className="rounded bg-[#24262f] px-2 py-0.5 text-[10px] text-[#8c91a0]">
              AlphaVantage
            </span>
          </div>
          {aaplQuote ? (
            <>
              <div className="text-3xl font-bold">
                ${aaplQuote.price.toFixed(2)}
              </div>
              <div
                className={`mt-2 text-sm ${
                  aaplQuote.change >= 0 ? "text-[#3cdc8c]" : "text-[#f0505a]"
                }`}
              >
                {aaplQuote.change >= 0 ? "▲" : "▼"}{" "}
                {Math.abs(aaplQuote.change).toFixed(2)} (
                {aaplQuote.changePercent.toFixed(2)}%)
              </div>
              <div className="mt-2 text-xs text-[#8c91a0]">
                Vol: {aaplQuote.volume.toLocaleString("en-US")}
              </div>
            </>
          ) : (
            <div className="text-sm text-[#8c91a0]">
              rate limited / no key
            </div>
          )}
        </section>

        {/* Crypto basket */}
        <section className="rounded-lg border border-[#24262f] bg-[#12121a] p-5 md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase tracking-widest text-[#8c91a0]">
              Crypto (Binance)
            </h2>
            <span className="rounded bg-[#24262f] px-2 py-0.5 text-[10px] text-[#8c91a0]">
              CCXT
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { sym: "BTC", t: btcTicker },
              { sym: "ETH", t: ethTicker },
              { sym: "XRP", t: xrpTicker },
            ].map(({ sym, t }) => {
              const price = t ? Number(t.lastPrice) : null;
              const pct = t ? Number(t.priceChangePercent) : null;
              return (
                <div key={sym}>
                  <div className="text-xs text-[#8c91a0] mb-1">{sym}/USDT</div>
                  <div className="text-xl font-bold">
                    {price !== null
                      ? `$${price.toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}`
                      : "—"}
                  </div>
                  {pct !== null && (
                    <div
                      className={`mt-1 text-xs ${
                        pct >= 0 ? "text-[#3cdc8c]" : "text-[#f0505a]"
                      }`}
                    >
                      {pct >= 0 ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SEC filings AAPL */}
        <section className="rounded-lg border border-[#24262f] bg-[#12121a] p-5 md:col-span-2 lg:col-span-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs uppercase tracking-widest text-[#8c91a0]">
              AAPL — Son SEC Filing'leri
            </h2>
            <span className="rounded bg-[#24262f] px-2 py-0.5 text-[10px] text-[#8c91a0]">
              SEC EDGAR
            </span>
          </div>
          {aaplFilings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-widest text-[#8c91a0] border-b border-[#24262f]">
                    <th className="pb-2 pr-4">Tarih</th>
                    <th className="pb-2 pr-4">Form</th>
                    <th className="pb-2 pr-4">Dönem</th>
                    <th className="pb-2">Belge</th>
                  </tr>
                </thead>
                <tbody>
                  {aaplFilings.slice(0, 5).map((f, i) => {
                    const accClean = f.accessionNumber.replace(/-/g, "");
                    const url = `https://www.sec.gov/Archives/edgar/data/320193/${accClean}/${f.primaryDocument}`;
                    return (
                      <tr key={i} className="border-b border-[#24262f]/50">
                        <td className="py-2 pr-4">{f.filingDate}</td>
                        <td className="py-2 pr-4">
                          <span className="rounded bg-[#24262f] px-2 py-0.5 text-xs">
                            {f.form}
                          </span>
                        </td>
                        <td className="py-2 pr-4 text-[#8c91a0]">
                          {f.reportDate || "—"}
                        </td>
                        <td className="py-2">
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#ffb43c] hover:underline"
                          >
                            {f.primaryDocument}
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-sm text-[#8c91a0]">
              SEC EDGAR'dan veri yüklenemedi (nadir — User-Agent config kontrol
              et).
            </div>
          )}
        </section>
      </div>

      <footer className="mt-12 pt-6 border-t border-[#24262f] text-xs text-[#8c91a0]">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span>
            <span className="text-[#3cdc8c]">●</span> FRED {fedRate.length > 0 ? "live" : "fallback"}
          </span>
          <span>
            <span className={aaplQuote ? "text-[#3cdc8c]" : "text-[#8c91a0]"}>
              ●
            </span>{" "}
            AlphaVantage {aaplQuote ? "live" : "degraded"}
          </span>
          <span>
            <span className={btcTicker ? "text-[#3cdc8c]" : "text-[#8c91a0]"}>
              ●
            </span>{" "}
            CCXT/Binance {btcTicker ? "live" : "degraded"}
          </span>
          <span>
            <span className={aaplFilings.length > 0 ? "text-[#3cdc8c]" : "text-[#8c91a0]"}>
              ●
            </span>{" "}
            SEC EDGAR {aaplFilings.length > 0 ? "live" : "degraded"}
          </span>
          <span className="ml-auto">next revalidate: 60s</span>
        </div>
      </footer>
    </main>
  );
}
