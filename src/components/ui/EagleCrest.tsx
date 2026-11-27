"use client";

import React from "react";

interface EagleCrestProps {
  size?: number;
  animate?: boolean;
  className?: string;
  showMottoBadge?: boolean;
}

export default function EagleCrest({
  size = 48,
  className = "",
  showMottoBadge = false,
}: EagleCrestProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 select-none ${className}`}
      title="NUR Sovereign Institutional Crest"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_2px_8px_rgba(212,175,55,0.2)]"
      >
        {/* Outer Circular Workstation Ring */}
        <circle
          cx="50"
          cy="50"
          r="46"
          stroke="rgba(212, 175, 55, 0.45)"
          strokeWidth="1.5"
          className="transition-colors hover:stroke-[#d4af37]"
        />
        {/* Inner Dotted Latitude / Quant Boundary Ring */}
        <circle
          cx="50"
          cy="50"
          r="41"
          stroke="rgba(212, 175, 55, 0.25)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Heraldic Double-Headed Sovereign Falcon Silhouette */}
        <path
          d="M 50 16 
             C 52 22, 57 20, 60 23 
             C 63 26, 61 29, 64 33 
             C 72 31, 82 38, 86 48 
             C 89 56, 84 66, 78 72 
             C 74 76, 67 79, 61 80 
             C 57 80, 54 77, 50 82 
             C 46 77, 43 80, 39 80 
             C 33 79, 26 76, 22 72 
             C 16 66, 11 56, 14 48 
             C 18 38, 28 31, 36 33 
             C 39 29, 37 26, 40 23 
             C 43 20, 48 22, 50 16 Z"
          fill="url(#goldGradient)"
          stroke="#d4af37"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Central Geometric Core / Prism */}
        <polygon
          points="50,34 58,48 50,62 42,48"
          fill="#06090e"
          stroke="#00c896"
          strokeWidth="1.2"
        />
        <circle cx="50" cy="48" r="3.5" fill="#00c896" />

        {/* Gradient Definitions */}
        <defs>
          <linearGradient id="goldGradient" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f5e08c" />
            <stop offset="50%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#9a7b1c" />
          </linearGradient>
        </defs>
      </svg>

      {showMottoBadge && (
        <span className="text-[10px] font-mono tracking-widest text-[#d4af37]/80 uppercase px-1.5 py-0.5 rounded border border-[#d4af37]/30 bg-[#d4af37]/5">
          NUR TERMINAL
        </span>
      )}
    </div>
  );
}
