"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import NurChart from "@/components/chart/NurChart";
import type { ChartSummarySnapshot, ChartMode } from "@/components/chart/NurChartEngine";
import { useIDEStore } from "@/stores/useIDEStore";
import { resolveTierId } from "@/lib/config/tierCatalog";
import type { ChartInterval } from "@/app/api/market/ohlcv/route";

export interface ChartsPanelProps {
  tier?: "FREE" | "PRO";
}

interface Instrument {
  symbol: string;
  name: string;
  category: "EQUITIES" | "COMMODITIES" | "FOREX" | "CRYPTO" | "RATES";
  digits: number;
  proOnlyIndicators?: boolean;
}

const INSTRUMENTS: Instrument[] = [
  { symbol: "NVDA", name: "NVIDIA Corp.", category: "EQUITIES", digits: 2 },
  { symbol: "AAPL", name: "Apple Inc.", category: "EQUITIES", digits: 2 },
  { symbol: "MSFT", name: "Microsoft Corp.", category: "EQUITIES", digits: 2 },
  { symbol: "TSLA", name: "Tesla Inc.", category: "EQUITIES", digits: 2 },
  { symbol: "THYAO", name: "Türk Hava Yolları (BIST)", category: "EQUITIES", digits: 2 },
  { symbol: "TSM", name: "TSMC Semiconductors", category: "EQUITIES", digits: 2 },
  { symbol: "XAU/USD", name: "Gold Futures / Spot (GC=F)", category: "COMMODITIES", digits: 2 },
  { symbol: "BRENT", name: "Brent Crude Oil Futures (BZ=F)", category: "COMMODITIES", digits: 2 },
  { symbol: "COPPER", name: "Copper Futures (HG=F)", category: "COMMODITIES", digits: 4 },
  { symbol: "EUR/USD", name: "Euro / US Dollar (ECB + FX)", category: "FOREX", digits: 4 },
  { symbol: "USD/TRY", name: "US Dollar / Turkish Lira", category: "FOREX", digits: 4 },
  { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", category: "FOREX", digits: 2 },
  { symbol: "BTC/USD", name: "Bitcoin (Binance Public)", category: "CRYPTO", digits: 2 },
  { symbol: "ETH/USD", name: "Ethereum (Binance Public)", category: "CRYPTO", digits: 2 },
  { symbol: "SOL/USD", name: "Solana (Binance Public)", category: "CRYPTO", digits: 2 },
];

const TIMEFRAME_OPTIONS: Array<{ label: string; interval: ChartInterval }> = [
  { label: "1M", interval: "1m" },
  { label: "5M", interval: "5m" },
  { label: "15M", interval: "15m" },
  { label: "1H", interval: "1h" },
  { label: "4H", interval: "4h" },
  { label: "1D", interval: "1d" },
];

export default function ChartsPanel({ tier: tierOverride }: ChartsPanelProps) {
  const {
    activeSymbol,
    setActiveSymbol,
    setActiveView,
    openFloatingWindow,
    popoutToNativeWindow,
  } = useIDEStore();
  const userTier = useIDEStore((s) => s.userTier);
  const resolvedTier = resolveTierId(userTier) ?? "observer";
  const tier: "FREE" | "PRO" = tierOverride ?? (resolvedTier === "observer" ? "FREE" : "PRO");

  const [selectedSymbol, setSelectedSymbol] = useState<string>(activeSymbol || "NVDA");
  const [customTickerInput, setCustomTickerInput] = useState("");
  const [selectedInterval, setSelectedInterval] = useState<ChartInterval>("15m");
  const [chartMode, setChartMode] = useState<ChartMode>("CANDLE");
  const [showEMA, setShowEMA] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showBollinger, setShowBollinger] = useState(tier === "PRO");
  const [showVWAP, setShowVWAP] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [proPromptFeature, setProPromptFeature] = useState<string | null>(null);

  const [snapshot, setSnapshot] = useState<ChartSummarySnapshot | null>(null);
  const [feedMeta, setFeedMeta] = useState<{ provider: string; live: boolean }>({
    provider: "syncing",
    live: false,
  });

  // Synchronize with global store ticker (from 3D Globe, Omni-Command, or Search)
  useEffect(() => {
    if (activeSymbol && activeSymbol !== selectedSymbol) {
      setSelectedSymbol(activeSymbol);
    }
  }, [activeSymbol]);

  const selectSymbol = (sym: string) => {
    const clean = sym.trim().toUpperCase();
    if (!clean) return;
    setSelectedSymbol(clean);
    setActiveSymbol(clean);
  };

  const instrument = useMemo(() => {
    return (
      INSTRUMENTS.find((i) => i.symbol === selectedSymbol) || {
        symbol: selectedSymbol,
        name: `${selectedSymbol} Real-Time Instrument`,
        category: "EQUITIES" as const,
        digits: 2,
      }
    );
  }, [selectedSymbol]);

  const filteredInstruments = useMemo(() => {
    if (activeCategory === "ALL") return INSTRUMENTS;
    return INSTRUMENTS.filter((i) => i.category === activeCategory);
  }, [activeCategory]);

  // Derived NUR VIX Guard & Momentum Status from actual Wilder RSI(14) + EMA20/EMA50
  const rsiVal = snapshot?.latestRSI ?? null;
  const rsiLabel =
    rsiVal === null
      ? "CALIBRATING"
      : rsiVal >= 70
      ? "OVERBOUGHT (≥70)"
      : rsiVal <= 30
      ? "OVERSOLD (≤30)"
      : rsiVal >= 55
      ? "BULLISH MOMENTUM"
      : rsiVal <= 45
      ? "BEARISH PRESSURE"
      : "NEUTRAL REGIME";

  const emaCrossLabel =
    snapshot?.latestEMA20 !== null &&
    snapshot?.latestEMA20 !== undefined &&
    snapshot?.latestEMA50 !== null &&
    snapshot?.latestEMA50 !== undefined
      ? snapshot.latestEMA20 >= snapshot.latestEMA50
        ? "EMA20 > EMA50 (UPTREND)"
        : "EMA20 < EMA50 (DOWNTREND)"
      : "TREND SYNCING";

  const handleToggleProOverlay = (
    label: string,
    current: boolean,
    setter: (v: boolean) => void,
  ) => {
    if (tier === "FREE") {
      setProPromptFeature(label);
      return;
    }
    setter(!current);
  };

  return (
    <div className="flex flex-col h-full bg-[#020713] text-slate-100 font-sans select-none overflow-hidden">
      {/* ── HEADER TOOLBAR ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2.5 bg-slate-950/90 border-b border-cyan-500/30 gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <EagleCrest size={28} animate={true} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-wider text-cyan-400 font-mono">
                {instrument.symbol}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40">
                {instrument.category}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                  feedMeta.live
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                    : "bg-slate-800 text-slate-300 border border-slate-700"
                }`}
              >
                {feedMeta.live ? `CANVAS2D • ${feedMeta.provider.toUpperCase()}` : "CANVAS2D • SYNCING"}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden md:block">
              {instrument.name} • TradingView Lightweight-Charts v4 Canvas2D (60fps • Zero Math.random)
            </p>
          </div>
        </div>

        {/* Timeframe, Chart Style & Technical Indicator Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex bg-slate-900 border border-white/10 rounded-lg p-0.5">
            {TIMEFRAME_OPTIONS.map((tf) => (
              <button
                key={tf.interval}
                onClick={() => setSelectedInterval(tf.interval)}
                className={`px-2 py-1 text-[10px] font-mono font-bold rounded ${
                  selectedInterval === tf.interval
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <div className="flex bg-slate-900 border border-white/10 rounded-lg p-0.5">
            {(["CANDLE", "LINE", "AREA"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setChartMode(mode)}
                className={`px-2 py-1 text-[10px] font-mono font-bold rounded ${
                  chartMode === mode ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowEMA(!showEMA)}
            className={`px-2 py-1 text-[10px] font-mono rounded border ${
              showEMA ? "bg-amber-500/20 border-amber-500/40 text-amber-300" : "border-white/10 text-slate-500"
            }`}
          >
            EMA 20/50
          </button>

          <button
            onClick={() => setShowRSI(!showRSI)}
            className={`px-2 py-1 text-[10px] font-mono rounded border ${
              showRSI ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300" : "border-white/10 text-slate-500"
            }`}
          >
            RSI (14)
          </button>

          <button
            onClick={() => handleToggleProOverlay("Bollinger Bands (20,2)", showBollinger, setShowBollinger)}
            className={`px-2 py-1 text-[10px] font-mono rounded border ${
              tier === "FREE"
                ? "border-amber-500/30 text-amber-400/75 bg-amber-950/20"
                : showBollinger
                ? "bg-slate-700/60 border-slate-400 text-slate-100"
                : "border-white/10 text-slate-500"
            }`}
          >
            {tier === "FREE" ? "🔒 BB (20,2)" : "BB (20,2)"}
          </button>

          <button
            onClick={() => handleToggleProOverlay("Session VWAP", showVWAP, setShowVWAP)}
            className={`px-2 py-1 text-[10px] font-mono rounded border ${
              tier === "FREE"
                ? "border-amber-500/30 text-amber-400/75 bg-amber-950/20"
                : showVWAP
                ? "bg-purple-500/25 border-purple-400 text-purple-200"
                : "border-white/10 text-slate-500"
            }`}
          >
            {tier === "FREE" ? "🔒 VWAP" : "VWAP"}
          </button>

          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`px-2 py-1 text-[10px] font-mono rounded border ${
              showVolume ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300" : "border-white/10 text-slate-500"
            }`}
          >
            VOL
          </button>

          {tier === "PRO" && (
            <>
              <button
                onClick={() => openFloatingWindow("charts", `📊 ${instrument.symbol} Pro Chart`)}
                className="px-2 py-1 rounded bg-black/50 border border-white/10 text-slate-300 hover:text-white text-xs font-bold font-mono"
                title="Float Window"
              >
                ⤢ FLOAT
              </button>
              <button
                onClick={() => popoutToNativeWindow("charts")}
                className="px-2 py-1 rounded bg-black/50 border border-white/10 text-slate-300 hover:text-white text-xs font-bold font-mono"
                title="Pop out"
              >
                ↗ DUAL-SCREEN
              </button>
            </>
          )}
        </div>
      </div>

      {/* Free → Pro Conversion Callout */}
      {proPromptFeature && (
        <div className="px-4 py-2 bg-amber-950/70 border-b border-amber-500/40 flex items-center justify-between text-xs font-mono shrink-0">
          <span className="text-amber-200">
            🔒 <strong>{proPromptFeature}</strong> ve 25+ ileri teknik gösterge NUR Pro (€49/ay) ile açılır.
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/pricing"
              className="px-2.5 py-1 rounded bg-amber-500 text-black font-bold text-[10px] hover:brightness-110"
            >
              Pro&apos;ya Geç →
            </Link>
            <button
              onClick={() => setProPromptFeature(null)}
              className="text-slate-400 hover:text-white text-[11px] px-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT AREA ──────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Instrument Watchlist + Custom Symbol Lookup */}
        <div className="w-64 border-r border-cyan-500/20 bg-slate-950/60 flex flex-col shrink-0 hidden lg:flex">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customTickerInput.trim()) {
                selectSymbol(customTickerInput);
                setCustomTickerInput("");
              }
            }}
            className="p-2 border-b border-white/10 flex gap-1"
          >
            <input
              type="text"
              value={customTickerInput}
              onChange={(e) => setCustomTickerInput(e.target.value)}
              placeholder="Sembol ara (ör. THYAO, BTC)"
              className="flex-1 bg-slate-900 border border-white/10 rounded px-2 py-1 text-[11px] font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="px-2 py-1 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-bold hover:bg-cyan-500/30"
            >
              GO
            </button>
          </form>

          <div className="p-2 border-b border-white/10 flex gap-1 overflow-x-auto">
            {["ALL", "EQUITIES", "COMMODITIES", "FOREX", "CRYPTO"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                  activeCategory === cat
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {filteredInstruments.map((item) => {
              const isSelected = item.symbol === selectedSymbol;
              return (
                <button
                  key={item.symbol}
                  onClick={() => selectSymbol(item.symbol)}
                  className={`w-full text-left p-2.5 transition-colors flex items-center justify-between hover:bg-white/5 ${
                    isSelected ? "bg-cyan-500/10 border-l-2 border-cyan-400" : ""
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-white font-mono">{item.symbol}</div>
                    <div className="text-[10px] text-slate-400 truncate w-40">{item.name}</div>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-800">
                    {item.category.slice(0, 3)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: GPU-Composited Canvas2D Candlestick & Technical Indicators */}
        <div className="flex-1 flex flex-col bg-slate-950/90 relative p-3 overflow-hidden min-w-0">
          <div className="flex-1 min-h-0 flex flex-col justify-center">
            <NurChart
              symbol={selectedSymbol}
              interval={selectedInterval}
              mode={chartMode}
              height={460}
              indicators={{
                showEMA20: showEMA,
                showEMA50: showEMA,
                showRSI,
                showBollinger,
                showVWAP,
                showVolume,
              }}
              onSnapshot={(snap, provider, live) => {
                setSnapshot(snap);
                setFeedMeta({ provider, live });
              }}
            />
          </div>

          {/* Bottom Real Quantitative & Compliance Bar */}
          <div className="mt-2 border border-white/10 rounded-xl bg-slate-950 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-[10px] font-mono text-indigo-300 flex flex-wrap items-center gap-3">
              <span>
                Wilder RSI(14):{" "}
                <strong className="text-white">
                  {rsiVal !== null ? rsiVal.toFixed(2) : "—"}
                </strong>
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/40">
                {rsiLabel}
              </span>
              <span className="text-amber-300 hidden md:inline">{emaCrossLabel}</span>
              {snapshot?.latestVWAP && (
                <span className="text-purple-300 hidden xl:inline">
                  VWAP: <strong>{snapshot.latestVWAP.toFixed(instrument.digits)}</strong>
                </span>
              )}
              <span className="text-[9px] text-slate-500 hidden xl:inline">
                Araştırma amaçlıdır — Yatırım tavsiyesi değildir
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setActiveView("oms-ems")}
                className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold font-mono transition-all shadow-lg"
              >
                ⚡ SIMULATED OMS DESK
              </button>
              <button
                onClick={() => setActiveView("options")}
                className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold font-mono transition-all shadow-lg"
              >
                🎯 OPTIONS SURFACE
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
