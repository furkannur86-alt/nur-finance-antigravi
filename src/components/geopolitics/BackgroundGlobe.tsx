"use client";

import React, { useEffect, useRef, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";

export interface MacroHeadline {
  id: string;
  source: string;
  title: string;
  impact: string;
  category: "CENTRAL_BANK" | "ENERGY" | "TECH" | "GEO" | "CURRENCY" | "COMMODITIES";
  timeAgo: string;
}

export const TOP_10_MACRO_NEWS: MacroHeadline[] = [
  {
    id: "news-1",
    source: "Wall Street Journal",
    title: "Federal Reserve liquidity inflection: Overnight RRP usage drops below $100B as Treasury bill issuance stabilizes",
    impact: "S&P 500 +0.8% • US 10Y Yield 4.38% (-4bps)",
    category: "CENTRAL_BANK",
    timeAgo: "4m ago",
  },
  {
    id: "news-2",
    source: "Bloomberg",
    title: "Strait of Hormuz tanker surveillance flags elevated naval insurance surcharges amid regional friction",
    impact: "Brent Crude $76.40 (+2.4%) • Tanker Rates +4.1%",
    category: "ENERGY",
    timeAgo: "11m ago",
  },
  {
    id: "news-3",
    source: "Reuters",
    title: "ECB signals neutral interest rate glide path toward 2.00% as Eurozone manufacturing PMIs show surprise rebound",
    impact: "DAX 19,450 (+0.45%) • EUR/USD 1.0540",
    category: "CENTRAL_BANK",
    timeAgo: "18m ago",
  },
  {
    id: "news-4",
    source: "Financial Times",
    title: "Hyperscaler semiconductor infrastructure capex projected at $420B through 2027 driving next-gen datacenter spend",
    impact: "SOX Index +2.9% • NVDA +3.2% • TSM +2.1%",
    category: "TECH",
    timeAgo: "25m ago",
  },
  {
    id: "news-5",
    source: "BBC World",
    title: "Bank of Japan policy normalization solidifies following spring Shunto wage momentum and core CPI gains",
    impact: "USD/JPY 149.80 • Nikkei 225 +0.85%",
    category: "CURRENCY",
    timeAgo: "32m ago",
  },
  {
    id: "news-6",
    source: "Wall Street Journal",
    title: "U.S. ISM Services PMI accelerates to 56.0 beating consensus, signaling resilient private sector economic expansion",
    impact: "DXY 106.85 • Russell 2000 +1.4%",
    category: "CENTRAL_BANK",
    timeAgo: "39m ago",
  },
  {
    id: "news-7",
    source: "Bloomberg",
    title: "Gulf Sovereign Wealth Funds allocate $65B to global AI infrastructure and specialized clean energy grid assets",
    impact: "Aramco +1.2% • Energy Transition Alpha",
    category: "ENERGY",
    timeAgo: "48m ago",
  },
  {
    id: "news-8",
    source: "Reuters",
    title: "PBOC announces targeted RRR liquidity release to support export-oriented advanced manufacturing sectors",
    impact: "Shanghai Comp +1.1% • Copper +1.8%",
    category: "CENTRAL_BANK",
    timeAgo: "55m ago",
  },
  {
    id: "news-9",
    source: "Financial Times",
    title: "Global Central Bank gold reserve accumulation reaches all-time institutional high as reserve diversification expands",
    impact: "Gold Spot $2,725/oz (+0.9%) • XAU/USD",
    category: "COMMODITIES",
    timeAgo: "1h ago",
  },
  {
    id: "news-10",
    source: "Nikkei Asia",
    title: "Global high-bandwidth memory (HBM4) transition achieves 40% efficiency boost for next-generation frontier AI clusters",
    impact: "Tech Hardware +2.2% • Semiconductor Supercycle",
    category: "TECH",
    timeAgo: "1h 15m ago",
  },
];

export default function BackgroundGlobe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { setActiveView } = useIDEStore();
  const [currentNewsIdx, setCurrentNewsIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Cycle through top 10 macro news every 14 seconds (calm dwell time)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentNewsIdx((prev) => (prev + 1) % TOP_10_MACRO_NEWS.length);
    }, 14000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Lightweight HTML5 Canvas 3D wireframe sphere with ultra-slow celestial rotation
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

      // Ultra-slow majestic celestial rotation (calm shadow speed: 0.00015 rad/frame)
      rotation += 0.00015;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);

      // Soft ambient shadow globe background circle
      const gradient = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.05);
      gradient.addColorStop(0, "rgba(6, 182, 212, 0.025)");
      gradient.addColorStop(0.7, "rgba(16, 185, 129, 0.012)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Render rotating longitude and latitude points
      ctx.fillStyle = "rgba(16, 185, 129, 0.15)";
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
          const size = Math.max(0.6, depthScale * 1.6);
          const alpha = Math.max(0.03, depthScale * 0.18);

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

  const activeNews = TOP_10_MACRO_NEWS[currentNewsIdx];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentNewsIdx((prev) => (prev - 1 + TOP_10_MACRO_NEWS.length) % TOP_10_MACRO_NEWS.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentNewsIdx((prev) => (prev + 1) % TOP_10_MACRO_NEWS.length);
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* HTML5 Canvas Background Shadow Globe */}
      <canvas
        ref={canvasRef}
        className="w-full h-full opacity-50 transition-opacity duration-1000"
      />

      {/* Top 10 High-Alpha Macro News HUD Banner (Subtle Bottom-Right Shadow Card) */}
      <div className="pointer-events-auto absolute bottom-7 right-4 max-w-lg w-full bg-[#050914]/85 backdrop-blur-md border border-cyan-500/25 rounded-xl p-3 shadow-2xl transition-all">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5 mb-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-emerald-400">
              HIGH-ALPHA MACRO RADAR
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-slate-300 font-bold">
              {activeNews.source}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[9px]">
            {/* Prev / Pause / Next Controls */}
            <div className="flex items-center gap-0.5 bg-black/40 rounded border border-white/10 px-1 py-0.5">
              <button
                onClick={handlePrev}
                className="text-slate-400 hover:text-white px-1 font-bold"
                title="Previous headline"
              >
                ‹
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPaused(!isPaused);
                }}
                className="text-slate-400 hover:text-cyan-300 px-1 font-bold text-[8px]"
                title={isPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
              >
                {isPaused ? "▶" : "⏸"}
              </button>
              <button
                onClick={handleNext}
                className="text-slate-400 hover:text-white px-1 font-bold"
                title="Next headline"
              >
                ›
              </button>
            </div>

            <span className="text-slate-400">
              {currentNewsIdx + 1}/{TOP_10_MACRO_NEWS.length}
            </span>

            {/* Direct Jump Button to Full 3D Earth */}
            <button
              onClick={() => setActiveView("geopolitics")}
              className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 hover:text-white transition flex items-center gap-1 shadow-sm font-bold ml-1"
              title="Open full interactive 3D Earth Globe with conflicts, nuclear and maritime radar (F5)"
            >
              <span>🌍</span>
              <span className="hidden sm:inline">Expand 3D Earth</span>
            </button>
          </div>
        </div>

        {/* Active Headline Body */}
        <div className="space-y-1">
          <p className="text-xs text-slate-200 font-medium line-clamp-2 leading-snug">
            {activeNews.title}
          </p>
          <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300/90 pt-0.5">
            <span className="font-bold text-emerald-400">{activeNews.impact}</span>
            <span className="text-slate-500">{activeNews.timeAgo}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
