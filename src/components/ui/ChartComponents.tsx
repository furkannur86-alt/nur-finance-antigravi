"use client";

import React, { useId } from "react";

export interface MiniSparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: boolean;
  strokeWidth?: number;
  className?: string;
}

export function MiniSparkline({
  data,
  width = 100,
  height = 28,
  color = "#10b981",
  fill = true,
  strokeWidth = 1.5,
  className = "",
}: MiniSparklineProps) {
  const gradientId = useId();

  if (!data || data.length < 2) {
    return <div style={{ width, height }} className="bg-slate-900/40 rounded" />;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * (width - 4) + 2;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const lastPoint = points.split(" ").slice(-1)[0];
  const [lastX, lastY] = lastPoint ? lastPoint.split(",") : ["0", "0"];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`overflow-visible select-none shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0.0} />
        </linearGradient>
      </defs>

      {fill && (
        <polygon
          fill={`url(#${gradientId})`}
          points={`2,${height} ${points} ${width - 2},${height}`}
        />
      )}

      <polyline
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />

      {/* Pulsing leading indicator dot */}
      <circle cx={lastX} cy={lastY} r="2.5" fill={color} />
      <circle cx={lastX} cy={lastY} r="5" fill={color} opacity="0.3" className="animate-ping" />
    </svg>
  );
}

export interface MiniBarChartProps {
  data: number[];
  width?: number;
  height?: number;
  positiveColor?: string;
  negativeColor?: string;
  className?: string;
}

export function MiniBarChart({
  data,
  width = 120,
  height = 32,
  positiveColor = "#10b981",
  negativeColor = "#f43f5e",
  className = "",
}: MiniBarChartProps) {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map(Math.abs)) || 1;
  const barWidth = Math.max(2, (width / data.length) - 1.5);

  return (
    <svg width={width} height={height} className={`shrink-0 ${className}`}>
      {data.map((val, idx) => {
        const x = idx * (barWidth + 1.5);
        const barHeight = (Math.abs(val) / maxVal) * (height - 4);
        const y = val >= 0 ? height / 2 - barHeight / 2 : height / 2;
        const fill = val >= 0 ? positiveColor : negativeColor;
        return (
          <rect
            key={idx}
            x={x}
            y={y}
            width={barWidth}
            height={Math.max(2, barHeight)}
            rx="0.5"
            fill={fill}
            opacity="0.85"
          />
        );
      })}
    </svg>
  );
}
