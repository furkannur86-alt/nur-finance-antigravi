"use client";

import React, { useState, useMemo } from "react";
import { sviImpliedVol, type SVIParameters } from "@/lib/quant/options-surface";

export interface VolatilitySurfacePanelProps {
  className?: string;
}

type ViewMode = "surface" | "smile" | "skew";

const SVI_PARAMS: Record<string, SVIParameters> = {
  "SPX": { a: 0.04, b: 0.15, rho: -0.25, m: 0.0, sigma: 0.12 },
  "AAPL": { a: 0.06, b: 0.20, rho: -0.20, m: 0.02, sigma: 0.15 },
  "TSLA": { a: 0.10, b: 0.30, rho: -0.15, m: 0.05, sigma: 0.20 },
};

const STRIKES_PCT = [0.80, 0.85, 0.90, 0.95, 0.975, 1.0, 1.025, 1.05, 1.10, 1.15, 1.20];
const EXPIRIES_DAYS = [7, 14, 30, 60, 90, 120, 180, 270, 365];

interface SurfacePoint {
  strike: number;
  expiry: number;
  iv: number;
}

function generateSurface(spot: number, params: SVIParameters): SurfacePoint[] {
  const points: SurfacePoint[] = [];
  for (const exp of EXPIRIES_DAYS) {
    for (const pct of STRIKES_PCT) {
      const strike = spot * pct;
      const iv = sviImpliedVol(spot, strike, exp, params) * 100;
      points.push({ strike: Math.round(strike), expiry: exp, iv: Math.round(iv * 100) / 100 });
    }
  }
  return points;
}

function ivColor(iv: number): string {
  if (iv >= 50) return "#dc2626";
  if (iv >= 40) return "#ef4444";
  if (iv >= 30) return "#f97316";
  if (iv >= 25) return "#f59e0b";
  if (iv >= 20) return "#eab308";
  if (iv >= 15) return "#22c55e";
  return "#16a34a";
}

