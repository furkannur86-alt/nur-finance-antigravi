"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { fetchMarketCached, isTabHidden } from "@/lib/market/marketClientCache";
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
  const lastBarsRef = useRef<OhlcvBar[]>([]);
  const mountedRef = useRef(true);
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

  const modeRef = useRef(mode);
  const indicatorsRef = useRef(resolvedIndicators);
  const markersRef = useRef(markers);
  const onSnapshotRef = useRef(onSnapshot);

  useEffect(() => {
    modeRef.current = mode;
    indicatorsRef.current = resolvedIndicators;
    markersRef.current = markers;
    onSnapshotRef.current = onSnapshot;
  }, [mode, resolvedIndicators, markers, onSnapshot]);

  useEffect(() => {
    mountedRef.current = true;
    const el = containerRef.current;
    if (!el) return;
    const engine = new NurChartEngine();
    engine.mount(el, modeRef.current);
    engineRef.current = engine;
    return () => {
      mountedRef.current = false;
      engine.unmount();
      engineRef.current = null;
    };
  }, []);

  const markersKey = JSON.stringify(markers);

  // Re-render overlays/mode/markers locally without triggering an OHLCV network refetch
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || lastBarsRef.current.length === 0) return;
    let cancelled = false;
    void (async () => {
      const summary = engine.setMode(mode, resolvedIndicators);
      const finalSummary = await engine.setDataWithWorker(
        lastBarsRef.current,
        resolvedIndicators,
        markers,
        { fitContent: false },
      );
      if (cancelled || !mountedRef.current) return;
      const snap = finalSummary || summary;
      if (snap) {
        setMeta((prev) => ({ ...prev, summary: snap }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    mode,
    resolvedIndicators.showEMA20,
    resolvedIndicators.showEMA50,
    resolvedIndicators.showBollinger,
    resolvedIndicators.showVWAP,
    resolvedIndicators.showVolume,
    resolvedIndicators.showRSI,
    markersKey,
  ]);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      if (isTabHidden() || signal?.aborted) return;
      setLoading(true);
      try {
        const json = await fetchMarketCached<{
          candles: OhlcvBar[];
          provider: string;
          live: boolean;
          latestPrice: number;
          changePct: number;
        }>(
          `/api/market/ohlcv?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&limit=240`,
          { ttlMs: 15_000, skipIfHidden: true },
        );
        if (signal?.aborted || !mountedRef.current || !engineRef.current || !Array.isArray(json.candles)) {
          return;
        }

        lastBarsRef.current = json.candles;
        const summary = engineRef.current.setMode(modeRef.current, indicatorsRef.current);
        const finalSummary = await engineRef.current.setDataWithWorker(
          json.candles,
          indicatorsRef.current,
          markersRef.current,
        );
        if (signal?.aborted || !mountedRef.current) return;
        const snap = finalSummary || summary;
        setMeta({
          provider: json.provider,
          live: json.live,
          latestPrice: json.latestPrice,
          changePct: json.changePct,
          summary: snap,
        });
        if (snap && onSnapshotRef.current) {
          onSnapshotRef.current(snap, json.provider, json.live);
        }
      } catch {
        // Preserve last rendered chart state if cached/live fetch fails transiently.
      } finally {
        if (!signal?.aborted && mountedRef.current) {
          setLoading(false);
        }
      }
    },
    [symbol, interval],
  );

  useEffect(() => {
    engineRef.current?.resetViewport();
    const controller = new AbortController();
    const refreshMs = interval === "1m" || interval === "5m" ? 15_000 : 45_000;
    let timer: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (timer || isTabHidden() || controller.signal.aborted) return;
      timer = setInterval(() => {
        if (!isTabHidden() && !controller.signal.aborted) {
          void loadData(controller.signal);
        }
      }, refreshMs);
    };

    const stopPolling = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopPolling();
      } else if (!controller.signal.aborted) {
        void loadData(controller.signal);
        startPolling();
      }
    };

    if (!isTabHidden()) {
      void loadData(controller.signal);
      startPolling();
    }

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      controller.abort();
      stopPolling();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    };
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
                : "bg-zinc-800 text-zinc-300 border border-zinc-700"
            }`}
            title={meta.live ? `Live market feed (${meta.provider})` : "Reference snapshot"}
          >
            {meta.live ? "● LIVE" : "REF"}
          </span>
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative w-full" style={{ height }}>
        <div ref={containerRef} className="w-full h-full" />
        {loading && (
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-amber-400 border border-amber-500/35">
            Syncing...
          </div>
        )}
      </div>
    </div>
  );
}

