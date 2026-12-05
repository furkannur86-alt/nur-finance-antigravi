"use client";

import React from "react";

interface PanelHeaderProps {
  title: string;
  badge?: string;
  subtitle?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

/**
 * Shared ~32px Institutional Panel Header (HEADER_COMPACTION_SPEC §4).
 * Dense 1px hairline border, tabular numerics, zero backdrop-blur or dev jargon.
 */
export default function PanelHeader({
  title,
  badge,
  subtitle,
  leftSlot,
  rightSlot,
}: PanelHeaderProps) {
  return (
    <div className="h-8 px-2.5 bg-[#080a0f] border-b border-zinc-800/90 flex items-center justify-between gap-2 shrink-0 select-none">
      <div className="flex items-center gap-2 min-w-0">
        {leftSlot}
        <span className="text-xs font-mono font-extrabold tracking-wider text-amber-400 shrink-0">
          {title}
        </span>
        {badge && (
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-red-600/20 text-red-200 font-mono font-bold border border-red-500/40 shrink-0">
            {badge}
          </span>
        )}
        {subtitle && (
          <span className="text-[10px] font-mono text-zinc-400 truncate hidden md:inline">
            {subtitle}
          </span>
        )}
      </div>

      {rightSlot && <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>}
    </div>
  );
}
