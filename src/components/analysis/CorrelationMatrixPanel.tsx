"use client";

import React, { useState, useMemo } from "react";

export interface CorrelationMatrixPanelProps {
  className?: string;
}

type TimePeriod = "1M" | "3M" | "6M" | "1Y";

interface TickerInfo {
  symbol: string;
  sector: string;
}

const TICKERS: TickerInfo[] = [
  { symbol: "AAPL", sector: "Tech" }, { symbol: "MSFT", sector: "Tech" },
  { symbol: "GOOGL", sector: "Tech" }, { symbol: "AMZN", sector: "Consumer" },
  { symbol: "NVDA", sector: "Tech" }, { symbol: "META", sector: "Tech" },
  { symbol: "TSLA", sector: "Consumer" }, { symbol: "JPM", sector: "Finance" },
  { symbol: "V", sector: "Finance" }, { symbol: "JNJ", sector: "Health" },
  { symbol: "UNH", sector: "Health" }, { symbol: "XOM", sector: "Energy" },
  { symbol: "PG", sector: "Staples" }, { symbol: "HD", sector: "Consumer" },
  { symbol: "BAC", sector: "Finance" }, { symbol: "KO", sector: "Staples" },
  { symbol: "PFE", sector: "Health" }, { symbol: "DIS", sector: "Comm" },
  { symbol: "NFLX", sector: "Comm" }, { symbol: "AMD", sector: "Tech" },
];

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

function generateCorrelationMatrix(tickers: TickerInfo[], period: TimePeriod): number[][] {
  const n = tickers.length;
  const periodSeed = { "1M": 1, "3M": 2, "6M": 3, "1Y": 4 }[period];
  const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    matrix[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const sameSector = tickers[i].sector === tickers[j].sector;
      const base = sameSector ? 0.55 : 0.15;
      const noise = (seededRandom(i * 100 + j * 7 + periodSeed * 31) - 0.5) * 0.6;
      const val = Math.max(-1, Math.min(1, base + noise));
      const rounded = Math.round(val * 100) / 100;
      matrix[i][j] = rounded;
      matrix[j][i] = rounded;
    }
  }
  return matrix;
}

function correlationColor(v: number): string {
  if (v >= 0.8) return "#16a34a";
  if (v >= 0.5) return "#22c55e";
  if (v >= 0.2) return "#4ade80";
  if (v >= -0.2) return "#1e293b";
  if (v >= -0.5) return "#f87171";
  if (v >= -0.8) return "#ef4444";
  return "#dc2626";
}

function textColor(v: number): string {
  return Math.abs(v) < 0.2 ? "#64748b" : "#ffffff";
}

interface ClusterGroup {
  label: string;
  members: string[];
  avgCorr: number;
}

function findClusters(tickers: TickerInfo[], matrix: number[][]): ClusterGroup[] {
  const sectorMap: Record<string, number[]> = {};
  tickers.forEach((t, i) => {
    if (!sectorMap[t.sector]) sectorMap[t.sector] = [];
    sectorMap[t.sector].push(i);
  });

  return Object.entries(sectorMap).map(([sector, indices]) => {
    let sum = 0;
    let count = 0;
    for (let a = 0; a < indices.length; a++) {
      for (let b = a + 1; b < indices.length; b++) {
        sum += matrix[indices[a]][indices[b]];
        count++;
      }
    }
    return {
      label: sector,
      members: indices.map((i) => tickers[i].symbol),
      avgCorr: count > 0 ? Math.round((sum / count) * 100) / 100 : 0,
    };
  }).sort((a, b) => b.avgCorr - a.avgCorr);
}

