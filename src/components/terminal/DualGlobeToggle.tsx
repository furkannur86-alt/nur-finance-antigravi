"use client";

import React from "react";
import type { GlobeMode } from "@/lib/terminal/dualGlobeMode";

export interface DualGlobeToggleProps {
  currentMode: GlobeMode;
  onModeChange: (mode: GlobeMode) => void;
  className?: string;
  compact?: boolean;
}

export default function DualGlobeToggle({
  currentMode,
  onModeChange,
  className = "",
  compact = false,
}: DualGlobeToggleProps) {
  const isFinance = currentMode === "finance";

  return (
    <div
      className={`inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 backdrop-blur-sm p-0.5 ${className}`}
      role="radiogroup"
      aria-label="Globe mode toggle"
    >
      <button
        role="radio"
        aria-checked={isFinance}
        onClick={() => onModeChange("finance")}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
          isFinance
            ? "bg-[#0055ff] text-white shadow-md shadow-blue-500/30"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <svg
          width={compact ? 14 : 12}
          height={compact ? 14 : 12}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M2 12L5 6L8 9L11 4L14 8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {!compact && <span>Finance</span>}
      </button>

      <button
        role="radio"
        aria-checked={!isFinance}
        onClick={() => onModeChange("media-geopolitics")}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
          !isFinance
            ? "bg-[#00C853] text-white shadow-md shadow-green-500/30"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <svg
          width={compact ? 14 : 12}
          height={compact ? 14 : 12}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 2.5C8 2.5 5 5.5 5 8s3 5.5 3 5.5" stroke="currentColor" strokeWidth="1" />
          <path d="M8 2.5C8 2.5 11 5.5 11 8s-3 5.5-3 5.5" stroke="currentColor" strokeWidth="1" />
          <line x1="2.5" y1="8" x2="13.5" y2="8" stroke="currentColor" strokeWidth="1" />
        </svg>
        {!compact && <span>Media</span>}
      </button>
    </div>
  );
}
