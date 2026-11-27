"use client";

import React from "react";

interface EagleCrestProps {
  size?: number;
  animate?: boolean;
  className?: string;
  showMottoBadge?: boolean;
}

/**
 * SHARP SELJUK DOUBLE-HEADED EAGLE (Çift Başlı Selçuklu Kartalı)
 * High-contrast, vector-crisp institutional crest for NUR Finance.
 * Perfectly legible at 16px, 24px, 48px, or zoomed in.
 */
export default function EagleCrest({
  size = 36,
  className = "",
  showMottoBadge = false,
}: EagleCrestProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 select-none ${className}`}
      title="NUR Finance — Commanding Eastern & Western Markets"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_10px_rgba(212,175,55,0.35)]"
      >
        {/* Outer Hexagonal Sovereign Seal */}
        <polygon
          points="50,4 90,26 90,74 50,96 10,74 10,26"
          stroke="#d4af37"
          strokeWidth="2.5"
          strokeLinejoin="round"
          fill="rgba(6, 10, 18, 0.85)"
        />

        {/* Inner Dotted Quant Calibration Ring */}
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke="rgba(212, 175, 55, 0.4)"
          strokeWidth="1.2"
          strokeDasharray="2 3"
        />

        {/* Double Crowns (West & East Sovereignty) */}
        {/* Left Crown */}
        <path
          d="M 33 22 L 31 16 L 36 19 L 40 14 L 43 19 L 45 22 Z"
          fill="#d4af37"
          stroke="#fff"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Right Crown */}
        <path
          d="M 55 22 L 57 19 L 60 14 L 64 19 L 69 16 L 67 22 Z"
          fill="#d4af37"
          stroke="#fff"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Left Head & Sharp Beak (Looking West) */}
        <path
          d="M 43 23 C 39 23 35 25 32 28 L 22 29 L 31 33 C 33 38 37 40 42 41"
          fill="#d4af37"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Left Eye (High-contrast emerald/white) */}
        <circle cx="34" cy="27" r="2" fill="#00c896" stroke="#fff" strokeWidth="0.8" />

        {/* Right Head & Sharp Beak (Looking East) */}
        <path
          d="M 57 23 C 61 23 65 25 68 28 L 78 29 L 69 33 C 67 38 63 40 58 41"
          fill="#d4af37"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Right Eye */}
        <circle cx="66" cy="27" r="2" fill="#00c896" stroke="#fff" strokeWidth="0.8" />

        {/* Powerful Wings - Layered Sharp Geometric Feathers */}
        {/* Left Wing Outer Feathers */}
        <path
          d="M 37 38 L 18 30 L 22 40 L 14 44 L 20 52 L 15 58 L 24 64 L 36 62"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 35 44 L 22 41 L 26 49 L 20 54 L 30 58"
          fill="none"
          stroke="#f5e08c"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Right Wing Outer Feathers */}
        <path
          d="M 63 38 L 82 30 L 78 40 L 86 44 L 80 52 L 85 58 L 76 64 L 64 62"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 65 44 L 78 41 L 74 49 L 80 54 L 70 58"
          fill="none"
          stroke="#f5e08c"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Central Chest Armor / Quant Core Shield */}
        <polygon
          points="50,38 62,48 58,66 50,73 42,66 38,48"
          fill="#060c18"
          stroke="#d4af37"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* "NF" Monogram Inscription inside Central Shield */}
        <text
          x="50"
          y="58"
          fill="#fff"
          fontSize="11"
          fontWeight="900"
          fontFamily="monospace"
          textAnchor="middle"
          letterSpacing="1"
        >
          NF
        </text>

        {/* Powerful Talons (Grip on Global Liquidity) */}
        <path
          d="M 40 68 L 36 78 M 43 69 L 42 80 M 46 68 L 47 78"
          stroke="#d4af37"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 60 68 L 64 78 M 57 69 L 58 80 M 54 68 L 53 78"
          stroke="#d4af37"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Fanned Tail Feathers (Seljuk 5-Prong Fan) */}
        <path
          d="M 46 74 L 38 88 M 48 74 L 44 90 M 50 74 L 50 91 M 52 74 L 56 90 M 54 74 L 62 88"
          stroke="#d4af37"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {showMottoBadge && (
        <div className="flex flex-col">
          <span className="text-[11px] font-mono font-bold tracking-wider text-[#d4af37] uppercase">
            NUR FINANCE
          </span>
          <span className="text-[8px] font-mono tracking-widest text-slate-400 uppercase">
            COMMANDING EAST & WEST
          </span>
        </div>
      )}
    </div>
  );
}