export default function VolatilitySurfacePanel({ className = "" }: VolatilitySurfacePanelProps) {
  const [underlying, setUnderlying] = useState<string>("SPX");
  const [viewMode, setViewMode] = useState<ViewMode>("surface");

  const spotPrices: Record<string, number> = { SPX: 5850, AAPL: 195, TSLA: 250 };
  const spot = spotPrices[underlying];
  const params = SVI_PARAMS[underlying];

  const surface = useMemo(() => generateSurface(spot, params), [spot, params]);

  const atmVol = useMemo(() => {
    const atm = surface.find((p) => Math.abs(p.strike - spot) < spot * 0.03 && p.expiry === 30);
    return atm?.iv ?? 0;
  }, [surface, spot]);

  const skew25d = useMemo(() => {
    const exp30 = surface.filter((p) => p.expiry === 30);
    const otmPut = exp30.find((p) => p.strike <= spot * 0.92);
    const otmCall = exp30.find((p) => p.strike >= spot * 1.08);
    if (otmPut && otmCall) return Math.round((otmPut.iv - otmCall.iv) * 100) / 100;
    return 0;
  }, [surface, spot]);

  const gridStrikeLabels = STRIKES_PCT.map((p) => Math.round(spot * p));
  const W = 780;
  const H = 400;
  const marginL = 60;
  const marginB = 40;
  const marginT = 20;
  const marginR = 20;
  const plotW = W - marginL - marginR;
  const plotH = H - marginT - marginB;

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm tracking-wider">VOLATILITY SURFACE</span>
          <span className="text-slate-500 text-[10px]">(SVI Parametric)</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {Object.keys(SVI_PARAMS).map((u) => (
              <button
                key={u}
                onClick={() => setUnderlying(u)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                  underlying === u
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-0.5 bg-slate-900/60 rounded-lg p-0.5">
            {(["surface", "smile", "skew"] as ViewMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition uppercase ${
                  viewMode === m
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/40"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 px-3 py-1.5 border-b border-slate-800/40 bg-[#0a0c10] shrink-0">
        <div className="flex items-center gap-1">
          <span className="text-slate-500">ATM Vol:</span>
          <span className="text-yellow-400 font-bold">{atmVol.toFixed(1)}%</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-slate-500">25&#916; Skew:</span>
          <span className={`font-bold ${skew25d > 0 ? "text-red-400" : "text-green-400"}`}>{skew25d.toFixed(1)}%</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-slate-500">Spot:</span>
          <span className="text-white font-bold">${spot.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-2">
        {viewMode === "surface" && (
          <div className="w-full h-full overflow-auto">
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-[#0d1017] text-slate-500 p-1 text-left z-10">DTE \ K</th>
                  {gridStrikeLabels.map((k) => (
                    <th key={k} className="text-slate-400 p-1 text-center font-normal whitespace-nowrap">
                      {k}
                      {Math.abs(k - spot) < spot * 0.03 && <span className="text-yellow-400 ml-0.5">*</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXPIRIES_DAYS.map((exp) => (
                  <tr key={exp}>
                    <td className="sticky left-0 bg-[#0d1017] text-slate-400 p-1 font-bold z-10">{exp}d</td>
                    {STRIKES_PCT.map((pct, j) => {
                      const pt = surface.find((p) => p.expiry === exp && p.strike === gridStrikeLabels[j]);
                      const iv = pt?.iv ?? 0;
                      return (
                        <td
                          key={j}
                          className="p-1 text-center transition-opacity hover:opacity-80"
                          style={{ backgroundColor: ivColor(iv) + "40", color: "#fff" }}
                        >
                          {iv.toFixed(1)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {viewMode === "smile" && (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ minHeight: 250 }}>
            {[30, 90, 180, 365].map((exp, idx) => {
              const expPoints = surface.filter((p) => p.expiry === exp);
              const colors = ["#22c55e", "#38bdf8", "#f59e0b", "#ef4444"];
              const color = colors[idx];
              if (expPoints.length === 0) return null;
              const ivMin = 5;
              const ivMax = 80;
              const d = expPoints.map((p, i) => {
                const x = marginL + (i / (expPoints.length - 1)) * plotW;
                const y = marginT + plotH - ((p.iv - ivMin) / (ivMax - ivMin)) * plotH;
                return `${i === 0 ? "M" : "L"}${x},${y}`;
              }).join(" ");
              return (
                <g key={exp}>
                  <path d={d} fill="none" stroke={color} strokeWidth={2} />
                  <text x={W - marginR - 4} y={marginT + 14 + idx * 14} textAnchor="end" fill={color} fontSize={10} fontFamily="monospace">{exp}d</text>
                </g>
              );
            })}
            <line x1={marginL} y1={marginT + plotH} x2={marginL + plotW} y2={marginT + plotH} stroke="#334155" strokeWidth={1} />
            <line x1={marginL} y1={marginT} x2={marginL} y2={marginT + plotH} stroke="#334155" strokeWidth={1} />
            <text x={marginL - 8} y={marginT + 4} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">80%</text>
            <text x={marginL - 8} y={marginT + plotH} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">5%</text>
            {STRIKES_PCT.filter((_, i) => i % 2 === 0).map((pct, i, arr) => (
              <text
                key={pct}
                x={marginL + (i / (arr.length - 1)) * plotW}
                y={H - 8}
                textAnchor="middle"
                fill="#64748b"
                fontSize={9}
                fontFamily="monospace"
              >
                {Math.round(pct * 100)}%
              </text>
            ))}
          </svg>
        )}

        {viewMode === "skew" && (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ minHeight: 250 }}>
            {(() => {
              const skewData = EXPIRIES_DAYS.map((exp) => {
                const pts = surface.filter((p) => p.expiry === exp);
                const otmP = pts.find((p) => p.strike <= spot * 0.92);
                const otmC = pts.find((p) => p.strike >= spot * 1.08);
                return { exp, skew: otmP && otmC ? otmP.iv - otmC.iv : 0 };
              });
              const maxSkew = Math.max(20, ...skewData.map((d) => Math.abs(d.skew)));
              const d = skewData.map((p, i) => {
                const x = marginL + (i / (skewData.length - 1)) * plotW;
                const y = marginT + plotH / 2 - (p.skew / maxSkew) * (plotH / 2);
                return `${i === 0 ? "M" : "L"}${x},${y}`;
              }).join(" ");
              return (
                <>
                  <line x1={marginL} y1={marginT + plotH / 2} x2={marginL + plotW} y2={marginT + plotH / 2} stroke="#334155" strokeWidth={1} strokeDasharray="4,4" />
                  <path d={d} fill="none" stroke="#f59e0b" strokeWidth={2} />
                  {skewData.map((p, i) => {
                    const x = marginL + (i / (skewData.length - 1)) * plotW;
                    const y = marginT + plotH / 2 - (p.skew / maxSkew) * (plotH / 2);
                    return (
                      <g key={p.exp}>
                        <circle cx={x} cy={y} r={4} fill="#f59e0b" />
                        <text x={x} y={H - 8} textAnchor="middle" fill="#64748b" fontSize={9} fontFamily="monospace">{p.exp}d</text>
                      </g>
                    );
                  })}
                  <text x={marginL - 8} y={marginT + 4} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">+{maxSkew.toFixed(0)}%</text>
                  <text x={marginL - 8} y={marginT + plotH} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">-{maxSkew.toFixed(0)}%</text>
                </>
              );
            })()}
            <line x1={marginL} y1={marginT} x2={marginL} y2={marginT + plotH} stroke="#334155" strokeWidth={1} />
            <line x1={marginL} y1={marginT + plotH} x2={marginL + plotW} y2={marginT + plotH} stroke="#334155" strokeWidth={1} />
          </svg>
        )}
      </div>
    </div>
  );
}
