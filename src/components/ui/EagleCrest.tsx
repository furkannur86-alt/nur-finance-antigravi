"use client";

import React from "react";

interface EagleCrestProps {
  size?: number;
  className?: string;
  animate?: boolean;
  /** Optional subtitle displayed below the crest (e.g. in Auth / Splash screens) */
  showWordmark?: boolean;
}

/**
 * NUR FINANCE — HERALDIC DOUBLE-HEADED EAGLE CREST (v3)
 * Strict Brand Palette: Crimson Red (#dc2626) · Obsidian Jet Black (#070709) · Pure White (#ffffff)
 * Uses high-resolution transparent master emblem (`/eagle-crest.png`) so the silhouette remains
 * razor-sharp and unmistakable from 22px TopBar badges up to 256px institutional splash screens.
 */
export default function EagleCrest({
  size = 32,
  className = "",
  showWordmark = false,
}: EagleCrestProps) {
  return (
    <span className={`inline-flex items-center gap-2 shrink-0 select-none ${className}`}>
      <img
        src="/eagle-crest.png"
        alt="NUR Finance Double-Headed Eagle Crest"
        width={size}
        height={size}
        draggable={false}
        className="object-contain shrink-0 block"
        style={{ width: size, height: size }}
      />
      {showWordmark && (
        <span className="font-mono font-black tracking-widest text-white text-sm leading-none">
          NUR <span className="text-red-500">FINANCE</span>
        </span>
      )}
    </span>
  );
}
