"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import PanelHeader from "@/components/layout/PanelHeader";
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
  const [selectedInterval, setSelectedInterval] = useState<ChartInterval>("15m");
  const [chartMode, setChartMode] = useState<ChartMode>("CANDLE");
  const [showEMA, setShowEMA] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showBollinger, setShowBollinger] = useState(tier === "PRO");
  const [showVWAP, setShowVWAP] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [studiesOpen, setStudiesOpen] = useState(false);
  const studiesRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [proPromptFeature, setProPromptFeature] = useState<string | null>(null);

  const [snapshot, setSnapshot] = useState<ChartSummarySnapshot | null>(null);
  const [, setFeedMeta] = useState<{ provider: string; live: boolean }>({
    provider: "syncing",
    live: false,
  });

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (studiesRef.current && !studiesRef.current.contains(e.target as Node)) {
        setStudiesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeStudiesCount =
    Number(showEMA) + Number(showRSI) + Number(showBollinger) + Number(showVWAP) + Number(showVolume);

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
    <div className="flex flex-col h-full bg-[#06070a] text-slate-100 font-sans select-none overflow-hidden">
      {/* ── SLIM 32px PANEL HEADER (HEADER_COMPACTION_SPEC §4) ─────────────── */}
      <PanelHeader
        title={instrument.symbol}
        badge={instrument.category}
        subtitle={instrument.name}
        rightSlot={
          <>
            {/* Timeframe Switcher */}
            <div className="flex bg-zinc-950 border border-zinc-800 rounded p-0.5">
              {TIMEFRAME_OPTIONS.map((tf) => (
                <button
                  key={tf.interval}
                  type="button"
                  onClick={() => setSelectedInterval(tf.interval)}
                  className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded cursor-pointer ${
                    selectedInterval === tf.interval
                      ? "bg-amber-500 text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            {/* Consolidated Studies & Chart Mode Dropdown */}
            <div className="relative" ref={studiesRef}>
              <button
                type="button"
                aria-expanded={studiesOpen}
                onClick={() => setStudiesOpen(!studiesOpen)}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded border flex items-center gap-1 cursor-pointer transition-colors ${
                  studiesOpen
                    ? "bg-zinc-800 border-amber-500/60 text-amber-300"
                    : "bg-zinc-950 border-zinc-800 text-zinc-200 hover:border-zinc-600"
                }`}
              >
                <span>Studies</span>
                <span className="text-[9px] px-1 rounded bg-amber-500/20 text-amber-300">
                  {activeStudiesCount}
                </span>
                <span className="text-[8px] opacity-70">▾</span>
              </button>

              {studiesOpen && (
                <div className="absolute right-0 top-7 w-56 bg-[#080a0f] border border-zinc-700 rounded-lg shadow-2xl p-2 z-50 font-mono text-[10px] space-y-2">
                  <div>
                    <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-1">
                      Chart Type
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(["CANDLE", "LINE", "AREA"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setChartMode(mode)}
                          className={`py-1 rounded font-bold cursor-pointer ${
                            chartMode === mode
                              ? "bg-amber-500 text-black"
                              : "bg-zinc-900 text-zinc-400 hover:text-white"
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-1.5 space-y-1">
                    <div className="text-[9px] text-zinc-500 uppercase tracking-wider">
                      Technical Studies
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowEMA(!showEMA)}
                      className="w-full flex items-center justify-between px-2 py-1 rounded hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-200">EMA 20 / 50</span>
                      <span className={showEMA ? "text-amber-400 font-bold" : "text-zinc-600"}>
                        {showEMA ? "ON" : "OFF"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRSI(!showRSI)}
                      className="w-full flex items-center justify-between px-2 py-1 rounded hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-200">RSI (14)</span>
                      <span className={showRSI ? "text-amber-400 font-bold" : "text-zinc-600"}>
                        {showRSI ? "ON" : "OFF"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleProOverlay("Bollinger Bands (20,2)", showBollinger, setShowBollinger)}
                      className="w-full flex items-center justify-between px-2 py-1 rounded hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-200">{tier === "FREE" ? "🔒 BB (20,2)" : "Bollinger (20,2)"}</span>
                      <span className={showBollinger ? "text-amber-400 font-bold" : "text-zinc-600"}>
                        {showBollinger ? "ON" : "OFF"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleProOverlay("Session VWAP", showVWAP, setShowVWAP)}
                      className="w-full flex items-center justify-between px-2 py-1 rounded hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-200">{tier === "FREE" ? "🔒 VWAP" : "Session VWAP"}</span>
                      <span className={showVWAP ? "text-amber-400 font-bold" : "text-zinc-600"}>
                        {showVWAP ? "ON" : "OFF"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVolume(!showVolume)}
                      className="w-full flex items-center justify-between px-2 py-1 rounded hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-200">Volume Histogram</span>
                      <span className={showVolume ? "text-emerald-400 font-bold" : "text-zinc-600"}>
                        {showVolume ? "ON" : "OFF"}
                      </span>
                    </button>
                  </div>

                  {tier === "PRO" && (
                    <div className="border-t border-zinc-800 pt-1.5 flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          openFloatingWindow("charts", `📊 ${instrument.symbol} Chart`);
                          setStudiesOpen(false);
                        }}
                        className="flex-1 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 cursor-pointer"
                      >
                        ⤢ Float
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          popoutToNativeWindow("charts");
                          setStudiesOpen(false);
                        }}
                        className="flex-1 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 cursor-pointer"
                      >
                        ↗ Popout
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        }
      />

      {/* Free → Pro Conversion Callout */}
      {proPromptFeature && (
        <div className="px-3 py-1.5 bg-amber-950/70 border-b border-amber-500/40 flex items-center justify-between text-xs font-mono shrink-0">
          <span className="text-amber-200">
            🔒 <strong>{proPromptFeature}</strong> ve 25+ ileri teknik gösterge NUR Pro (€49/ay) ile açılır.
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/pricing"
              className="px-2 py-0.5 rounded bg-amber-500 text-black font-bold text-[10px] hover:brightness-110"
            >
              Pro&apos;ya Geç →
            </Link>
            <button
              type="button"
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
        {/* Left Side: Instrument Watchlist (Duplicate symbol search bar removed) */}
        <div className="w-56 border-r border-zinc-800 bg-[#07090d] flex flex-col shrink-0 hidden lg:flex">
          <div className="p-1.5 border-b border-zinc-800 flex gap-1 overflow-x-auto">
            {["ALL", "EQUITIES", "COMMODITIES", "FOREX", "CRYPTO"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                  activeCategory === cat
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/45"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-zinc-900">
            {filteredInstruments.map((item) => {
              const isSelected = item.symbol === selectedSymbol;
              return (
                <button
                  key={item.symbol}
                  onClick={() => selectSymbol(item.symbol)}
                  className={`w-full text-left p-2.5 transition-colors flex items-center justify-between hover:bg-white/5 ${
                    isSelected ? "bg-red-600/15 border-l-2 border-red-500" : ""
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-white font-mono">{item.symbol}</div>
                    <div className="text-[10px] text-slate-400 truncate w-40">{item.name}</div>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-amber-400 border border-zinc-800">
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
