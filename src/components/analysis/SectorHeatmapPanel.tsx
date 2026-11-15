"use client";

import React, { useState, useMemo, useCallback, useRef } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SectorHeatmapPanelProps {
  className?: string;
}

type TimePeriod = "1D" | "1W" | "1M" | "3M" | "YTD" | "1Y";
type SizeBy = "marketCap" | "volume";

interface SectorData {
  name: string;
  weight: number;
  volume: number;
  change1D: number;
  change1W: number;
  change1M: number;
  change3M: number;
  changeYTD: number;
  change1Y: number;
  subSectors?: SectorData[];
}

interface TreemapRect {
  x: number;
  y: number;
  width: number;
  height: number;
  item: SectorData;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const SECTORS: SectorData[] = [
  {
    name: "Technology", weight: 29.5, volume: 42.1,
    change1D: 1.2, change1W: 2.8, change1M: 4.5, change3M: 8.2, changeYTD: 22.4, change1Y: 31.6,
    subSectors: [
      { name: "Semiconductors", weight: 12.1, volume: 18.3, change1D: 1.8, change1W: 3.5, change1M: 6.2, change3M: 11.0, changeYTD: 28.5, change1Y: 42.1 },
      { name: "Software", weight: 10.8, volume: 14.2, change1D: 0.9, change1W: 2.1, change1M: 3.8, change3M: 7.1, changeYTD: 20.2, change1Y: 27.4 },
      { name: "Hardware", weight: 4.2, volume: 6.1, change1D: 0.5, change1W: 1.9, change1M: 2.4, change3M: 4.8, changeYTD: 14.1, change1Y: 18.3 },
      { name: "IT Services", weight: 2.4, volume: 3.5, change1D: 1.1, change1W: 2.4, change1M: 3.1, change3M: 5.5, changeYTD: 16.8, change1Y: 22.0 },
    ],
  },
  {
    name: "Financials", weight: 13.2, volume: 15.8,
    change1D: 0.5, change1W: 1.2, change1M: 2.1, change3M: 5.4, changeYTD: 12.8, change1Y: 18.2,
    subSectors: [
      { name: "Banks", weight: 5.8, volume: 7.2, change1D: 0.6, change1W: 1.4, change1M: 2.5, change3M: 6.1, changeYTD: 14.2, change1Y: 20.1 },
      { name: "Insurance", weight: 3.9, volume: 4.5, change1D: 0.3, change1W: 0.8, change1M: 1.6, change3M: 4.2, changeYTD: 10.5, change1Y: 15.8 },
      { name: "Capital Markets", weight: 3.5, volume: 4.1, change1D: 0.7, change1W: 1.5, change1M: 2.3, change3M: 5.9, changeYTD: 13.7, change1Y: 18.9 },
    ],
  },
  {
    name: "Health Care", weight: 12.2, volume: 11.4,
    change1D: -0.3, change1W: 0.5, change1M: 1.2, change3M: 2.8, changeYTD: 5.4, change1Y: 8.1,
    subSectors: [
      { name: "Pharma", weight: 5.4, volume: 5.1, change1D: -0.5, change1W: 0.2, change1M: 0.8, change3M: 2.1, changeYTD: 3.8, change1Y: 6.2 },
      { name: "Biotech", weight: 3.8, volume: 3.5, change1D: 0.1, change1W: 1.0, change1M: 1.9, change3M: 3.8, changeYTD: 7.5, change1Y: 10.4 },
      { name: "Med Devices", weight: 3.0, volume: 2.8, change1D: -0.4, change1W: 0.3, change1M: 1.0, change3M: 2.5, changeYTD: 5.0, change1Y: 7.8 },
    ],
  },
  {
    name: "Consumer Disc.", weight: 10.5, volume: 12.3,
    change1D: 0.8, change1W: 1.5, change1M: 3.1, change3M: 6.2, changeYTD: 15.1, change1Y: 21.3,
  },
  {
    name: "Comm. Services", weight: 8.9, volume: 9.7,
    change1D: 0.6, change1W: 2.1, change1M: 3.8, change3M: 7.5, changeYTD: 18.2, change1Y: 25.7,
  },
  {
    name: "Industrials", weight: 8.6, volume: 8.2,
    change1D: 0.2, change1W: 0.9, change1M: 1.8, change3M: 4.1, changeYTD: 9.5, change1Y: 13.8,
  },
  {
    name: "Consumer Staples", weight: 6.0, volume: 4.8,
    change1D: -0.1, change1W: 0.3, change1M: 0.6, change3M: 1.5, changeYTD: 3.2, change1Y: 5.4,
  },
  {
    name: "Energy", weight: 3.7, volume: 5.9,
    change1D: -1.4, change1W: -2.1, change1M: -3.5, change3M: -5.8, changeYTD: -8.2, change1Y: -4.1,
  },
  {
    name: "Real Estate", weight: 2.4, volume: 2.1,
    change1D: 0.3, change1W: 0.7, change1M: 1.0, change3M: 2.2, changeYTD: 4.8, change1Y: 7.2,
  },
  {
    name: "Utilities", weight: 2.5, volume: 1.9,
    change1D: -0.2, change1W: 0.1, change1M: 0.4, change3M: 1.0, changeYTD: 2.5, change1Y: 4.8,
  },
  {
    name: "Materials", weight: 2.5, volume: 3.1,
    change1D: -0.6, change1W: -0.8, change1M: 0.2, change3M: 1.8, changeYTD: 4.1, change1Y: 6.5,
  },
];

// ─── Squarify Algorithm ─────────────────────────────────────────────────────

function squarify(
  items: SectorData[],
  x: number,
  y: number,
  width: number,
  height: number,
  getValue: (item: SectorData) => number,
): TreemapRect[] {
  const sorted = [...items].sort((a, b) => getValue(b) - getValue(a));
  const totalValue = sorted.reduce((s, it) => s + getValue(it), 0);
  if (totalValue <= 0 || width <= 0 || height <= 0) return [];

  const rects: TreemapRect[] = [];
  layoutStrip(sorted, x, y, width, height, totalValue, getValue, rects);
  return rects;
}

function layoutStrip(
  items: SectorData[],
  x: number,
  y: number,
  w: number,
  h: number,
  totalValue: number,
  getValue: (item: SectorData) => number,
  out: TreemapRect[],
) {
  if (items.length === 0 || totalValue <= 0) return;
  if (items.length === 1) {
    out.push({ x, y, width: w, height: h, item: items[0] });
    return;
  }

  const isWide = w >= h;
  let row: SectorData[] = [];
  let rowSum = 0;
  let bestRatio = Infinity;

  for (let i = 0; i < items.length; i++) {
    const val = getValue(items[i]);
    const testSum = rowSum + val;
    const side = isWide
      ? (testSum / totalValue) * w
      : (testSum / totalValue) * h;

    let worst = 0;
    for (const r of row) {
      const rVal = getValue(r);
      const otherSide = side > 0 ? (rVal / testSum) * (isWide ? h : w) : 0;
      const ratio = side > otherSide
        ? side / Math.max(otherSide, 0.001)
        : otherSide / Math.max(side, 0.001);
      worst = Math.max(worst, ratio);
    }
    {
      const otherSide = side > 0 ? (val / testSum) * (isWide ? h : w) : 0;
      const ratio = side > otherSide
        ? side / Math.max(otherSide, 0.001)
        : otherSide / Math.max(side, 0.001);
      worst = Math.max(worst, ratio);
    }

    if (worst <= bestRatio || row.length === 0) {
      row.push(items[i]);
      rowSum = testSum;
      bestRatio = worst;
    } else {
      break;
    }
  }

  const stripFraction = rowSum / totalValue;
  const stripSize = isWide ? stripFraction * w : stripFraction * h;
  let offset = 0;

  for (const item of row) {
    const itemFraction = getValue(item) / rowSum;
    const itemSize = itemFraction * (isWide ? h : w);

    if (isWide) {
      out.push({ x, y: y + offset, width: stripSize, height: itemSize, item });
    } else {
      out.push({ x: x + offset, y, width: itemSize, height: stripSize, item });
    }
    offset += itemSize;
  }

  const remaining = items.slice(row.length);
  const remainingValue = totalValue - rowSum;

  if (isWide) {
    layoutStrip(remaining, x + stripSize, y, w - stripSize, h, remainingValue, getValue, out);
  } else {
    layoutStrip(remaining, x, y + stripSize, w, h - stripSize, remainingValue, getValue, out);
  }
}

// ─── Color Helpers ──────────────────────────────────────────────────────────

function performanceColor(change: number): string {
  if (change >= 3) return "#16a34a";
  if (change >= 1.5) return "#22c55e";
  if (change >= 0.5) return "#4ade80";
  if (change >= 0) return "#374151";
  if (change >= -0.5) return "#6b7280";
  if (change >= -1.5) return "#f87171";
  if (change >= -3) return "#ef4444";
  return "#dc2626";
}

function textColorForBg(change: number): string {
  const abs = Math.abs(change);
  return abs < 0.5 ? "#9ca3af" : "#ffffff";
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function SectorHeatmapPanel({ className = "" }: SectorHeatmapPanelProps) {
  const [period, setPeriod] = useState<TimePeriod>("1D");
  const [sizeBy, setSizeBy] = useState<SizeBy>("marketCap");
  const [drillSector, setDrillSector] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; item: SectorData } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const getChange = useCallback(
    (item: SectorData): number => {
      switch (period) {
        case "1D": return item.change1D;
        case "1W": return item.change1W;
        case "1M": return item.change1M;
        case "3M": return item.change3M;
        case "YTD": return item.changeYTD;
        case "1Y": return item.change1Y;
      }
    },
    [period],
  );

  const getValue = useCallback(
    (item: SectorData): number => {
      return sizeBy === "marketCap" ? item.weight : item.volume;
    },
    [sizeBy],
  );

  const displayItems = useMemo(() => {
    if (drillSector) {
      const parent = SECTORS.find((s) => s.name === drillSector);
      if (parent?.subSectors && parent.subSectors.length > 0) {
        return parent.subSectors;
      }
    }
    return SECTORS;
  }, [drillSector]);

  const W = 800;
  const H = 500;

  const rects = useMemo(
    () => squarify(displayItems, 0, 0, W, H, getValue),
    [displayItems, getValue],
  );

  const handleClick = useCallback(
    (item: SectorData) => {
      if (!drillSector && item.subSectors && item.subSectors.length > 0) {
        setDrillSector(item.name);
      }
    },
    [drillSector],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent, item: SectorData) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      setTooltip({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        item,
      });
    },
    [],
  );

  const handleMouseLeave = useCallback(() => setTooltip(null), []);

  const periods: TimePeriod[] = ["1D", "1W", "1M", "3M", "YTD", "1Y"];

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm tracking-wider">SECTOR HEATMAP</span>
          {drillSector && (
            <>
              <span className="text-slate-600">/</span>
              <span className="text-cyan-400 font-bold">{drillSector}</span>
              <button
                onClick={() => setDrillSector(null)}
                className="ml-1 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] transition"
              >
                BACK
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Size By Toggle */}
          <div className="flex items-center gap-1">
            <span className="text-slate-500 text-[10px]">SIZE:</span>
            <button
              onClick={() => setSizeBy("marketCap")}
              className={`px-1.5 py-0.5 rounded text-[10px] transition ${
                sizeBy === "marketCap"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              MCAP
            </button>
            <button
              onClick={() => setSizeBy("volume")}
              className={`px-1.5 py-0.5 rounded text-[10px] transition ${
                sizeBy === "volume"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              VOL
            </button>
          </div>

          {/* Period Selector */}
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

      {/* Treemap SVG */}
      <div className="flex-1 min-h-0 p-2 relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-full"
          style={{ minWidth: 300, minHeight: 200 }}
          onMouseLeave={handleMouseLeave}
        >
          {rects.map((r, i) => {
            const change = getChange(r.item);
            const bg = performanceColor(change);
            const fg = textColorForBg(change);
            const hasSubs = !drillSector && r.item.subSectors && r.item.subSectors.length > 0;
            const showLabel = r.width > 50 && r.height > 30;
            const showChange = r.width > 40 && r.height > 20;

            return (
              <g
                key={`${r.item.name}-${i}`}
                onClick={() => handleClick(r.item)}
                onMouseMove={(e) => handleMouseMove(e, r.item)}
                style={{ cursor: hasSubs ? "pointer" : "default" }}
              >
                <rect
                  x={r.x + 1}
                  y={r.y + 1}
                  width={Math.max(r.width - 2, 0)}
                  height={Math.max(r.height - 2, 0)}
                  fill={bg}
                  rx={3}
                  className="transition-opacity hover:opacity-80"
                />
                {showLabel && (
                  <text
                    x={r.x + r.width / 2}
                    y={r.y + r.height / 2 - (showChange ? 6 : 0)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={fg}
                    fontSize={r.width > 120 ? 13 : r.width > 70 ? 11 : 9}
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {r.item.name}
                  </text>
                )}
                {showChange && showLabel && (
                  <text
                    x={r.x + r.width / 2}
                    y={r.y + r.height / 2 + 12}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={fg}
                    fontSize={r.width > 100 ? 12 : 10}
                    fontFamily="monospace"
                    opacity={0.9}
                  >
                    {change >= 0 ? "+" : ""}{change.toFixed(1)}%
                  </text>
                )}
                {hasSubs && showLabel && (
                  <text
                    x={r.x + r.width - 8}
                    y={r.y + 14}
                    textAnchor="end"
                    fill={fg}
                    fontSize={9}
                    fontFamily="monospace"
                    opacity={0.5}
                  >
                    ▶
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="absolute pointer-events-none z-50 px-3 py-2 rounded-lg bg-slate-950/95 border border-slate-700/80 shadow-xl backdrop-blur-xl text-xs font-mono"
            style={{
              left: Math.min(tooltip.x + 12, 280),
              top: Math.max(tooltip.y - 60, 4),
            }}
          >
            <div className="font-bold text-white text-sm mb-1">{tooltip.item.name}</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px]">
              <span className="text-slate-400">Change ({period}):</span>
              <span className={getChange(tooltip.item) >= 0 ? "text-green-400" : "text-red-400"}>
                {getChange(tooltip.item) >= 0 ? "+" : ""}{getChange(tooltip.item).toFixed(2)}%
              </span>
              <span className="text-slate-400">Weight:</span>
              <span className="text-slate-200">{tooltip.item.weight.toFixed(1)}%</span>
              <span className="text-slate-400">Volume:</span>
              <span className="text-slate-200">{tooltip.item.volume.toFixed(1)}B</span>
            </div>
            {!drillSector && tooltip.item.subSectors && (
              <div className="mt-1 pt-1 border-t border-slate-700/50 text-[10px] text-cyan-400">
                Click to drill into sub-sectors
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-1 px-3 py-1.5 border-t border-slate-800/60 bg-[#0d1017] shrink-0">
        <span className="text-[10px] text-slate-500 mr-1">▼-3%+</span>
        {[
          { bg: "#dc2626", label: "-3%" },
          { bg: "#ef4444", label: "-1.5%" },
          { bg: "#f87171", label: "-0.5%" },
          { bg: "#374151", label: "0%" },
          { bg: "#4ade80", label: "+0.5%" },
          { bg: "#22c55e", label: "+1.5%" },
          { bg: "#16a34a", label: "+3%" },
        ].map((c) => (
          <div key={c.label} className="flex items-center gap-0.5">
            <div className="w-4 h-2.5 rounded-sm" style={{ backgroundColor: c.bg }} />
            <span className="text-[9px] text-slate-500">{c.label}</span>
          </div>
        ))}
        <span className="text-[10px] text-slate-500 ml-1">▲+3%+</span>
      </div>
    </div>
  );
}
