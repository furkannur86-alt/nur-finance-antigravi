"use client";

import React, { useState } from "react";
import MetallicGlobe, { GlobeHeadline } from "./MetallicGlobe";

interface GlobeWidgetProps {
  title?: string;
  headlines?: GlobeHeadline[];
  rotationPeriodSec?: number;
  rotationSpeed?: number;
  size?: number;
  themeColor?: string;
  className?: string;
  targetCoords?: { lat: number; lon: number; label: string } | null;
  autoSatellite?: boolean;
}

export default function GlobeWidget({
  title = "GLOBAL INTELLIGENCE",
  headlines,
  rotationPeriodSec = 20,
  rotationSpeed = 0.04,
  size = 200,
  themeColor = "#00c896",
  className = "",
  targetCoords = null,
  autoSatellite = false,
}: GlobeWidgetProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isClosed, setIsClosed] = useState(false);

  if (isClosed) {
    return (
      <button
        onClick={() => setIsClosed(false)}
        className="px-2 py-1 text-[10px] font-mono text-[#00c896] bg-slate-900 border border-slate-700 rounded hover:border-[#00c896] transition-all"
        title="Reopen 3D Global Intelligence Monitor"
      >
        🌐 Reopen {title}
      </button>
    );
  }

  return (
    <div className={`relative transition-all duration-300 ${className}`}>
      {/* Window Controls (Top Right) */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className="w-4 h-4 flex items-center justify-center text-[10px] text-slate-400 hover:text-white rounded bg-slate-800/80 hover:bg-slate-700 transition-colors"
          title={isMinimized ? "Expand" : "Minimize"}
        >
          {isMinimized ? "□" : "_"}
        </button>
        <button
          onClick={() => setIsClosed(true)}
          className="w-4 h-4 flex items-center justify-center text-[10px] text-slate-400 hover:text-rose-400 rounded bg-slate-800/80 hover:bg-slate-700 transition-colors"
          title="Close Monitor"
        >
          ×
        </button>
      </div>

      {!isMinimized ? (
        <MetallicGlobe
          title={title}
          headlines={headlines}
          rotationPeriodSec={rotationPeriodSec}
          rotationSpeed={rotationSpeed}
          size={size}
          themeColor={themeColor}
          targetCoords={targetCoords}
          autoSatellite={autoSatellite}
        />
      ) : (
        <div className="p-2 border border-slate-800 bg-[#070b12] rounded flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1 text-[#d4af37]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00c896]" />
            {title} (Minimized)
          </span>
          <button
            onClick={() => setIsMinimized(false)}
            className="text-[10px] text-[#00c896] hover:underline"
          >
            Expand
          </button>
        </div>
      )}
    </div>
  );
}
