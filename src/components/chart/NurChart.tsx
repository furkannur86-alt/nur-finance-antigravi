"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  NurChartEngine,
  type ChartEventMarker,
  type ChartIndicatorConfig,
  type ChartMode,
  type ChartSummarySnapshot,
} from "./NurChartEngine";
import type { OhlcvBar } from "@/lib/quant/chart-indicators";

export interface NurChartProps {
  symbol: string;
  interval?: "1m" | "5m" | "15m" | "1h" | "4h" | "1d";
  mode?: ChartMode;
  height?: number;
  compact?: boolean;
  markers?: ChartEventMarker[];
  indicators?: Partial<ChartIndicatorConfig>;
  onSnapshot?: (summary: ChartSummarySnapshot, provider: string, live: boolean) => void;
}

const DEFAULT_INDICATORS: ChartIndicatorConfig = {
  showEMA20: true,
  showEMA50: true,
  showBollinger: false,
  showVWAP: false,
  showVolume: true,
  showRSI: false,
};

export default function NurChart({
  symbol,
  interval = "15m",
  mode = "CANDLE",
  height = 360,
  compact = false,
  markers = [],
  indicators,
  onSnapshot,
}: NurChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<NurChartEngine | null>(null);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<{
    provider: string;
    live: boolean;
    latestPrice: number;
    changePct: number;
    summary: ChartSummarySnapshot | null;
  }>({
    provider: "loading",
    live: false,
    latestPrice: 0,
    changePct: 0,
    summary: null,
  });

  const resolvedIndicators: ChartIndicatorConfig = {
    ...DEFAULT_INDICATORS,
    ...indicators,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const engine = new NurChartEngine();
    engine.mount(el, mode);
    engineRef.current = engine;
    return () => {
      engine.unmount();
      engineRef.current = null;
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/market/ohlcv?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&limit=240`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        candles: OhlcvBar[];
        provider: string;
        live: boolean;
        latestPrice: number;
        changePct: number;
      };
      if (!engineRef.current || !Array.isArray(json.candles)) return;

      const summary = engineRef.current.setMode(mode, resolvedIndicators);
      const finalSummary = engineRef.current.setData(json.candles, resolvedIndicators, markers);
      const snap = finalSummary || summary;
      setMeta({
        provider: json.provider,
        live: json.live,
        latestPrice: json.latestPrice,
        changePct: json.changePct,
        summary: snap,
      });
      if (snap && onSnapshot) {
        onSnapshot(snap, json.provider, json.live);
      }
    } finally {
      setLoading(false);
    }
  }, [
    symbol,
    interval,
    mode,
    resolvedIndicators.showEMA20,
    resolvedIndicators.showEMA50,
    resolvedIndicators.showBollinger,
    resolvedIndicators.showVWAP,
    resolvedIndicators.showVolume,
    resolvedIndicators.showRSI,
    JSON.stringify(markers),
  ]);

  useEffect(() => {
    void loadData();
    const refreshMs = interval === "1m" || interval === "5m" ? 20000 : 45000;
    const timer = setInterval(() => {
      void loadData();
    }, refreshMs);
    return () => clearInterval(timer);
  }, [loadData, interval]);

  const decimals = meta.latestPrice >= 100 ? 2 : meta.latestPrice >= 2 ? 3 : 4;

  return (
    <div className="flex flex-col w-full rounded-lg border border-slate-800/90 bg-[#050914] overflow-hidden">
      {/* Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#090f1e] border-b border-slate-800/80 text-[11px] font-mono">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white">{symbol}</span>
          <span className="text-slate-400">{interval.toUpperCase()}</span>
          {meta.latestPrice > 0 && (
            <span className="font-bold text-slate-100">
              {meta.latestPrice.toLocaleString("en-US", {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
              })}
            </span>
          )}
          <span className={meta.changePct >= 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
            {meta.changePct >= 0 ? "+" : ""}
            {meta.changePct.toFixed(2)}%
          </span>
        </div>

        <div className="flex items-center gap-2 text-[10px]">
          {meta.summary?.latestRSI !== null && meta.summary?.latestRSI !== undefined && (
            <span className="text-cyan-300">
              RSI(14): <strong>{meta.summary.latestRSI.toFixed(1)}</strong>
            </span>
          )}
          {!compact && meta.summary?.latestEMA20 !== null && meta.summary?.latestEMA20 !== undefined && (
            <span className="text-amber-300">
              EMA20: <strong>{meta.summary.latestEMA20.toFixed(2)}</strong>
            </span>
          )}
          <span
            className={`px-1.5 py-0.5 rounded font-bold ${
              meta.live
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : "bg-slate-700/40 text-slate-300 border border-slate-600/40"
            }`}
          >
            {meta.live ? meta.provider.toUpperCase() : "OFFLINE REF"}
          </span>
        </div>
      </div>

      {/* Canvas2D Chart Container */}
      <div className="relative w-full" style={{ height }}>
        <div ref={containerRef} className="w-full h-full" />
        {loading && (
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
            Canvas2D Sync...
          </div>
        )}
      </div>
    </div>
  );
}

