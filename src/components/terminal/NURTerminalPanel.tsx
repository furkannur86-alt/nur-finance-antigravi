"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import EagleCrest from "@/components/ui/EagleCrest";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  executeTerminalCommand,
  getAllAutocompleteCodes,
  type TerminalOutputLine,
} from "@/lib/terminal/command-executor";

/* ─── Types ─────────────────────────────────────────────── */
interface LiveTickerItem {
  symbol: string;
  querySymbol: string;
  price: string;
  change: string;
  positive: boolean;
}

interface LiveNewsItem {
  id: string;
  tag: string;
  text: string;
  time: string;
  link?: string;
}

interface OhlcvBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface OutputLine extends TerminalOutputLine {
  id: string;
}

let _oid = 0;
function makeLine(type: OutputLine["type"], text: string): OutputLine {
  return { id: `o-${++_oid}`, type, text };
}

function relativeTimeLabel(pubDate: string): string {
  const ts = new Date(pubDate).getTime();
  if (!Number.isFinite(ts)) return "live";
  const mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function tagColorToken(tag: string): string {
  const up = tag.toUpperCase();
  if (up.includes("CRYPTO")) return "var(--ag-warning)";
  if (up.includes("WORLD") || up.includes("GEO")) return "var(--ag-danger)";
  if (up.includes("ANALY") || up.includes("TECH")) return "var(--ag-accent2)";
  return "var(--ag-accent)";
}

/* ─── Main Component ─────────────────────────────────────── */
export default function NURTerminalPanel() {
  const {
    executeOmniCommand,
    activeSymbol,
    setActiveSymbol,
    selectedBrain,
    orders,
    positions,
  } = useIDEStore();

  const [tickers, setTickers] = useState<LiveTickerItem[]>([]);
  const [tickersSource, setTickersSource] = useState<string>("connecting…");
  const [news, setNews] = useState<LiveNewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [chartTF, setChartTF] = useState<"1H" | "1D" | "1W">("1D");
  const [bars, setBars] = useState<OhlcvBar[]>([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [chartSource, setChartSource] = useState<string>("live");

  const [cmdInput, setCmdInput] = useState("");
  const [cmdBusy, setCmdBusy] = useState(false);
  const [output, setOutput] = useState<OutputLine[]>(() => [
    makeLine("info", "╔══════════════════════════════════════════════════════╗"),
    makeLine("info", "║    NUR FINANCE QUANTITATIVE TERMINAL  v3.1-PRO       ║"),
    makeLine("info", "║    Unified Live Engine · Bloomberg ⟺ Reuters/LSEG    ║"),
    makeLine("sep", "╚══════════════════════════════════════════════════════╝"),
    makeLine("data", "  Type HELP for live commands | CODES for BBG⟺LSEG map"),
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── 1. Live Ticker Bar (Keyless ECB FX + Binance Crypto + Live Quotes) ──
  const refreshTickers = useCallback(async () => {
    try {
      const [keylessRes, quotesRes] = await Promise.all([
        fetch("/api/market/keyless"),
        fetch("/api/market-data?type=quotes&symbols=SPY,QQQ,AAPL,NVDA,THYAO.IS,%5EVIX"),
      ]);
      const items: LiveTickerItem[] = [];

      if (keylessRes.ok) {
        const k = await keylessRes.json();
        const pulse = k?.pulse;
        if (Array.isArray(pulse?.indices)) {
          for (const idx of pulse.indices) {
            const pct = Number(idx.changePct ?? 0);
            items.push({
              symbol: String(idx.symbol),
              querySymbol: String(idx.symbol),
              price: Number(idx.close).toLocaleString("en-US", { maximumFractionDigits: 2 }),
              change: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`,
              positive: pct >= 0,
            });
          }
        }
        if (pulse?.fx?.rates) {
          const r = pulse.fx.rates;
          if (r.EUR) {
            items.push({
              symbol: "EUR/USD",
              querySymbol: "EUR/USD",
              price: (1 / r.EUR).toFixed(4),
              change: "ECB",
              positive: true,
            });
          }
          if (r.TRY) {
            items.push({
              symbol: "USD/TRY",
              querySymbol: "USD/TRY",
              price: Number(r.TRY).toFixed(2),
              change: "ECB",
              positive: true,
            });
          }
          if (r.JPY) {
            items.push({
              symbol: "USD/JPY",
              querySymbol: "USD/JPY",
              price: Number(r.JPY).toFixed(2),
              change: "ECB",
              positive: true,
            });
          }
        }
        if (Array.isArray(pulse?.crypto)) {
          for (const c of pulse.crypto) {
            const pct = Number(c.change24hPct ?? 0);
            items.push({
              symbol: String(c.symbol),
              querySymbol: `${c.symbol}/USD`,
              price: `$${Number(c.priceUsd).toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
              change: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`,
              positive: pct >= 0,
            });
          }
        }
      }

      if (quotesRes.ok) {
        const qJson = await quotesRes.json();
        const qRows = Array.isArray(qJson?.data) ? qJson.data : [];
        for (const q of qRows) {
          const sym = String(q.symbol).replace(/^\^/, "").replace(/\.IS$/, "");
          if (items.some((i) => i.symbol === sym)) continue;
          const pct = Number(q.changePercent ?? 0);
          items.push({
            symbol: sym,
            querySymbol: sym,
            price: Number(q.price).toLocaleString("en-US", { maximumFractionDigits: 2 }),
            change: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`,
            positive: pct >= 0,
          });
        }
        setTickersSource(String(qJson?.provider || qJson?.source || "live"));
      }

      if (items.length > 0) setTickers(items);
    } catch {
      setTickersSource("reconnecting");
    }
  }, []);

  useEffect(() => {
    refreshTickers();
    const id = setInterval(refreshTickers, 30000);
    return () => clearInterval(id);
  }, [refreshTickers]);

  // ── 2. Live Institutional News Wire (/api/news/rss) ─────────────────────
  const refreshNews = useCallback(async () => {
    try {
      const res = await fetch("/api/news/rss?limit=25");
      if (!res.ok) return;
      const json = await res.json();
      const rows = Array.isArray(json?.items) ? json.items : [];
      if (rows.length > 0) {
        setNews(
          rows.map((it: { title: string; source: string; category: string; pubDate: string; link?: string }, i: number) => ({
            id: `rss-${i}-${it.title.slice(0, 16)}`,
            tag: (it.category || it.source || "NEWS").toUpperCase().slice(0, 8),
            text: it.title,
            time: `${it.source} · ${relativeTimeLabel(it.pubDate)}`,
            link: it.link,
          }))
        );
      }
    } finally {
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshNews();
    const id = setInterval(refreshNews, 60000);
    return () => clearInterval(id);
  }, [refreshNews]);

  // ── 3. Live Interactive Chart (/api/market/ohlcv synced to activeSymbol) ──
  useEffect(() => {
    let cancelled = false;
    const interval = chartTF === "1H" ? "15m" : chartTF === "1D" ? "1h" : "1d";
    setChartLoading(true);

    fetch(`/api/market/ohlcv?symbol=${encodeURIComponent(activeSymbol || "AAPL")}&interval=${interval}&limit=90`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        const incoming = Array.isArray(json.bars) ? (json.bars as OhlcvBar[]) : [];
        setBars(incoming);
        setChartSource(String(json.source || "live"));
      })
      .catch(() => {
        if (!cancelled) setBars([]);
      })
      .finally(() => {
        if (!cancelled) setChartLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSymbol, chartTF]);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [output]);

  // ── 4. Unified Live Command Execution ────────────────────────────────────
  const runCommand = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      setOutput((p) => [...p, makeLine("cmd", `▸ ${trimmed}`)].slice(-250));
      setHistory((h) => [trimmed, ...h].slice(0, 50));
      setHistIdx(-1);
      setCmdBusy(true);

      try {
        const res = await executeTerminalCommand(trimmed, {
          activeSymbol,
          selectedBrain,
          orders,
          positions,
          executeOmniCommand,
          setActiveSymbol,
        });

        if (res.clear) {
          setOutput(res.lines.map((l) => makeLine(l.type, l.text)));
        } else {
          setOutput((p) => [...p, ...res.lines.map((l) => makeLine(l.type, l.text))].slice(-250));
        }
      } catch {
        setOutput((p) => [...p, makeLine("error", "  Command execution failed.")].slice(-250));
      } finally {
        setCmdBusy(false);
      }
    },
    [activeSymbol, executeOmniCommand, orders, positions, selectedBrain, setActiveSymbol]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      runCommand(cmdInput);
      setCmdInput("");
      setSuggestions([]);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const idx = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(idx);
      if (history[idx]) setCmdInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const idx = Math.max(histIdx - 1, -1);
      setHistIdx(idx);
      setCmdInput(idx === -1 ? "" : history[idx] || "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setCmdInput(suggestions[0]);
        setSuggestions([]);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setOutput([makeLine("data", "  Terminal cleared.")]);
    }
  };

  const handleInputChange = (v: string) => {
    setCmdInput(v);
    const up = v.trim().toUpperCase();
    if (up.length >= 1 && !up.includes(" ")) {
      const s = getAllAutocompleteCodes().filter((c) => c.startsWith(up) && c !== up);
      setSuggestions(s.slice(0, 6));
    } else {
      setSuggestions([]);
    }
  };

  const chartSvg = buildSvgFromBars(bars);
  const firstClose = bars.length > 0 ? bars[0].close : null;
  const lastClose = bars.length > 0 ? bars[bars.length - 1].close : null;
  const deltaPct = firstClose && lastClose ? ((lastClose - firstClose) / firstClose) * 100 : null;
  const isPositiveChart = (deltaPct ?? 0) >= 0;
  const chartStroke = isPositiveChart ? "var(--ag-success)" : "var(--ag-danger)";

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: "var(--ag-bg)", color: "var(--ag-text)" }}>
      {/* Live Ticker Bar */}
      <div
        className="flex items-center h-7 border-b overflow-hidden shrink-0"
        style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
      >
        {tickers.length === 0 ? (
          <div className="px-4 text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
            Connecting live market feeds ({tickersSource})…
          </div>
        ) : (
          <div className="flex items-center gap-6 px-4" style={{ animation: "scroll-left 45s linear infinite" }}>
            {[...tickers, ...tickers].map((t, i) => (
              <button
                key={`${t.symbol}-${i}`}
                type="button"
                onClick={() => setActiveSymbol(t.querySymbol)}
                className="flex items-center gap-1.5 whitespace-nowrap hover:opacity-80 cursor-pointer"
                title={`Load ${t.symbol} live chart`}
              >
                <span className="text-[9px] font-semibold" style={{ color: "var(--ag-muted)" }}>
                  {t.symbol}
                </span>
                <span className="text-[9px] font-mono" style={{ color: "var(--ag-text)" }}>
                  {t.price}
                </span>
                <span
                  className="text-[9px] font-mono"
                  style={{ color: t.positive ? "var(--ag-success)" : "var(--ag-danger)" }}
                >
                  {t.change}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex min-h-0">
        {/* Left: Live OHLCV Chart */}
        <div className="flex-1 flex flex-col min-w-0 border-r" style={{ borderColor: "var(--ag-border)" }}>
          <div
            className="flex items-center justify-between px-4 py-2 border-b"
            style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold font-mono" style={{ color: "var(--ag-accent)" }}>
                {activeSymbol || "AAPL"}
              </span>
              {lastClose !== null && (
                <span className="text-xs font-mono font-semibold" style={{ color: "var(--ag-text)" }}>
                  {lastClose.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </span>
              )}
              {deltaPct !== null && (
                <span
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                  style={{
                    color: chartStroke,
                    background: isPositiveChart ? "rgba(16,185,129,0.12)" : "rgba(244,63,94,0.12)",
                  }}
                >
                  {deltaPct >= 0 ? "+" : ""}
                  {deltaPct.toFixed(2)}%
                </span>
              )}
              <span className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
                ● {chartSource}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {(["1H", "1D", "1W"] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setChartTF(tf)}
                  className="px-2 py-0.5 text-[10px] font-mono rounded transition-colors cursor-pointer"
                  style={{
                    background: chartTF === tf ? "rgba(16,185,129,0.14)" : "transparent",
                    color: chartTF === tf ? "var(--ag-accent)" : "var(--ag-muted)",
                  }}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-3 min-h-0 relative">
            {chartLoading && bars.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs font-mono" style={{ color: "var(--ag-muted)" }}>
                Loading live {activeSymbol} bars…
              </div>
            ) : bars.length < 2 ? (
              <div className="w-full h-full flex items-center justify-center text-xs font-mono" style={{ color: "var(--ag-muted)" }}>
                No OHLCV data for {activeSymbol} ({chartTF}) — run QT &lt;SYMBOL&gt;
              </div>
            ) : (
              <svg viewBox="0 0 600 250" className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="nurLiveChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartStroke} stopOpacity="0.24" />
                    <stop offset="100%" stopColor={chartStroke} stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[40, 95, 150, 205].map((y) => (
                  <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="var(--ag-border)" strokeWidth="0.6" />
                ))}
                <text x="8" y="20" fill="var(--ag-muted)" fontSize="9" fontFamily="monospace">
                  H: {chartSvg.maxVal.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </text>
                <text x="8" y="242" fill="var(--ag-muted)" fontSize="9" fontFamily="monospace">
                  L: {chartSvg.minVal.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </text>
                <path d={chartSvg.area} fill="url(#nurLiveChartGrad)" />
                <path d={chartSvg.line} fill="none" stroke={chartStroke} strokeWidth="1.6" />
                <circle cx={chartSvg.lastX} cy={chartSvg.lastY} r="3.2" fill={chartStroke} />
              </svg>
            )}
          </div>
        </div>

        {/* Center: Live Institutional News Feed */}
        <div className="flex flex-col border-r" style={{ width: 320, borderColor: "var(--ag-border)" }}>
          <div
            className="flex items-center gap-2 px-3 py-2 border-b"
            style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
          >
            <span className="text-xs font-semibold" style={{ color: "var(--ag-text)" }}>
              Live News Wire
            </span>
            <div className="flex items-center gap-1 ml-auto">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--ag-success)" }} />
              <span className="text-[9px] font-bold font-mono" style={{ color: "var(--ag-success)" }}>
                RSS LIVE
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {newsLoading && news.length === 0 ? (
              <div className="p-3 text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
                Fetching Reuters / CNBC / FT / Yahoo feeds…
              </div>
            ) : news.length === 0 ? (
              <div className="p-3 text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
                No live RSS articles returned. Run NEWS to retry.
              </div>
            ) : (
              news.map((item) => {
                const badgeColor = tagColorToken(item.tag);
                return (
                  <a
                    key={item.id}
                    href={item.link || "#"}
                    target={item.link ? "_blank" : undefined}
                    rel="noreferrer"
                    className="flex gap-2 px-3 py-1.5 border-b hover:bg-white/[0.03] transition-colors"
                    style={{ borderColor: "var(--ag-border)" }}
                  >
                    <span
                      className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded self-start mt-0.5 shrink-0"
                      style={{
                        background: "var(--ag-surface2)",
                        color: badgeColor,
                        minWidth: 50,
                        textAlign: "center",
                      }}
                    >
                      {item.tag}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] leading-tight block" style={{ color: "var(--ag-text)" }}>
                        {item.text}
                      </span>
                      <span className="text-[9px] font-mono" style={{ color: "var(--ag-muted)" }}>
                        {item.time}
                      </span>
                    </div>
                  </a>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Unified Live Command Output */}
        <div className="flex flex-col" style={{ width: 350 }}>
          <div
            className="flex items-center gap-2 px-3 py-2 border-b"
            style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
          >
            <EagleCrest size={16} />
            <span className="text-xs font-semibold font-mono" style={{ color: "var(--ag-accent)" }}>
              NUR Terminal
            </span>
            {cmdBusy && (
              <span className="text-[9px] font-mono animate-pulse" style={{ color: "var(--ag-warning)" }}>
                EXEC…
              </span>
            )}
            <span className="text-[8px] ml-auto font-mono" style={{ color: "var(--ag-muted)" }}>
              TAB · ↑↓ · Ctrl+L
            </span>
          </div>

          <div ref={outputRef} className="flex-1 overflow-y-auto p-2 font-mono text-[10px] space-y-0.5">
            {output.map((o) => (
              <div
                key={o.id}
                style={{
                  color:
                    o.type === "cmd"
                      ? "var(--ag-accent)"
                      : o.type === "success"
                      ? "var(--ag-success)"
                      : o.type === "warning"
                      ? "var(--ag-warning)"
                      : o.type === "error"
                      ? "var(--ag-danger)"
                      : o.type === "sep"
                      ? "var(--ag-border)"
                      : o.type === "info"
                      ? "var(--ag-text)"
                      : "var(--ag-muted)",
                }}
                className="whitespace-pre leading-relaxed"
              >
                {o.text}
              </div>
            ))}
          </div>

          {/* Autocomplete suggestions */}
          {suggestions.length > 0 && (
            <div
              className="px-3 py-1 border-t border-b"
              style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
            >
              <div className="flex gap-1.5 flex-wrap">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setCmdInput(s);
                      setSuggestions([]);
                      inputRef.current?.focus();
                    }}
                    className="text-[9px] font-mono px-2 py-0.5 rounded cursor-pointer"
                    style={{
                      background: "var(--ag-surface2)",
                      color: "var(--ag-accent)",
                      border: "1px solid var(--ag-border)",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Command Input */}
          <div
            className="flex items-center h-8 px-3 border-t shrink-0"
            style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
          >
            <span className="text-[11px] mr-2 font-mono" style={{ color: "var(--ag-accent)" }}>
              ▸
            </span>
            <input
              ref={inputRef}
              value={cmdInput}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="QT AAPL.O | CURVE | RSI THYAO TI Equity | HELP"
              className="flex-1 bg-transparent outline-none text-[11px] font-mono"
              style={{ color: "var(--ag-text)", caretColor: "var(--ag-accent)" }}
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scroll-left {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

function buildSvgFromBars(bars: OhlcvBar[]) {
  if (bars.length < 2) {
    return { line: "", area: "", lastX: 0, lastY: 0, minVal: 0, maxVal: 0 };
  }
  const vals = bars.map((b) => b.close);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const rng = maxVal - minVal || 1;
  const coords = vals.map((v, i) => ({
    x: (i / (vals.length - 1)) * 600,
    y: 228 - ((v - minVal) / rng) * 196,
  }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const last = coords[coords.length - 1];
  return {
    line,
    area: `${line} L600,250 L0,250 Z`,
    lastX: last.x,
    lastY: last.y,
    minVal,
    maxVal,
  };
}
