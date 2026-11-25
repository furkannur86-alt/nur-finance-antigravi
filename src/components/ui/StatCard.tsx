"use client";

import React, { ReactNode } from "react";

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string | number;
  changeType?: "positive" | "negative" | "neutral";
  changePeriod?: string;
  icon?: ReactNode;
  sparkline?: number[];
  subtext?: string;
  className?: string;
}

export default function StatCard({
  title,
  value,
  change,
  changeType,
  changePeriod = "24h",
  icon,
  sparkline,
  subtext,
  className = "",
}: StatCardProps) {
  // Infer changeType if not explicitly passed
  let resolvedType = changeType;
  if (!resolvedType && typeof change === "number") {
    resolvedType = change > 0 ? "positive" : change < 0 ? "negative" : "neutral";
  } else if (!resolvedType && typeof change === "string") {
    resolvedType = change.startsWith("+")
      ? "positive"
      : change.startsWith("-")
      ? "negative"
      : "neutral";
  }

  const changeColor =
    resolvedType === "positive"
      ? "text-emerald-400 bg-emerald-950/60 border-emerald-800/60"
      : resolvedType === "negative"
      ? "text-rose-400 bg-rose-950/60 border-rose-800/60"
      : "text-slate-400 bg-slate-900 border-slate-800";

  return (
    <div
      className={`bg-slate-950/80 border border-slate-800/80 hover:border-slate-700/80 rounded-lg p-3 flex flex-col justify-between font-mono transition-all ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold truncate">
          {title}
        </div>
        {icon && <div className="text-sm shrink-0">{icon}</div>}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <div className="text-lg md:text-xl font-extrabold text-white tracking-tight tabular-nums truncate">
          {value}
        </div>

        {change !== undefined && (
          <div
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 shrink-0 ${changeColor}`}
          >
            <span>{resolvedType === "positive" ? "▲" : resolvedType === "negative" ? "▼" : "•"}</span>
            <span>{change}</span>
            {changePeriod && <span className="opacity-60 text-[8px]">{changePeriod}</span>}
          </div>
        )}
      </div>

      {(subtext || sparkline) && (
        <div className="mt-2 pt-2 border-t border-slate-900 flex items-center justify-between text-[9px] text-slate-400">
          {subtext && <span className="truncate">{subtext}</span>}
          {sparkline && sparkline.length > 1 && (
            <svg width="48" height="14" className="shrink-0 overflow-visible">
              {(() => {
                const min = Math.min(...sparkline);
                const max = Math.max(...sparkline);
                const range = max - min || 1;
                const points = sparkline
                  .map((val, idx) => {
                    const x = (idx / (sparkline.length - 1)) * 48;
                    const y = 14 - ((val - min) / range) * 12 - 1;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(" ");
                const strokeColor =
                  resolvedType === "positive"
                    ? "#10b981"
                    : resolvedType === "negative"
                    ? "#f43f5e"
                    : "#38bdf8";
                return (
                  <polyline
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                );
              })()}
            </svg>
          )}
        </div>
      )}
    </div>
  );
}
