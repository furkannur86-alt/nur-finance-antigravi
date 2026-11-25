"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";

export interface MacroHeadline {
  id: string;
  source: string;
  title: string;
  impact: string;
  category: "CENTRAL_BANK" | "ENERGY" | "TECH" | "GEO" | "CURRENCY";
  timeAgo: string;
}

export const TOP_5_MACRO_NEWS: MacroHeadline[] = [
  {
    id: "news-1",
    source: "Wall Street Journal",
    title: "Federal Reserve liquidity inflection: RRP usage normalizes as Treasury bill issuance stabilizes",
    impact: "S&P 500 +0.8% • US 10Y 4.38% (-4bps)",
    category: "CENTRAL_BANK",
    timeAgo: "4m ago",
  },
  {
    id: "news-2",
    source: "Bloomberg",
    title: "Strait of Hormuz tanker surveillance flags elevated naval insurance surcharges",
    impact: "Brent Crude $76.40 (+2.4%) • Tanker Index +4.1%",
    category: "ENERGY",
    timeAgo: "12m ago",
  },
  {
    id: "news-3",
    source: "Reuters",
    title: "ECB signals neutral rate glide path toward 2.00% as Eurozone export orders rebound",
    impact: "DAX 19,260 (+0.45%) • EUR/USD 1.0525",
    category: "CENTRAL_BANK",
    timeAgo: "18m ago",
  },
  {
    id: "news-4",
    source: "Financial Times",
    title: "Hyperscaler semiconductor infrastructure capex projected at $420B through 2027",
    impact: "SOX Semiconductor +2.9% • NVDA +3.2%",
    category: "TECH",
    timeAgo: "27m ago",
  },
  {
    id: "news-5",
    source: "BBC World",
    title: "Bank of Japan policy normalization solidifies following spring wage momentum",
    impact: "USD/JPY 149.80 • Nikkei 225 +0.6%",
    category: "CURRENCY",
    timeAgo: "35m ago",
  },
];

export default function BackgroundGlobe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { setActiveView } = useIDEStore();
  const [currentNewsIdx, setCurrentNewsIdx] = useState(0);

  // Cycle through top 5 macro news every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentNewsIdx((prev) => (prev + 1) % TOP_5_MACRO_NEWS.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Lightweight HTML5 Canvas 3D wireframe sphere with ultra-slow rotation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let rotation = 0;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Generate fixed points on a sphere (latitude and longitude grid)
    const points: Array<[number, number, number]> = [];
    const numLatitudes = 16;
    const numLongitudes = 24;
    const radius = Math.min(window.innerWidth, window.innerHeight) * 0.38;

    for (let i = 0; i <= numLatitudes; i++) {
      const theta = (i * Math.PI) / numLatitudes;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);

      for (let j = 0; j < numLongitudes; j++) {
        const phi = (j * 2 * Math.PI) / numLongitudes;
        const x = radius * sinTheta * Math.cos(phi);
        const y = radius * cosTheta;
        const z = radius * sinTheta * Math.sin(phi);
        points.push([x, y, z]);
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle center offset
      const cx = canvas.width * 0.65;
      const cy = canvas.height * 0.52;

      // Ultra-slow rotation (majestic shadow speed)
      rotation += 0.0006;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);

      // Soft ambient shadow globe background circle
      const gradient = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.05);
      gradient.addColorStop(0, "rgba(6, 182, 212, 0.03)");
      gradient.addColorStop(0.7, "rgba(16, 185, 129, 0.015)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Render rotating longitude and latitude points
      ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
      for (let i = 0; i < points.length; i++) {
        const [x, y, z] = points[i];

        // Rotate around Y axis
        const rx = x * cosR - z * sinR;
        const rz = x * sinR + z * cosR;

        // Front-facing points only for clean shadow appearance
        if (rz > -radius * 0.2) {
          const depthScale = (rz + radius) / (2 * radius);
          const px = cx + rx;
          const py = cy + y;
          const size = Math.max(0.6, depthScale * 1.8);
          const alpha = Math.max(0.04, depthScale * 0.22);

          ctx.fillStyle = `rgba(6, 182, 212, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const activeNews = TOP_5_MACRO_NEWS[currentNewsIdx];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* HTML5 Canvas Background Shadow Globe */}
      <canvas
        ref={canvasRef}
        className="w-full h-full opacity-60 transition-opacity duration-1000"
      />

      {/* Top 5 High-Alpha Macro News HUD Banner (Subtle Bottom-Right Shadow Card) */}
      <div className="pointer-events-auto absolute bottom-7 right-4 max-w-lg w-full bg-slate-950/70 backdrop-blur-md border border-slate-800/60 rounded-xl p-3 shadow-2xl transition-all">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/60 pb-1.5 mb-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-emerald-400">
              GLOBAL SHADOW RADAR
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
              {activeNews.source}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-slate-400">
              {currentNewsIdx + 1} / {TOP_5_MACRO_NEWS.length}
            </span>
            {/* Direct Jump Button to Full 3D Earth */}
            <button
              onClick={() => setActiveView("geopolitics")}
              className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 hover:text-white transition flex items-center gap-1 shadow-sm"
              title="Open full interactive 3D Earth Globe with conflicts, nuclear and maritime radar"
            >
              <span>🌍</span>
              <span>Expand 3D Earth</span>
            </button>
          </div>
        </div>

        {/* Active Headline Body */}
        <div className="space-y-1">
          <p className="text-xs text-slate-200 font-medium line-clamp-2 leading-snug">
            {activeNews.title}
          </p>
          <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300/90 pt-0.5">
            <span className="font-semibold">{activeNews.impact}</span>
            <span className="text-slate-500">{activeNews.timeAgo}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