export default function CorrelationMatrixPanel({ className = "" }: CorrelationMatrixPanelProps) {
  const [period, setPeriod] = useState<TimePeriod>("3M");
  const [tooltip, setTooltip] = useState<{ x: number; y: number; row: string; col: string; val: number } | null>(null);
  const [showClusters, setShowClusters] = useState(false);

  const matrix = useMemo(() => generateCorrelationMatrix(TICKERS, period), [period]);
  const clusters = useMemo(() => findClusters(TICKERS, matrix), [matrix]);

  const n = TICKERS.length;
  const cellSize = 32;
  const labelW = 52;
  const svgW = labelW + n * cellSize;
  const svgH = labelW + n * cellSize;

  const periods: TimePeriod[] = ["1M", "3M", "6M", "1Y"];

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm tracking-wider">CORRELATION MATRIX</span>
          <span className="text-slate-500 text-[10px]">{n}x{n}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowClusters((v) => !v)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
              showClusters
                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            CLUSTERS
          </button>
          <div className="flex items-center gap-0.5 bg-slate-900/60 rounded-lg p-0.5">
            {periods.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                  period === p
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/40"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 overflow-auto p-2 relative">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-full"
            style={{ minWidth: 500, minHeight: 500 }}
            onMouseLeave={() => setTooltip(null)}
          >
            {TICKERS.map((t, i) => (
              <React.Fragment key={`label-${t.symbol}`}>
                <text
                  x={labelW + i * cellSize + cellSize / 2}
                  y={labelW - 4}
                  textAnchor="end"
                  fontSize={9}
                  fontFamily="monospace"
                  fill="#64748b"
                  transform={`rotate(-45, ${labelW + i * cellSize + cellSize / 2}, ${labelW - 4})`}
                >
                  {t.symbol}
                </text>
                <text
                  x={labelW - 4}
                  y={labelW + i * cellSize + cellSize / 2 + 3}
                  textAnchor="end"
                  fontSize={9}
                  fontFamily="monospace"
                  fill="#64748b"
                >
                  {t.symbol}
                </text>
              </React.Fragment>
            ))}

            {matrix.map((row, i) =>
              row.map((val, j) => {
                const x = labelW + j * cellSize;
                const y = labelW + i * cellSize;
                return (
                  <g
                    key={`${i}-${j}`}
                    onMouseEnter={(e) => {
                      const svg = e.currentTarget.closest("svg");
                      if (!svg) return;
                      const rect = svg.getBoundingClientRect();
                      setTooltip({
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                        row: TICKERS[i].symbol,
                        col: TICKERS[j].symbol,
                        val,
                      });
                    }}
                  >
                    <rect
                      x={x + 0.5}
                      y={y + 0.5}
                      width={cellSize - 1}
                      height={cellSize - 1}
                      fill={correlationColor(val)}
                      rx={2}
                      className="transition-opacity hover:opacity-80"
                    />
                    {cellSize >= 28 && (
                      <text
                        x={x + cellSize / 2}
                        y={y + cellSize / 2 + 3}
                        textAnchor="middle"
                        fontSize={8}
                        fontFamily="monospace"
                        fill={textColor(val)}
                      >
                        {val === 1 ? "1.0" : val.toFixed(2)}
                      </text>
                    )}
                  </g>
                );
              })
            )}
          </svg>

          {tooltip && (
            <div
              className="absolute pointer-events-none z-50 px-3 py-2 rounded-lg bg-slate-950/95 border border-slate-700/80 shadow-xl backdrop-blur-xl text-xs font-mono"
              style={{ left: Math.min(tooltip.x + 12, 280), top: Math.max(tooltip.y - 50, 4) }}
            >
              <span className="text-white font-bold">{tooltip.row}</span>
              <span className="text-slate-500 mx-1">&times;</span>
              <span className="text-white font-bold">{tooltip.col}</span>
              <span className="text-slate-400 mx-2">:</span>
              <span className={tooltip.val >= 0 ? "text-green-400" : "text-red-400"}>
                {tooltip.val.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {showClusters && (
          <div className="w-52 border-l border-slate-800/60 bg-[#0d1017] p-3 overflow-y-auto shrink-0">
            <div className="text-[10px] text-slate-500 font-bold mb-2 tracking-wider">CLUSTER ANALYSIS</div>
            {clusters.map((c) => (
              <div key={c.label} className="mb-3 p-2 rounded-lg bg-slate-900/50 border border-slate-800/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-cyan-400 font-bold text-[11px]">{c.label}</span>
                  <span className={`text-[10px] font-bold ${c.avgCorr >= 0.5 ? "text-green-400" : c.avgCorr >= 0 ? "text-yellow-400" : "text-red-400"}`}>
                    r={c.avgCorr.toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {c.members.map((m) => (
                    <span key={m} className="px-1 py-0.5 rounded bg-slate-800 text-[9px] text-slate-300">{m}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-1 px-3 py-1.5 border-t border-slate-800/60 bg-[#0d1017] shrink-0">
        <span className="text-[10px] text-slate-500 mr-1">-1.0</span>
        {[
          { bg: "#dc2626", label: "-0.8" },
          { bg: "#ef4444", label: "-0.5" },
          { bg: "#f87171", label: "-0.2" },
          { bg: "#1e293b", label: "0" },
          { bg: "#4ade80", label: "+0.2" },
          { bg: "#22c55e", label: "+0.5" },
          { bg: "#16a34a", label: "+0.8" },
        ].map((c) => (
          <div key={c.label} className="flex items-center gap-0.5">
            <div className="w-4 h-2.5 rounded-sm" style={{ backgroundColor: c.bg }} />
            <span className="text-[9px] text-slate-500">{c.label}</span>
          </div>
        ))}
        <span className="text-[10px] text-slate-500 ml-1">+1.0</span>
      </div>
    </div>
  );
}
