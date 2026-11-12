"use client";

import React, { useMemo, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  getPhase1WorldSnapshot,
  propagateShockBFS,
} from "@/lib/geo/worldModelEngine";
import type { ShockImpactEntity } from "@/lib/geo/worldModelTypes";

interface WarRoomImpactPanelProps {
  mode: "gainers" | "losers";
  eventId?: string;
}

const EVENT_PRESETS = [
  { id: "strait_of_hormuz", label: "Strait of Hormuz (Crude & LNG Shock)", intensity: 85 },
  { id: "taiwan_strait", label: "Taiwan Strait (Silicon Shield & Semis Blockade)", intensity: 90 },
  { id: "suez_canal", label: "Suez / Bab el-Mandeb (Red Sea & Container Choke)", intensity: 80 },
  { id: "malacca_strait", label: "Malacca Strait (East Asia Energy & Nickel Choke)", intensity: 78 },
  { id: "panama_canal", label: "Panama Canal (Trans-Pacific Ag & Lithium Corridor)", intensity: 68 },
  { id: "bosphorus_grain", label: "Black Sea / Bosphorus (Grain & Metals Blockade)", intensity: 72 },
];

export default function WarRoomImpactPanel({
  mode,
  eventId: propEventId,
}: WarRoomImpactPanelProps) {
  const activeArcId = useIDEStore((s) => s.activeArcId);
  const activeGeoEvent = useIDEStore((s) => s.activeGeoEvent);
  const setActiveSymbol = useIDEStore((s) => s.setActiveSymbol);
  const popoutToNativeWindow = useIDEStore((s) => s.popoutToNativeWindow);
  const vixLevel = useIDEStore((s) => s.liveVixLevel ?? 18.5);

  const [selectedEventId, setSelectedEventId] = useState(
    propEventId || activeGeoEvent?.id || activeArcId || "strait_of_hormuz",
  );
  const [entityFilter, setEntityFilter] = useState<
    "ALL" | "SECTOR" | "STOCK" | "COUNTRY" | "FX" | "COMMODITY"
  >("ALL");

  const activePreset =
    EVENT_PRESETS.find((e) => e.id === selectedEventId) ?? EVENT_PRESETS[0];

  const shockResult = useMemo(() => {
    const snap = getPhase1WorldSnapshot();
    return propagateShockBFS(snap, activePreset.id, activePreset.intensity);
  }, [activePreset.id, activePreset.intensity]);

  const vixRegimeHigh = vixLevel >= 30;
  const rawList: ShockImpactEntity[] =
    mode === "gainers" ? shockResult.tailwinds : shockResult.headwinds;

  const filtered = useMemo(() => {
    if (entityFilter === "ALL") return rawList;
    return rawList.filter((item) => item.entityType === entityFilter);
  }, [rawList, entityFilter]);

  const isGainer = mode === "gainers";
  const headerAccent =
    isGainer && !vixRegimeHigh
      ? "text-emerald-300 border-emerald-500/30 bg-emerald-500/10"
      : "text-rose-300 border-rose-500/30 bg-rose-500/10";

  return (
    <div className="flex flex-col h-full bg-[#070b14] text-slate-100 font-mono text-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#0b1120]">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${headerAccent}`}>
            {vixRegimeHigh && isGainer
              ? "⚠️ VIX ≥ 30 — STRESS & LIQUIDITY WATCH"
              : isGainer
                ? "▲ TAILWINDS / RELATIVE STRENGTH"
                : "▼ HEADWINDS / VULNERABILITY"}
          </span>
          <span className="text-[10px] text-slate-400">
            BFS Depth 3 · {shockResult.chokepointId}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Select War-Room Event"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[10px] text-slate-200"
          >
            {EVENT_PRESETS.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              popoutToNativeWindow(isGainer ? "warroom-gainers" : "warroom-losers")
            }
            className="px-2 py-1 rounded border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 text-[10px]"
            title="Pop out to dedicated monitor"
          >
            ↗ POPOUT
          </button>
        </div>
      </div>

      {vixRegimeHigh && (
        <div className="px-3 py-1.5 bg-rose-950/60 border-b border-rose-500/30 text-[10px] text-rose-200">
          VIX {vixLevel.toFixed(1)} ≥ 30: High-volatility regime active. Positive momentum tags suppressed; prioritize liquidity &amp; gap risk telemetry.
        </div>
      )}

      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-slate-800/80 bg-[#080d18] overflow-x-auto">
        {(["ALL", "SECTOR", "STOCK", "COUNTRY", "FX", "COMMODITY"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setEntityFilter(tab)}
            className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap ${
              entityFilter === tab
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {filtered.map((item) => {
          const typeBadgeStyle =
            item.entityType === "COMMODITY"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              : item.entityType === "FX"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                : item.entityType === "SECTOR"
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                  : item.entityType === "STOCK"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : item.entityType === "COUNTRY"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : "bg-slate-800 text-slate-300";

          return (
            <button
              key={`${item.entityType}-${item.id}`}
              type="button"
              onClick={() => {
                if (item.ticker) setActiveSymbol(item.ticker);
              }}
              className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-slate-800 bg-[#0b1220] hover:border-cyan-500/40 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${typeBadgeStyle}`}>
                    {item.entityType}
                  </span>
                  <span className="font-bold text-white truncate">
                    {item.ticker ? `${item.ticker} · ` : ""}
                    {item.label}
                  </span>
                  <span className="text-[9px] text-slate-500">{item.countryIso3}</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                  Hop {item.hopDepth} · {item.mechanism}
                </div>
              </div>

            <div className="text-right shrink-0">
              <div
                className={`font-bold ${
                  item.projectedDeltaPct >= 0 && !vixRegimeHigh
                    ? "text-emerald-400"
                    : "text-rose-400"
                }`}
              >
                {item.projectedDeltaPct >= 0 ? "+" : ""}
                {item.projectedDeltaPct.toFixed(2)}%
              </div>
              <div className="text-[9px] text-slate-400">
                Weight {item.causalWeight}/100
              </div>
            </div>
          </button>
        );
      })}
      </div>

      <div className="px-3 py-1.5 border-t border-slate-800 bg-[#05080f] text-[9px] text-slate-500">
        Research &amp; Causal Telemetry Only (§32 KWG) — Not investment advice or trade execution.
      </div>
    </div>
  );
}

