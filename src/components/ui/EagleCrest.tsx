"use client";

import React from "react";

interface EagleCrestProps {
  size?: number;
  animate?: boolean;
  className?: string;
  showMottoBadge?: boolean;
}

/**
 * NUR FINANCE — HERALDIC DOUBLE-HEADED EAGLE CREST (Çift Başlı Kartal)
 * Official Brand Colors: Crimson Red (#dc2626), Obsidian Black (#09090b), Pure White (#ffffff).
 * Razor-sharp Seljuk/Imperial heraldic silhouette engineered for crisp rendering from 16px to 512px.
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
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_8px_rgba(220,38,38,0.35)]"
      >
        {/* Outer Obsidian Black, Crimson Red & Pure White Heraldic Medallion */}
        <circle cx="60" cy="60" r="57.5" fill="#09090b" stroke="#dc2626" strokeWidth="3.5" />
        <circle cx="60" cy="60" r="52.8" fill="#09090b" stroke="#ffffff" strokeWidth="1.1" strokeOpacity="0.9" />

        {/* Left Heraldic Wing (Upward-Sweeping Layered Raptor Pinions) */}
        <path
          d="M 52 53 C 45 45, 34 39, 17 34 C 22 41, 26 44, 30 46 L 15 44 C 20 50, 26 52, 31 53 L 17 54 C 23 59, 29 60, 34 60 L 22 63 C 28 67, 34 67, 39 66 L 28 71 C 36 73, 44 70, 52 64 Z"
          fill="#ffffff"
        />
        <path
          d="M 51 54 C 44 47, 35 42, 23 39 L 31 46 L 23 47 L 33 52 L 26 54 L 36 58 L 31 61 C 39 62, 46 60, 51 57 Z"
          fill="#dc2626"
        />

        {/* Right Heraldic Wing (Exact Mirror) */}
        <path
          d="M 68 53 C 75 45, 86 39, 103 34 C 98 41, 94 44, 90 46 L 105 44 C 100 50, 94 52, 89 53 L 103 54 C 97 59, 91 60, 86 60 L 98 63 C 92 67, 86 67, 81 66 L 92 71 C 84 73, 76 70, 68 64 Z"
          fill="#ffffff"
        />
        <path
          d="M 69 54 C 76 47, 85 42, 97 39 L 89 46 L 97 47 L 87 52 L 94 54 L 84 58 L 89 61 C 81 62, 74 60, 69 57 Z"
          fill="#dc2626"
        />

        {/* Sculpted Twin Necks & Central Body */}
        <path
          d="M 51 50 C 49 41, 47 34, 44 28 C 47 25, 51 26, 54 31 C 57 36, 59 42, 60 46 C 61 42, 63 36, 66 31 C 69 26, 73 25, 76 28 C 73 34, 71 41, 69 50 L 70 72 L 60 82 L 50 72 Z"
          fill="#ffffff"
        />
        <path d="M 57 45 L 60 35 L 63 45 Z" fill="#09090b" />

        {/* Left Eagle Head (Fierce Raptor Profile & Swept Crest) */}
        <path
          d="M 51 28 C 48 22, 41 19, 34 21 L 40 17 L 32 19 L 36 22 C 31 22, 27 24, 24 27 L 31 28 L 28 31 C 32 33, 37 34, 41 33 C 44 35, 48 36, 51 35 Z"
          fill="#ffffff"
        />
        <path d="M 31 23 C 25 23, 21 26, 19 31 C 23 28, 27 27, 31 27.5 Z" fill="#dc2626" />
        <path d="M 31 29.5 L 24 32.5 L 30 32 Z" fill="#dc2626" />
        <path d="M 35 24.2 L 42 25.5 L 39.5 27.8 L 35.5 26.8 Z" fill="#09090b" />
        <path d="M 36.8 25.2 L 40.5 25.9 L 39.2 27.0 L 36.8 26.3 Z" fill="#dc2626" />

        {/* Right Eagle Head (Exact Mirror) */}
        <path
          d="M 69 28 C 72 22, 79 19, 86 21 L 80 17 L 88 19 L 84 22 C 89 22, 93 24, 96 27 L 89 28 L 92 31 C 88 33, 83 34, 79 33 C 76 35, 72 36, 69 35 Z"
          fill="#ffffff"
        />
        <path d="M 89 23 C 95 23, 99 26, 101 31 C 97 28, 93 27, 89 27.5 Z" fill="#dc2626" />
        <path d="M 89 29.5 L 96 32.5 L 90 32 Z" fill="#dc2626" />
        <path d="M 85 24.2 L 78 25.5 L 80.5 27.8 L 84.5 26.8 Z" fill="#09090b" />
        <path d="M 83.2 25.2 L 79.5 25.9 L 80.8 27.0 L 83.2 26.3 Z" fill="#dc2626" />

        {/* Regal Imperial Crown */}
        <path d="M 54 19 L 52 12 L 57 15.5 L 60 9.5 L 63 15.5 L 68 12 L 66 19 Z" fill="#dc2626" />
        <rect x="53.5" y="19.5" width="13" height="2" rx="0.8" fill="#ffffff" />

        {/* Sculpted Feathered Thighs & Gripping Talons */}
        <path d="M 52 70 L 42 78 L 46 81 L 54 74 Z" fill="#ffffff" />
        <path d="M 43 79 L 33 78 L 39 81 L 34 86 L 41 83 L 40 90 L 44 84 L 48 88 L 46 81 Z" fill="#dc2626" />
        <path d="M 68 70 L 78 78 L 74 81 L 66 74 Z" fill="#ffffff" />
        <path d="M 77 79 L 87 78 L 81 81 L 86 86 L 79 83 L 80 90 L 76 84 L 72 88 L 74 81 Z" fill="#dc2626" />

        {/* Seljuk Fleur-de-Lis Fanned Tail */}
        <path
          d="M 55 79 L 46 95 L 52 93 L 54 102 L 58 96 L 60 105 L 62 96 L 66 102 L 68 93 L 74 95 L 65 79 Z"
          fill="#ffffff"
        />
        <path d="M 60 80 L 57.5 96 L 60 105 L 62.5 96 Z" fill="#dc2626" />

        {/* Central Heraldic Chest Shield */}
        <path
          d="M 48 48 L 72 48 L 72 61 C 72 69.5, 60 75.5, 60 75.5 C 60 75.5, 48 69.5, 48 61 Z"
          fill="#dc2626"
          stroke="#ffffff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M 51 50.8 L 69 50.8 L 69 60.2 C 69 66.2, 60 71, 60 71 C 60 71, 51 66.2, 51 60.2 Z"
          fill="#09090b"
        />
        <text
          x="60"
          y="63.5"
          fill="#ffffff"
          fontSize="11.5"
          fontWeight="900"
          fontFamily="monospace"
          textAnchor="middle"
          letterSpacing="0.8"
        >
          NF
        </text>
      </svg>

      {showMottoBadge && (
        <div className="flex flex-col leading-none">
          <span className="text-[11px] font-mono font-black tracking-wider text-white uppercase">
            NUR <span className="text-[#ef4444]">FINANCE</span>
          </span>
          <span className="text-[8px] font-mono tracking-widest text-slate-400 uppercase mt-0.5">
            EAST &amp; WEST MARKETS
          </span>
        </div>
      )}
    </div>
  );
}
