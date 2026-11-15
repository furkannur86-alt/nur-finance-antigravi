"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  evaluateNssYieldAtTenor,
  type NssParameters,
} from "@/lib/quant/nelson-siegel-svensson";

export interface YieldCurvePanelProps {
  className?: string;
}

type CountryId = "US" | "DE" | "GB" | "JP" | "TR";
type DateKey = "current" | "1w_ago" | "1m_ago" | "1y_ago";

interface YieldSet {
  [maturity: string]: number;
}

const MATURITIES = ["1M", "3M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "20Y", "30Y"] as const;
const MATURITY_YEARS: Record<string, number> = {
  "1M": 1/12, "3M": 0.25, "6M": 0.5, "1Y": 1, "2Y": 2, "3Y": 3,
  "5Y": 5, "7Y": 7, "10Y": 10, "20Y": 20, "30Y": 30,
};

const COUNTRY_LABELS: Record<CountryId, string> = {
  US: "US Treasury",
  DE: "German Bund",
  GB: "UK Gilt",
  JP: "Japan JGB",
  TR: "Turkey DIBS",
};

const DATE_LABELS: Record<DateKey, string> = {
  current: "Current",
  "1w_ago": "1W Ago",
  "1m_ago": "1M Ago",
  "1y_ago": "1Y Ago",
};

const CURVE_COLORS: Record<DateKey, string> = {
  current: "#00d4ff",
  "1w_ago": "#a78bfa",
  "1m_ago": "#f59e0b",
  "1y_ago": "#64748b",
};

const NSS_PARAMS: Record<CountryId, NssParameters> = {
  US: { curveId: "US_TREASURY", beta0: 4.45, beta1: -0.80, beta2: -1.20, beta3: 0.60, lambda1: 1.5, lambda2: 5.0 },
  DE: { curveId: "DE_BUND", beta0: 2.80, beta1: -0.50, beta2: -0.60, beta3: 0.30, lambda1: 1.8, lambda2: 6.0 },
  TR: { curveId: "TR_SOVEREIGN_TL", beta0: 38.0, beta1: 8.0, beta2: -5.0, beta3: 2.0, lambda1: 1.2, lambda2: 4.0 },
  GB: { curveId: "US_TREASURY", beta0: 4.30, beta1: -0.60, beta2: -0.90, beta3: 0.40, lambda1: 1.6, lambda2: 5.5 },
  JP: { curveId: "US_TREASURY", beta0: 1.20, beta1: -1.10, beta2: 0.30, beta3: 0.10, lambda1: 2.0, lambda2: 7.0 },
};

const YIELD_DATA: Record<CountryId, Record<DateKey, YieldSet>> = {
  US: {
    current:  { "1M": 5.30, "3M": 5.25, "6M": 5.10, "1Y": 4.85, "2Y": 4.40, "3Y": 4.20, "5Y": 4.10, "7Y": 4.15, "10Y": 4.25, "20Y": 4.55, "30Y": 4.45 },
    "1w_ago": { "1M": 5.28, "3M": 5.22, "6M": 5.08, "1Y": 4.82, "2Y": 4.38, "3Y": 4.18, "5Y": 4.08, "7Y": 4.12, "10Y": 4.22, "20Y": 4.52, "30Y": 4.42 },
    "1m_ago": { "1M": 5.35, "3M": 5.30, "6M": 5.15, "1Y": 4.90, "2Y": 4.50, "3Y": 4.30, "5Y": 4.15, "7Y": 4.20, "10Y": 4.30, "20Y": 4.60, "30Y": 4.50 },
    "1y_ago": { "1M": 5.50, "3M": 5.45, "6M": 5.35, "1Y": 5.10, "2Y": 4.80, "3Y": 4.55, "5Y": 4.35, "7Y": 4.30, "10Y": 4.30, "20Y": 4.50, "30Y": 4.40 },
  },
  DE: {
    current:  { "1M": 3.40, "3M": 3.35, "6M": 3.20, "1Y": 3.00, "2Y": 2.75, "3Y": 2.60, "5Y": 2.45, "7Y": 2.50, "10Y": 2.55, "20Y": 2.70, "30Y": 2.65 },
    "1w_ago": { "1M": 3.38, "3M": 3.33, "6M": 3.18, "1Y": 2.98, "2Y": 2.73, "3Y": 2.58, "5Y": 2.43, "7Y": 2.48, "10Y": 2.53, "20Y": 2.68, "30Y": 2.63 },
    "1m_ago": { "1M": 3.45, "3M": 3.40, "6M": 3.28, "1Y": 3.08, "2Y": 2.85, "3Y": 2.70, "5Y": 2.55, "7Y": 2.58, "10Y": 2.62, "20Y": 2.78, "30Y": 2.72 },
    "1y_ago": { "1M": 3.80, "3M": 3.75, "6M": 3.60, "1Y": 3.35, "2Y": 3.10, "3Y": 2.90, "5Y": 2.70, "7Y": 2.70, "10Y": 2.75, "20Y": 2.90, "30Y": 2.85 },
  },
  GB: {
    current:  { "1M": 5.10, "3M": 5.05, "6M": 4.90, "1Y": 4.70, "2Y": 4.35, "3Y": 4.20, "5Y": 4.10, "7Y": 4.15, "10Y": 4.25, "20Y": 4.55, "30Y": 4.50 },
    "1w_ago": { "1M": 5.08, "3M": 5.02, "6M": 4.88, "1Y": 4.68, "2Y": 4.33, "3Y": 4.18, "5Y": 4.08, "7Y": 4.13, "10Y": 4.23, "20Y": 4.53, "30Y": 4.48 },
    "1m_ago": { "1M": 5.15, "3M": 5.10, "6M": 4.95, "1Y": 4.78, "2Y": 4.45, "3Y": 4.30, "5Y": 4.18, "7Y": 4.22, "10Y": 4.32, "20Y": 4.62, "30Y": 4.58 },
    "1y_ago": { "1M": 5.30, "3M": 5.25, "6M": 5.15, "1Y": 4.95, "2Y": 4.65, "3Y": 4.45, "5Y": 4.30, "7Y": 4.28, "10Y": 4.30, "20Y": 4.55, "30Y": 4.48 },
  },
  JP: {
    current:  { "1M": 0.05, "3M": 0.08, "6M": 0.12, "1Y": 0.20, "2Y": 0.35, "3Y": 0.45, "5Y": 0.60, "7Y": 0.75, "10Y": 0.90, "20Y": 1.55, "30Y": 1.70 },
    "1w_ago": { "1M": 0.05, "3M": 0.07, "6M": 0.11, "1Y": 0.19, "2Y": 0.33, "3Y": 0.43, "5Y": 0.58, "7Y": 0.73, "10Y": 0.88, "20Y": 1.53, "30Y": 1.68 },
    "1m_ago": { "1M": 0.04, "3M": 0.06, "6M": 0.10, "1Y": 0.18, "2Y": 0.30, "3Y": 0.40, "5Y": 0.55, "7Y": 0.70, "10Y": 0.85, "20Y": 1.50, "30Y": 1.65 },
    "1y_ago": { "1M": -0.05, "3M": -0.02, "6M": 0.02, "1Y": 0.08, "2Y": 0.15, "3Y": 0.22, "5Y": 0.35, "7Y": 0.50, "10Y": 0.70, "20Y": 1.35, "30Y": 1.50 },
  },
  TR: {
    current:  { "1M": 45.0, "3M": 44.5, "6M": 43.0, "1Y": 41.0, "2Y": 38.0, "3Y": 36.0, "5Y": 33.0, "7Y": 31.5, "10Y": 30.0, "20Y": 29.0, "30Y": 28.5 },
    "1w_ago": { "1M": 45.2, "3M": 44.7, "6M": 43.2, "1Y": 41.2, "2Y": 38.2, "3Y": 36.2, "5Y": 33.2, "7Y": 31.7, "10Y": 30.2, "20Y": 29.2, "30Y": 28.7 },
    "1m_ago": { "1M": 46.0, "3M": 45.5, "6M": 44.0, "1Y": 42.0, "2Y": 39.5, "3Y": 37.5, "5Y": 34.5, "7Y": 33.0, "10Y": 31.5, "20Y": 30.5, "30Y": 30.0 },
    "1y_ago": { "1M": 42.0, "3M": 41.5, "6M": 40.0, "1Y": 38.0, "2Y": 35.5, "3Y": 33.5, "5Y": 30.5, "7Y": 29.0, "10Y": 27.5, "20Y": 26.0, "30Y": 25.5 },
  },
};

const SVG_W = 700;
const SVG_H = 340;
const PAD = { top: 30, right: 30, bottom: 40, left: 55 };
const PLOT_W = SVG_W - PAD.left - PAD.right;
const PLOT_H = SVG_H - PAD.top - PAD.bottom;

function getYieldRange(country: CountryId, dates: DateKey[]): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (const d of dates) {
    const yields = YIELD_DATA[country][d];
    for (const m of MATURITIES) {
      const v = yields[m];
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  const pad = (max - min) * 0.15 || 0.5;
  return [Math.floor((min - pad) * 10) / 10, Math.ceil((max + pad) * 10) / 10];
}

function xForIdx(idx: number): number {
  return PAD.left + (idx / (MATURITIES.length - 1)) * PLOT_W;
}

function yForValue(val: number, yMin: number, yMax: number): number {
  const range = yMax - yMin || 1;
  return PAD.top + PLOT_H - ((val - yMin) / range) * PLOT_H;
}

function buildPath(yields: YieldSet, yMin: number, yMax: number): string {
  return MATURITIES.map((m, i) => {
    const x = xForIdx(i);
    const y = yForValue(yields[m], yMin, yMax);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

function buildNssPath(params: NssParameters, yMin: number, yMax: number): string {
  const steps = 50;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const tau = (1 / 12) + (i / steps) * (30 - 1 / 12);
    const { zeroYieldPct } = evaluateNssYieldAtTenor(params, tau);
    const x = PAD.left + ((tau - 1 / 12) / (30 - 1 / 12)) * PLOT_W;
    const y = yForValue(zeroYieldPct, yMin, yMax);
    points.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return points.join(" ");
}

export default function YieldCurvePanel({ className }: YieldCurvePanelProps) {
  const [country, setCountry] = useState<CountryId>("US");
  const [selectedDates, setSelectedDates] = useState<DateKey[]>(["current"]);
  const [showNss, setShowNss] = useState(true);
  const [showSpread, setShowSpread] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const toggleDate = useCallback((d: DateKey) => {
    setSelectedDates((prev) => {
      if (prev.includes(d)) return prev.length > 1 ? prev.filter((x) => x !== d) : prev;
      if (prev.length >= 3) return [...prev.slice(1), d];
      return [...prev, d];
    });
  }, []);

  const [yMin, yMax] = useMemo(() => getYieldRange(country, selectedDates), [country, selectedDates]);

  const spread2s10s = useMemo(() => {
    const cur = YIELD_DATA[country].current;
    return ((cur["10Y"] ?? 0) - (cur["2Y"] ?? 0)).toFixed(2);
  }, [country]);

  const isInverted = Number(spread2s10s) < 0;

  const nssParams = NSS_PARAMS[country];

  const yTicks = useMemo(() => {
    const range = yMax - yMin;
    const step = range > 20 ? 5 : range > 8 ? 2 : range > 3 ? 1 : 0.5;
    const ticks: number[] = [];
    let v = Math.ceil(yMin / step) * step;
    while (v <= yMax) {
      ticks.push(v);
      v += step;
    }
    return ticks;
  }, [yMin, yMax]);

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-zinc-100 font-mono text-xs ${className ?? ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800/60">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400 font-bold text-sm">YIELD CURVE</span>
          <span className="text-[10px] text-zinc-500">NSS Model</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${isInverted ? "bg-red-900/50 text-red-400" : "bg-emerald-900/50 text-emerald-400"}`}>
            2s10s: {spread2s10s}%
          </span>
          {isInverted && (
            <span className="text-[10px] bg-red-600/80 text-white px-1.5 py-0.5 rounded animate-pulse font-bold">
              INVERTED
            </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-zinc-800/40">
        {/* Country selector */}
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value as CountryId)}
          className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-[11px] text-zinc-200 focus:border-cyan-500 outline-none"
        >
          {(Object.keys(COUNTRY_LABELS) as CountryId[]).map((c) => (
            <option key={c} value={c}>{COUNTRY_LABELS[c]}</option>
          ))}
        </select>

        {/* Date toggles */}
        <div className="flex gap-1">
          {(Object.keys(DATE_LABELS) as DateKey[]).map((d) => (
            <button
              key={d}
              onClick={() => toggleDate(d)}
              className={`px-2 py-0.5 rounded text-[10px] border transition ${
                selectedDates.includes(d)
                  ? "border-cyan-500/60 bg-cyan-900/30 text-cyan-300"
                  : "border-zinc-700 bg-zinc-900 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {DATE_LABELS[d]}
            </button>
          ))}
        </div>

        {/* Toggle buttons */}
        <button
          onClick={() => setShowNss((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] border transition ${
            showNss ? "border-amber-500/60 bg-amber-900/30 text-amber-300" : "border-zinc-700 bg-zinc-900 text-zinc-500"
          }`}
        >
          NSS Fit
        </button>
        <button
          onClick={() => setShowSpread((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] border transition ${
            showSpread ? "border-emerald-500/60 bg-emerald-900/30 text-emerald-300" : "border-zinc-700 bg-zinc-900 text-zinc-500"
          }`}
        >
          Spread View
        </button>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0 px-2 py-1">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Grid lines */}
          {yTicks.map((t) => {
            const y = yForValue(t, yMin, yMax);
            return (
              <g key={`ytick-${t}`}>
                <line x1={PAD.left} x2={SVG_W - PAD.right} y1={y} y2={y} stroke="#27272a" strokeWidth={0.5} />
                <text x={PAD.left - 6} y={y + 3} textAnchor="end" fill="#71717a" fontSize={9}>{t.toFixed(1)}%</text>
              </g>
            );
          })}

          {/* X axis labels */}
          {MATURITIES.map((m, i) => {
            const x = xForIdx(i);
            return (
              <g key={`xtick-${m}`}>
                <line x1={x} x2={x} y1={PAD.top} y2={SVG_H - PAD.bottom} stroke="#18181b" strokeWidth={0.5} />
                <text x={x} y={SVG_H - PAD.bottom + 14} textAnchor="middle" fill="#71717a" fontSize={9}>{m}</text>
              </g>
            );
          })}

          {/* Yield curves */}
          {selectedDates.map((d) => (
            <path
              key={`curve-${d}`}
              d={buildPath(YIELD_DATA[country][d], yMin, yMax)}
              fill="none"
              stroke={CURVE_COLORS[d]}
              strokeWidth={d === "current" ? 2.5 : 1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={d === "current" ? 1 : 0.7}
            />
          ))}

          {/* NSS fitted curve overlay */}
          {showNss && nssParams && (
            <path
              d={buildNssPath(nssParams, yMin, yMax)}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="6 3"
              opacity={0.8}
            />
          )}

          {/* Spread area (10Y - 2Y) */}
          {showSpread && selectedDates.includes("current") && (() => {
            const cur = YIELD_DATA[country].current;
            const y2 = cur["2Y"];
            const y10 = cur["10Y"];
            const x2 = xForIdx(MATURITIES.indexOf("2Y"));
            const x10 = xForIdx(MATURITIES.indexOf("10Y"));
            const yTop2 = yForValue(y2, yMin, yMax);
            const yTop10 = yForValue(y10, yMin, yMax);
            const yBot2 = yForValue(Math.min(y2, y10), yMin, yMax);
            const yBot10 = yForValue(Math.min(y2, y10), yMin, yMax);
            const fillColor = isInverted ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)";
            return (
              <g>
                <rect
                  x={x2}
                  y={Math.min(yTop2, yTop10)}
                  width={x10 - x2}
                  height={Math.abs(yTop10 - yTop2) || 2}
                  fill={fillColor}
                  rx={2}
                />
                <text
                  x={(x2 + x10) / 2}
                  y={Math.min(yTop2, yTop10) - 4}
                  textAnchor="middle"
                  fill={isInverted ? "#ef4444" : "#10b981"}
                  fontSize={10}
                  fontWeight="bold"
                >
                  {spread2s10s}% spread
                </text>
              </g>
            );
          })()}

          {/* Data points */}
          {selectedDates.map((d) =>
            MATURITIES.map((m, i) => {
              const x = xForIdx(i);
              const y = yForValue(YIELD_DATA[country][d][m], yMin, yMax);
              return (
                <circle
                  key={`pt-${d}-${m}`}
                  cx={x}
                  cy={y}
                  r={hoverIdx === i ? 4 : 2.5}
                  fill={CURVE_COLORS[d]}
                  stroke="#0a0c10"
                  strokeWidth={1}
                />
              );
            })
          )}

          {/* Hover crosshair + tooltip */}
          {hoverIdx !== null && (() => {
            const x = xForIdx(hoverIdx);
            const mat = MATURITIES[hoverIdx];
            return (
              <g>
                <line x1={x} x2={x} y1={PAD.top} y2={SVG_H - PAD.bottom} stroke="#a1a1aa" strokeWidth={0.5} strokeDasharray="3 2" />
                <rect
                  x={x + 8}
                  y={PAD.top + 4}
                  width={110}
                  height={14 + selectedDates.length * 14}
                  rx={4}
                  fill="#18181b"
                  stroke="#3f3f46"
                  strokeWidth={0.5}
                  opacity={0.95}
                />
                <text x={x + 14} y={PAD.top + 15} fill="#a1a1aa" fontSize={9} fontWeight="bold">{mat}</text>
                {selectedDates.map((d, di) => (
                  <text
                    key={`tip-${d}`}
                    x={x + 14}
                    y={PAD.top + 29 + di * 14}
                    fill={CURVE_COLORS[d]}
                    fontSize={9}
                  >
                    {DATE_LABELS[d]}: {YIELD_DATA[country][d][mat].toFixed(2)}%
                  </text>
                ))}
              </g>
            );
          })()}

          {/* Hover zones */}
          {MATURITIES.map((_, i) => {
            const x = xForIdx(i);
            const halfGap = (PLOT_W / (MATURITIES.length - 1)) / 2;
            return (
              <rect
                key={`hover-${i}`}
                x={x - halfGap}
                y={PAD.top}
                width={halfGap * 2}
                height={PLOT_H}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}

          {/* Legend */}
          {selectedDates.map((d, i) => (
            <g key={`legend-${d}`} transform={`translate(${PAD.left + 10 + i * 100}, ${PAD.top + 8})`}>
              <line x1={0} x2={16} y1={0} y2={0} stroke={CURVE_COLORS[d]} strokeWidth={2} />
              <text x={20} y={3} fill={CURVE_COLORS[d]} fontSize={9}>{DATE_LABELS[d]}</text>
            </g>
          ))}

          {showNss && (
            <g transform={`translate(${PAD.left + 10 + selectedDates.length * 100}, ${PAD.top + 8})`}>
              <line x1={0} x2={16} y1={0} y2={0} stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 2" />
              <text x={20} y={3} fill="#f59e0b" fontSize={9}>NSS Fit</text>
            </g>
          )}
        </svg>
      </div>

      {/* NSS Parameters */}
      {showNss && nssParams && (
        <div className="px-3 py-1.5 border-t border-zinc-800/40 flex items-center gap-3 text-[10px] text-zinc-500">
          <span className="text-amber-400 font-bold">NSS:</span>
          <span>β₀={nssParams.beta0}</span>
          <span>β₁={nssParams.beta1}</span>
          <span>β₂={nssParams.beta2}</span>
          <span>β₃={nssParams.beta3}</span>
          <span>λ₁={nssParams.lambda1}</span>
          <span>λ₂={nssParams.lambda2}</span>
        </div>
      )}

      {/* Data table */}
      <div className="border-t border-zinc-800/60 max-h-28 overflow-y-auto">
        <table className="w-full text-[10px]">
          <thead>
            <tr className="bg-zinc-900/80 text-zinc-500">
              <th className="text-left px-2 py-1 sticky top-0 bg-zinc-900/80">Maturity</th>
              {selectedDates.map((d) => (
                <th key={d} className="text-right px-2 py-1 sticky top-0 bg-zinc-900/80" style={{ color: CURVE_COLORS[d] }}>
                  {DATE_LABELS[d]}
                </th>
              ))}
              {selectedDates.length >= 2 && (
                <th className="text-right px-2 py-1 sticky top-0 bg-zinc-900/80 text-zinc-400">Δ</th>
              )}
            </tr>
          </thead>
          <tbody>
            {MATURITIES.map((m, i) => {
              const vals = selectedDates.map((d) => YIELD_DATA[country][d][m]);
              const delta = selectedDates.length >= 2 ? vals[0] - vals[vals.length - 1] : null;
              return (
                <tr
                  key={m}
                  className={`border-t border-zinc-800/30 hover:bg-zinc-800/30 ${hoverIdx === i ? "bg-zinc-800/50" : ""}`}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  <td className="px-2 py-0.5 text-zinc-400 font-bold">{m}</td>
                  {vals.map((v, vi) => (
                    <td key={vi} className="text-right px-2 py-0.5 text-zinc-200">{v.toFixed(2)}%</td>
                  ))}
                  {delta !== null && (
                    <td className={`text-right px-2 py-0.5 ${delta > 0 ? "text-emerald-400" : delta < 0 ? "text-red-400" : "text-zinc-500"}`}>
                      {delta > 0 ? "+" : ""}{(delta * 100).toFixed(0)}bp
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
