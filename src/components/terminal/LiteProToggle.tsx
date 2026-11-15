"use client";

import React from "react";
import type { LiteProMode } from "@/lib/terminal/liteProMode";

interface Props {
  mode: LiteProMode;
  onModeChange: (mode: LiteProMode) => void;
  compact?: boolean;
}

export default function LiteProToggle({ mode, onModeChange, compact }: Props) {
  return (
    <div
      className={`inline-flex items-center rounded-full border border-zinc-700 bg-zinc-900 ${compact ? "p-0.5" : "p-1"}`}
    >
      <button
        onClick={() => onModeChange("lite")}
        className={`rounded-full font-bold tracking-wider transition-all ${
          compact ? "px-2.5 py-0.5 text-[10px]" : "px-4 py-1 text-xs"
        } ${
          mode === "lite"
            ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
            : "text-zinc-500 hover:text-zinc-300"
        }`}
      >
        LITE
      </button>
      <button
        onClick={() => onModeChange("pro")}
        className={`rounded-full font-bold tracking-wider transition-all ${
          compact ? "px-2.5 py-0.5 text-[10px]" : "px-4 py-1 text-xs"
        } ${
          mode === "pro"
            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
            : "text-zinc-500 hover:text-zinc-300"
        }`}
      >
        PRO
      </button>
    </div>
  );
}
