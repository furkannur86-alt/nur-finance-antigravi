"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface ChartReplayPanelProps {
  className?: string;
}

type PlaybackSpeed = 1 | 2 | 4 | 8;

interface OHLCVBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface TradeMarker {
  barIndex: number;
  type: "buy" | "sell";
  price: number;
}

// ─── Mock OHLCV Data ────────────────────────────────────────────────────────

function generateOHLCV(count: number, startPrice: number, startDate: Date): OHLCVBar[] {
  const bars: OHLCVBar[] = [];
  let price = startPrice;
  const d = new Date(startDate);

  for (let i = 0; i < count; i++) {
    const change = (Math.random() - 0.48) * price * 0.025;
    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * price * 0.01;
    const low = Math.min(open, close) - Math.random() * price * 0.01;
    const volume = Math.floor(10_000_000 + Math.random() * 40_000_000);

    bars.push({
      date: d.toISOString().slice(0, 10),
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
    });

    price = close;
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  }
  return bars;
}

const FULL_DATA = generateOHLCV(200, 450, new Date("2024-01-02"));

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatPrice(n: number): string {
  return n.toFixed(2);
}

function formatVolume(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(0) + "K";
  return String(n);
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function ChartReplayPanel({ className }: ChartReplayPanelProps) {
  const [visibleCount, setVisibleCount] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [trades, setTrades] = useState<TradeMarker[]>([]);
  const [hoverBar, setHoverBar] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const visibleBars = useMemo(() => FULL_DATA.slice(0, visibleCount), [visibleCount]);
  const currentBar = visibleBars[visibleBars.length - 1];

  // Playback control
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setVisibleCount((prev) => {
          if (prev >= FULL_DATA.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, speed]);

  const handlePlayPause = useCallback(() => setIsPlaying((p) => !p), []);

  const handleStep = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + 1, FULL_DATA.length));
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setVisibleCount(30);
    setTrades([]);
  }, []);

  const handleTrade = useCallback((type: "buy" | "sell") => {
    if (!currentBar) return;
    setTrades((prev) => [...prev, { barIndex: visibleCount - 1, type, price: currentBar.close }]);
  }, [visibleCount, currentBar]);

  // P&L Calculation
  const pnl = useMemo(() => {
    let realized = 0;
    let position = 0;
    let avgCost = 0;

    for (const trade of trades) {
      if (trade.type === "buy") {
        const totalCost = avgCost * position + trade.price;
        position += 1;
        avgCost = totalCost / position;
      } else if (trade.type === "sell" && position > 0) {
        realized += trade.price - avgCost;
        position -= 1;
      }
    }

    const unrealized = position > 0 && currentBar ? (currentBar.close - avgCost) * position : 0;
    return { realized: Math.round(realized * 100) / 100, unrealized: Math.round(unrealized * 100) / 100, position, avgCost: Math.round(avgCost * 100) / 100 };
  }, [trades, currentBar]);

  // Chart dimensions
  const chartW = 720;
  const chartH = 280;
  const volH = 60;
  const margin = { top: 10, right: 60, bottom: 4, left: 10 };
  const innerW = chartW - margin.left - margin.right;
  const innerH = chartH - margin.top - margin.bottom;

  const displayBars = visibleBars.slice(-80);
  const barWidth = Math.max(2, innerW / displayBars.length - 1);
  const priceMin = Math.min(...displayBars.map((b) => b.low)) * 0.998;
  const priceMax = Math.max(...displayBars.map((b) => b.high)) * 1.002;
  const priceRange = priceMax - priceMin;
  const volMax = Math.max(...displayBars.map((b) => b.volume));

  const yScale = (price: number) => margin.top + innerH - ((price - priceMin) / priceRange) * innerH;

  const startIdx = visibleCount - displayBars.length;

  const hoverData = hoverBar !== null ? displayBars[hoverBar] : null;

  return (
    <div className={className} style={{ height: "100%", display: "flex", flexDirection: "column", background: "#0a0c10", color: "#e2e8f0", fontSize: 12, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "10px 14px 6px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#f8fafc" }}>Chart Replay</span>
          <span style={{ fontSize: 11, color: "#38bdf8", fontWeight: 600 }}>NVDA</span>
          <span style={{ fontSize: 10, color: "#64748b" }}>MOCK DATA</span>
        </div>
        {currentBar && (
          <div style={{ display: "flex", gap: 12, fontSize: 10 }}>
            <span style={{ color: "#64748b" }}>O <span style={{ color: "#f8fafc" }}>{formatPrice(currentBar.open)}</span></span>
            <span style={{ color: "#64748b" }}>H <span style={{ color: "#22c55e" }}>{formatPrice(currentBar.high)}</span></span>
            <span style={{ color: "#64748b" }}>L <span style={{ color: "#ef4444" }}>{formatPrice(currentBar.low)}</span></span>
            <span style={{ color: "#64748b" }}>C <span style={{ color: currentBar.close >= currentBar.open ? "#22c55e" : "#ef4444" }}>{formatPrice(currentBar.close)}</span></span>
            <span style={{ color: "#64748b" }}>Vol <span style={{ color: "#94a3b8" }}>{formatVolume(currentBar.volume)}</span></span>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      <div style={{ padding: "6px 14px", display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #1e293b", flexShrink: 0 }}>
        <button onClick={handleReset} style={{ padding: "3px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, border: "none", cursor: "pointer", background: "#1e293b", color: "#94a3b8" }}>
          Reset
        </button>
        <button onClick={handlePlayPause} style={{ padding: "3px 12px", borderRadius: 4, fontSize: 10, fontWeight: 700, border: "none", cursor: "pointer", background: isPlaying ? "#dc2626" : "#16a34a", color: "#fff" }}>
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button onClick={handleStep} disabled={isPlaying} style={{ padding: "3px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, border: "none", cursor: isPlaying ? "not-allowed" : "pointer", background: "#1e293b", color: isPlaying ? "#475569" : "#94a3b8" }}>
          Step
        </button>
        <div style={{ display: "flex", gap: 2 }}>
          {([1, 2, 4, 8] as PlaybackSpeed[]).map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              style={{
                padding: "2px 6px", borderRadius: 3, fontSize: 9, fontWeight: 600, border: "none", cursor: "pointer",
                background: speed === s ? "#1e40af" : "#0f172a",
                color: speed === s ? "#fff" : "#64748b",
              }}
            >
              {s}x
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 16, background: "#334155", margin: "0 4px" }} />

        <button onClick={() => handleTrade("buy")} style={{ padding: "3px 10px", borderRadius: 4, fontSize: 10, fontWeight: 700, border: "none", cursor: "pointer", background: "#16a34a20", color: "#22c55e", borderWidth: 1, borderStyle: "solid", borderColor: "#22c55e40" }}>
          BUY
        </button>
        <button onClick={() => handleTrade("sell")} disabled={pnl.position === 0} style={{ padding: "3px 10px", borderRadius: 4, fontSize: 10, fontWeight: 700, border: "none", cursor: pnl.position === 0 ? "not-allowed" : "pointer", background: "#dc262620", color: pnl.position === 0 ? "#475569" : "#ef4444", borderWidth: 1, borderStyle: "solid", borderColor: pnl.position === 0 ? "#47556940" : "#ef444440" }}>
          SELL
        </button>

        <div style={{ marginLeft: "auto", display: "flex", gap: 12, fontSize: 10 }}>
          <span style={{ color: "#64748b" }}>Pos: <span style={{ color: "#f8fafc" }}>{pnl.position}</span></span>
          <span style={{ color: "#64748b" }}>Avg: <span style={{ color: "#f8fafc" }}>{pnl.avgCost > 0 ? formatPrice(pnl.avgCost) : "—"}</span></span>
          <span style={{ color: "#64748b" }}>Realized: <span style={{ color: pnl.realized >= 0 ? "#22c55e" : "#ef4444" }}>{pnl.realized >= 0 ? "+" : ""}{formatPrice(pnl.realized)}</span></span>
          <span style={{ color: "#64748b" }}>Unrealized: <span style={{ color: pnl.unrealized >= 0 ? "#22c55e" : "#ef4444" }}>{pnl.unrealized >= 0 ? "+" : ""}{formatPrice(pnl.unrealized)}</span></span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ padding: "2px 14px", flexShrink: 0 }}>
        <div style={{ height: 3, background: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
          <div style={{ width: `${(visibleCount / FULL_DATA.length) * 100}%`, height: "100%", background: "#3b82f6", borderRadius: 2, transition: "width 0.1s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 8, color: "#475569", marginTop: 1 }}>
          <span>{currentBar?.date}</span>
          <span>Bar {visibleCount} / {FULL_DATA.length}</span>
        </div>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, padding: "4px 14px 8px", overflow: "hidden", display: "flex", flexDirection: "column", minHeight: 0 }}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${chartW} ${chartH + volH}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ flex: 1 }}
          onMouseLeave={() => setHoverBar(null)}
        >
          {/* Grid */}
          {Array.from({ length: 5 }, (_, i) => {
            const price = priceMin + (priceRange * (i + 1)) / 6;
            const y = yScale(price);
            return (
              <g key={i}>
                <line x1={margin.left} y1={y} x2={chartW - margin.right} y2={y} stroke="#1e293b" strokeWidth={0.5} strokeDasharray="4,4" />
                <text x={chartW - margin.right + 4} y={y + 3} fontSize="8" fill="#475569">{formatPrice(price)}</text>
              </g>
            );
          })}

          {/* Candlesticks */}
          {displayBars.map((bar, i) => {
            const x = margin.left + i * (innerW / displayBars.length) + barWidth / 2;
            const bullish = bar.close >= bar.open;
            const color = bullish ? "#22c55e" : "#ef4444";
            const bodyTop = yScale(Math.max(bar.open, bar.close));
            const bodyBot = yScale(Math.min(bar.open, bar.close));
            const bodyH = Math.max(1, bodyBot - bodyTop);

            return (
              <g key={i}>
                {/* Wick */}
                <line x1={x} y1={yScale(bar.high)} x2={x} y2={yScale(bar.low)} stroke={color} strokeWidth={1} />
                {/* Body */}
                <rect x={x - barWidth / 2} y={bodyTop} width={barWidth} height={bodyH} fill={bullish ? color : color} rx={1} opacity={0.9} />
                {/* Hover area */}
                <rect
                  x={x - barWidth / 2 - 1}
                  y={margin.top}
                  width={barWidth + 2}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHoverBar(i)}
                />
              </g>
            );
          })}

          {/* Trade markers */}
          {trades.map((trade, i) => {
            const displayIdx = trade.barIndex - startIdx;
            if (displayIdx < 0 || displayIdx >= displayBars.length) return null;
            const x = margin.left + displayIdx * (innerW / displayBars.length) + barWidth / 2;
            const y = yScale(trade.price);
            return (
              <g key={`trade-${i}`}>
                <polygon
                  points={trade.type === "buy"
                    ? `${x},${y + 4} ${x - 5},${y + 12} ${x + 5},${y + 12}`
                    : `${x},${y - 4} ${x - 5},${y - 12} ${x + 5},${y - 12}`
                  }
                  fill={trade.type === "buy" ? "#22c55e" : "#ef4444"}
                  opacity={0.9}
                />
                <text x={x} y={trade.type === "buy" ? y + 22 : y - 16} textAnchor="middle" fontSize="7" fill={trade.type === "buy" ? "#22c55e" : "#ef4444"}>
                  {trade.type === "buy" ? "B" : "S"} {formatPrice(trade.price)}
                </text>
              </g>
            );
          })}

          {/* Volume bars */}
          {displayBars.map((bar, i) => {
            const x = margin.left + i * (innerW / displayBars.length);
            const h = (bar.volume / volMax) * (volH - 10);
            const bullish = bar.close >= bar.open;
            return (
              <rect
                key={`vol-${i}`}
                x={x}
                y={chartH + volH - h - 2}
                width={Math.max(1, barWidth - 1)}
                height={h}
                fill={bullish ? "#22c55e" : "#ef4444"}
                opacity={0.25}
                rx={1}
              />
            );
          })}

          {/* Crosshair */}
          {hoverData && hoverBar !== null && (
            <g>
              <line
                x1={margin.left + hoverBar * (innerW / displayBars.length) + barWidth / 2}
                y1={margin.top}
                x2={margin.left + hoverBar * (innerW / displayBars.length) + barWidth / 2}
                y2={chartH + volH}
                stroke="#475569"
                strokeWidth={0.5}
                strokeDasharray="2,2"
              />
              <line
                x1={margin.left}
                y1={yScale(hoverData.close)}
                x2={chartW - margin.right}
                y2={yScale(hoverData.close)}
                stroke="#475569"
                strokeWidth={0.5}
                strokeDasharray="2,2"
              />
              <rect x={chartW - margin.right + 1} y={yScale(hoverData.close) - 7} width={55} height={14} rx={2} fill="#334155" />
              <text x={chartW - margin.right + 4} y={yScale(hoverData.close) + 3} fontSize="8" fill="#f8fafc">{formatPrice(hoverData.close)}</text>
            </g>
          )}
        </svg>
      </div>

      {/* Footer */}
      <div style={{ padding: "4px 14px", borderTop: "1px solid #1e293b", display: "flex", justifyContent: "space-between", fontSize: 9, color: "#475569", flexShrink: 0 }}>
        <span>Trades: {trades.length} | Total P&L: <span style={{ color: (pnl.realized + pnl.unrealized) >= 0 ? "#22c55e" : "#ef4444" }}>{(pnl.realized + pnl.unrealized) >= 0 ? "+" : ""}{formatPrice(pnl.realized + pnl.unrealized)}</span></span>
        <span>Speed: {speed}x | {isPlaying ? "PLAYING" : "PAUSED"}</span>
      </div>
    </div>
  );
}
