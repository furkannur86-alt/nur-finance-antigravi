"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { NUR_BROADCAST_STUDIOS, NurStudioLocation } from "@/lib/geo/nurStudioLocations";
import { broadcastThemeEngine } from "@/lib/audio/broadcastThemeEngine";
import { useIDEStore } from "@/stores/useIDEStore";

// Dynamically import 3D Globe with SSR false and dark radar loading state
const NurEarth3DGlobe = dynamic(
  () => import("@/components/geopolitics/NurEarth3DGlobe"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-[#020408] flex flex-col items-center justify-center space-y-3 font-mono">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-emerald-500/30 animate-ping" />
          <div className="w-12 h-12 rounded-full border border-cyan-500/50 flex items-center justify-center animate-spin">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>
        </div>
        <span className="text-emerald-400 text-xs tracking-wider animate-pulse">
          INITIALIZING 3D ORBITAL EARTH & STUDIO TELEMETRY...
        </span>
      </div>
    ),
  }
);

export interface SparklineItem {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isUp: boolean;
  points: number[];
}

export const BLOOMBERG_22_SPARKLINES: SparklineItem[] = [
  { symbol: "S&P 500", name: "SPX", price: "5,864.20", change: "+0.38%", isUp: true, points: [20, 24, 22, 28, 26, 32, 35] },
  { symbol: "NASDAQ", name: "NDX", price: "18,945.10", change: "+1.75%", isUp: true, points: [15, 18, 14, 25, 29, 38, 42] },
  { symbol: "DOW", name: "DJI", price: "43,870.40", change: "-0.12%", isUp: false, points: [30, 28, 29, 25, 26, 24, 22] },
  { symbol: "NVDA", name: "Nvidia", price: "$128.40", change: "+8.20%", isUp: true, points: [10, 15, 20, 18, 30, 45, 55] },
  { symbol: "AAPL", name: "Apple", price: "$229.50", change: "+1.40%", isUp: true, points: [22, 24, 23, 26, 28, 30, 31] },
  { symbol: "MSFT", name: "Microsoft", price: "$421.30", change: "+2.10%", isUp: true, points: [20, 22, 25, 24, 29, 32, 35] },
  { symbol: "TSLA", name: "Tesla", price: "$218.40", change: "+4.50%", isUp: true, points: [14, 18, 16, 24, 28, 33, 39] },
  { symbol: "BRENT", name: "Crude Oil", price: "$74.80", change: "-0.82%", isUp: false, points: [40, 38, 36, 37, 34, 32, 30] },
  { symbol: "WTI", name: "US Crude", price: "$70.45", change: "-0.75%", isUp: false, points: [38, 36, 35, 34, 32, 31, 29] },
  { symbol: "GOLD", name: "XAU/USD", price: "$2,682.40", change: "+0.65%", isUp: true, points: [25, 26, 28, 27, 30, 32, 34] },
  { symbol: "SILVER", name: "XAG/USD", price: "$31.45", change: "+1.15%", isUp: true, points: [18, 20, 22, 21, 25, 27, 30] },
  { symbol: "COPPER", name: "HG1!", price: "$4.22", change: "+0.45%", isUp: true, points: [20, 22, 21, 23, 24, 25, 26] },
  { symbol: "US 10Y", name: "Treasury", price: "4.412%", change: "-3.5bps", isUp: false, points: [35, 34, 32, 31, 30, 28, 26] },
  { symbol: "DXY", name: "USD Index", price: "104.85", change: "-0.24%", isUp: false, points: [32, 31, 30, 29, 28, 27, 26] },
  { symbol: "EUR/USD", name: "Euro", price: "1.0540", change: "+0.32%", isUp: true, points: [20, 21, 22, 24, 25, 27, 28] },
  { symbol: "USD/JPY", name: "Yen", price: "154.20", change: "-0.45%", isUp: false, points: [36, 34, 35, 33, 31, 29, 28] },
  { symbol: "USD/TRY", name: "Lira", price: "34.42", change: "+0.08%", isUp: true, points: [18, 19, 20, 20, 21, 21, 22] },
  { symbol: "BTC/USD", name: "Bitcoin", price: "$94,350", change: "+3.10%", isUp: true, points: [20, 28, 25, 35, 42, 48, 55] },
  { symbol: "ETH/USD", name: "Ethereum", price: "$3,420", change: "+2.80%", isUp: true, points: [18, 22, 24, 28, 30, 34, 38] },
  { symbol: "DAX 40", name: "Frankfurt", price: "19,114.80", change: "-0.54%", isUp: false, points: [32, 30, 28, 29, 26, 24, 22] },
  { symbol: "FTSE 100", name: "London", price: "8,245.20", change: "+0.15%", isUp: true, points: [24, 25, 26, 25, 27, 28, 29] },
  { symbol: "NIKKEI", name: "Tokyo", price: "38,720.00", change: "+1.12%", isUp: true, points: [18, 22, 26, 28, 32, 35, 38] },
];

export interface InstitutionalNewsWire {
  id: string;
  time: string;
  category: "MACRO" | "EQUITY" | "ENERGY" | "GEO" | "DEFENSE";
  headline: string;
  source: string;
  lat?: number;
  lon?: number;
  locationName?: string;
}

export const INSTITUTIONAL_NEWS_WIRE: InstitutionalNewsWire[] = [
  { id: "wire-1", time: "14:42", category: "ENERGY", headline: "Strait of Hormuz AIS telemetry shows 14 supertankers rerouted via Fujairah safe-haven corridor", source: "MARITIME AIS", lat: 26.5667, lon: 56.25, locationName: "Strait of Hormuz" },
  { id: "wire-2", time: "14:40", category: "EQUITY", headline: "Nvidia surges +8.2% to $128.40 as institutional dip-buyers absorb AI infrastructure capex scrutiny", source: "NASDAQ", lat: 37.3861, lon: -122.0839, locationName: "Silicon Valley" },
  { id: "wire-3", time: "14:38", category: "MACRO", headline: "Federal Reserve Core PCE price index preview indicates headline consolidation near 2.6% annual pace", source: "FRED", lat: 38.8951, lon: -77.0364, locationName: "Washington DC" },
  { id: "wire-4", time: "14:35", category: "DEFENSE", headline: "CTBTO global seismic sensor array detects zero anomalous non-tectonic energy signatures", source: "CTBTO VIENNA", lat: 48.2082, lon: 16.3738, locationName: "Vienna HQ" },
  { id: "wire-5", time: "14:32", category: "GEO", headline: "Taiwan Strait naval transit monitored via orbital radar telemetry; semiconductor cargo traffic normal", source: "ORBITAL OSINT", lat: 24.0, lon: 119.5, locationName: "Taiwan Strait" },
  { id: "wire-6", time: "14:28", category: "MACRO", headline: "US 10-Year Treasury yields consolidate at 4.412% as sovereign bond traders balance deficit expansion", source: "U.S. TREASURY", lat: 40.7128, lon: -74.006, locationName: "New York Desk" },
  { id: "wire-7", time: "14:24", category: "ENERGY", headline: "Brent crude moderates to $74.80 per barrel offering marginal disinflation relief to emerging markets", source: "ICE LONDON", lat: 51.5074, lon: -0.1278, locationName: "London Energy Desk" },
  { id: "wire-8", time: "14:20", category: "EQUITY", headline: "Semiconductor index SMH advances +3.40% led by hyperscaler demand for next-generation silicon", source: "WALL STREET", lat: 40.7069, lon: -74.009, locationName: "NYSE Floor" },
  { id: "wire-9", time: "14:15", category: "MACRO", headline: "European Central Bank Governing Council reiterates data-dependent stance ahead of Frankfurt rate path", source: "ECB FRANKFURT", lat: 50.1109, lon: 8.6821, locationName: "Frankfurt" },
  { id: "wire-10", time: "14:10", category: "GEO", headline: "Red Sea Bab el-Mandeb chokepoint naval escort reports zero commercial vessel damage in 48-hour epoch", source: "NAVMAR", lat: 12.58, lon: 43.33, locationName: "Bab el-Mandeb" },
];

export default function BroadcastStudioView() {
  const { setFocusedCoordinates } = useIDEStore();

  const [activeStudioIndex, setActiveStudioIndex] = useState<number>(0);
  const activeStudio: NurStudioLocation = NUR_BROADCAST_STUDIOS[activeStudioIndex] || NUR_BROADCAST_STUDIOS[0];

  const [isAmbientPlaying, setIsAmbientPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [utcTime, setUtcTime] = useState<string>("");

  const [preRollSeconds, setPreRollSeconds] = useState<number | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [videoUrl, setVideoUrl] = useState<string>("/abigail_office.mp4");
  const [activeBreakingWire, setActiveBreakingWire] = useState<InstitutionalNewsWire>(INSTITUTIONAL_NEWS_WIRE[0]);

  const activeVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSelectStudio = (index: number) => {
    setActiveStudioIndex(index);
    const studio = NUR_BROADCAST_STUDIOS[index];
    if (studio && setFocusedCoordinates) {
      setFocusedCoordinates([studio.lat, studio.lon]);
    }
  };

  const handleWireZoom = (wire: InstitutionalNewsWire) => {
    setActiveBreakingWire(wire);
    broadcastThemeEngine.playBreakingNewsSonar();
    if (wire.lat != null && wire.lon != null && setFocusedCoordinates) {
      setFocusedCoordinates([wire.lat, wire.lon]);
    }
  };

  const toggleAmbientMusic = () => {
    if (isAmbientPlaying) {
      broadcastThemeEngine.stopAmbientLoop();
      setIsAmbientPlaying(false);
    } else {
      broadcastThemeEngine.startAmbientLoop();
      setIsAmbientPlaying(true);
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    broadcastThemeEngine.setMuted(next);
  };

  const triggerBreakingNewsSimulation = () => {
    broadcastThemeEngine.playBreakingNewsSonar();
    let count = 10;
    setPreRollSeconds(count);

    const interval = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        clearInterval(interval);
        setPreRollSeconds(null);
        setIsVideoPlaying(true);
        broadcastThemeEngine.setAnchorSpeaking(true);
        if (activeVideoRef.current) {
          activeVideoRef.current.currentTime = 0;
          activeVideoRef.current.play().catch(() => {});
        }
      } else {
        setPreRollSeconds(count);
      }
    }, 1000);
  };

  return (
    <div
      style={{ backgroundColor: "#020408" }}
      className="relative w-screen h-screen bg-[#020408] text-slate-100 flex flex-col overflow-hidden font-sans select-none"
    >
      {/* ── TOP BROADCAST CONTROL BAR ─────────────────────────────────────── */}
      <header className="h-12 bg-[#060b16]/95 border-b border-emerald-900/40 px-4 flex items-center justify-between z-30 backdrop-blur-md shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-red-950/80 border border-red-500/60 px-2.5 py-1 rounded text-red-400 font-bold text-xs tracking-wider">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
            <span>NUR TV LIVE</span>
          </div>

          <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-emerald-400/90 bg-emerald-950/30 border border-emerald-800/40 px-2.5 py-1 rounded">
            <span>{activeStudio.flag}</span>
            <span className="font-semibold">{activeStudio.city.toUpperCase()}</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">{activeStudio.onAirProgram}</span>
          </div>

          <div className="hidden lg:flex items-center space-x-2 text-[11px] font-mono text-slate-400 bg-slate-900/60 border border-slate-800 px-2 py-0.5 rounded">
            <span>EU AI ACT ART. 50 VERIFIED</span>
            <span className="text-emerald-400 font-bold">C2PA 2.1 ✓</span>
          </div>
        </div>

        {/* Center UTC Time */}
        <div className="font-mono text-xs text-slate-300 font-medium tracking-widest hidden sm:block">
          {utcTime || "12:00:00 UTC"}
        </div>

        {/* Audio & Navigation Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={toggleAmbientMusic}
            className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors flex items-center space-x-1.5 ${
              isAmbientPlaying
                ? "bg-emerald-950/80 border-emerald-500/60 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                : "bg-slate-900/80 border-slate-700 text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>{isAmbientPlaying ? "🎧 LO-FI PLAYING" : "🔇 LO-FI OFF"}</span>
          </button>

          <button
            onClick={triggerBreakingNewsSimulation}
            disabled={preRollSeconds !== null}
            className="px-2.5 py-1 text-xs font-mono rounded bg-red-900/40 hover:bg-red-800/60 border border-red-500/50 text-red-200 transition-all font-semibold disabled:opacity-40"
          >
            🚨 BREAKING SONAR
          </button>

          <button
            onClick={toggleMute}
            className="p-1 px-2 text-xs font-mono rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            {isMuted ? "MUTED" : "UNMUTED"}
          </button>

          <Link
            href="/terminal"
            className="px-2.5 py-1 text-xs font-mono rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-900/80"
          >
            TERMINAL ➔
          </Link>
        </div>
      </header>

      {/* ── MAIN BROADCAST STAGE (16:9 SPLIT) ─────────────────────────────── */}
      <main className="flex-1 relative flex flex-col md:flex-row overflow-hidden">
        {/* Left Stage: 3D Earth Globe + Telemetry */}
        <section className="flex-1 relative h-full bg-[#020408]">
          <NurEarth3DGlobe />

          {/* Tactical Event Quick-Zoom HUD (Top Left Floating) */}
          <div className="absolute top-4 left-4 z-20 flex flex-col space-y-1.5 p-2 bg-slate-950/85 border border-slate-800/80 rounded-lg backdrop-blur-md max-w-xs shadow-xl">
            <span className="text-[10px] font-mono text-cyan-400 font-bold flex items-center justify-between">
              <span>TARGET LOCK & ORBITAL ZOOM</span>
              <span className="text-[9px] text-slate-400">G29 RADAR</span>
            </span>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              <button
                onClick={() => handleWireZoom(INSTITUTIONAL_NEWS_WIRE[0])}
                className="px-2 py-1 bg-red-950/60 border border-red-700/60 hover:border-red-400 text-red-200 rounded text-left truncate transition-colors"
              >
                🔴 HORMUZ [26.5°N]
              </button>
              <button
                onClick={() => handleWireZoom(INSTITUTIONAL_NEWS_WIRE[4])}
                className="px-2 py-1 bg-cyan-950/60 border border-cyan-700/60 hover:border-cyan-400 text-cyan-200 rounded text-left truncate transition-colors"
              >
                🔵 TAIWAN [24.0°N]
              </button>
              <button
                onClick={() => handleWireZoom(INSTITUTIONAL_NEWS_WIRE[9])}
                className="px-2 py-1 bg-amber-950/60 border border-amber-700/60 hover:border-amber-400 text-amber-200 rounded text-left truncate transition-colors"
              >
                🟡 RED SEA [12.5°N]
              </button>
              <button
                onClick={() => handleWireZoom(INSTITUTIONAL_NEWS_WIRE[1])}
                className="px-2 py-1 bg-emerald-950/60 border border-emerald-700/60 hover:border-emerald-400 text-emerald-200 rounded text-left truncate transition-colors"
              >
                🟢 WALL ST [40.7°N]
              </button>
            </div>
          </div>

          {/* Studio Selector Overlay (Bottom Left) */}
          <div className="absolute bottom-4 left-4 z-20 flex flex-wrap gap-1 max-w-xl p-2 bg-slate-950/85 border border-slate-800/80 rounded-lg backdrop-blur-md">
            <span className="text-[10px] font-mono text-slate-400 w-full mb-1 flex items-center justify-between">
              <span>ACTIVE BROADCAST STATIONS ({NUR_BROADCAST_STUDIOS.length})</span>
              <span className="text-emerald-400">FOLLOW-THE-SUN</span>
            </span>
            {NUR_BROADCAST_STUDIOS.slice(0, 10).map((studio, idx) => (
              <button
                key={studio.id}
                onClick={() => handleSelectStudio(idx)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded border transition-all ${
                  activeStudioIndex === idx
                    ? "bg-emerald-600 border-emerald-400 text-white font-bold"
                    : "bg-slate-900/90 border-slate-700/60 text-slate-300 hover:border-slate-500"
                }`}
              >
                {studio.flag} {studio.city}
              </button>
            ))}
          </div>
        </section>

        {/* Right Stage: Studio Presenter + Bloomberg Institutional Wire */}
        <aside className="w-full md:w-[460px] lg:w-[500px] h-full bg-[#050914] border-l border-emerald-900/30 flex flex-col relative z-20 shrink-0">
          {/* Studio Header */}
          <div className="p-2.5 bg-[#080d1c] border-b border-slate-800 flex items-center justify-between shrink-0">
            <div>
              <div className="text-xs font-bold text-white flex items-center space-x-1.5">
                <span>{activeStudio.flag}</span>
                <span>{activeStudio.name}</span>
              </div>
              <div className="text-[11px] font-mono text-emerald-400">
                Anchor: <span className="font-semibold text-slate-200">{activeStudio.currentAnchor}</span>
              </div>
            </div>
            <div className="text-xl">{activeStudio.culturalSymbol}</div>
          </div>

          {/* Anchor Video Window (16:9 Aspect Frame) */}
          <div className="relative w-full h-56 bg-black border-b border-slate-800 overflow-hidden shrink-0">
            <video
              ref={activeVideoRef}
              src={videoUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover"
            />
            {/* Live Audio Equalizer Waveform overlay */}
            <div className="absolute bottom-2 left-2 z-20 flex items-end space-x-1 bg-black/60 px-2 py-1 rounded backdrop-blur-sm border border-emerald-500/30">
              <span className="text-[9px] font-mono text-emerald-400 font-bold mr-1">AUDIO FEED</span>
              {[12, 18, 10, 22, 16, 26, 14, 20].map((h, i) => (
                <span
                  key={i}
                  className="w-1 bg-emerald-400 rounded-sm animate-pulse"
                  style={{ height: `${h}px`, animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
            {/* Regulatory Badge */}
            <div className="absolute top-2 right-2 z-20">
              <span className="px-2 py-0.5 rounded bg-black/80 border border-emerald-500/50 text-[9px] font-mono font-bold text-emerald-400 tracking-wider">
                [SYNTHETIC BROADCAST // EU AI ACT ART. 50]
              </span>
            </div>
          </div>

          {/* Institutional Breaking News Wire Header */}
          <div className="px-3 py-1.5 bg-[#0a1022] border-b border-slate-800 flex items-center justify-between shrink-0 text-xs font-mono">
            <span className="text-slate-300 font-bold flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
              <span>BLOOMBERG-GRADE INSTITUTIONAL WIRE</span>
            </span>
            <span className="text-emerald-400 text-[10px]">LIVE SYNC</span>
          </div>

          {/* Scrollable Institutional Wire */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 text-xs font-mono scrollbar-thin scrollbar-thumb-slate-800">
            {INSTITUTIONAL_NEWS_WIRE.map((wire) => {
              const isSelected = activeBreakingWire.id === wire.id;
              const badgeColors = {
                MACRO: "bg-blue-950/80 border-blue-500 text-blue-300",
                EQUITY: "bg-emerald-950/80 border-emerald-500 text-emerald-300",
                ENERGY: "bg-amber-950/80 border-amber-500 text-amber-300",
                GEO: "bg-cyan-950/80 border-cyan-500 text-cyan-300",
                DEFENSE: "bg-red-950/80 border-red-500 text-red-300",
              };

              return (
                <div
                  key={wire.id}
                  onClick={() => handleWireZoom(wire)}
                  className={`p-2 rounded border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]"
                      : "bg-[#070c18] border-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-slate-500 font-semibold">{wire.time} UTC</span>
                    <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${badgeColors[wire.category]}`}>
                      {wire.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-snug">{wire.headline}</p>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="text-cyan-400">{wire.source}</span>
                    {wire.locationName && (
                      <span className="text-emerald-400 hover:underline">🔍 Zoom: {wire.locationName}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Regulatory Disclaimer Strip */}
          <div className="px-3 py-1 bg-black/95 border-t border-slate-800 text-[9px] font-mono text-slate-500 text-center tracking-tight shrink-0">
            Keine Anlageberatung gem. § 32 KWG / BaFin. Purely algorithmic scenario simulation and quantitative telemetry.
          </div>
        </aside>
      </main>

      {/* ── BOTTOM MULTI-ASSET BLOOMBERG SPARKLINE TICKER ─────────────────── */}
      <footer className="bg-black border-t border-slate-800 z-30 flex flex-col shrink-0">
        {/* Upper Breaking Alert Banner */}
        <div className="h-6 bg-red-950/90 border-b border-red-900/60 px-4 flex items-center space-x-3 text-xs font-mono overflow-hidden">
          <span className="text-red-400 font-bold flex items-center space-x-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block" />
            <span>BREAKING ALERT:</span>
          </span>
          <span className="text-red-200 truncate">
            {activeBreakingWire.headline}
          </span>
        </div>

        {/* Lower Crawling 22+ Financial Sparklines */}
        <div className="h-10 bg-[#040711] flex items-center overflow-x-auto whitespace-nowrap px-3 space-x-4 text-xs font-mono scrollbar-none">
          {BLOOMBERG_22_SPARKLINES.map((item, idx) => {
            const min = Math.min(...item.points);
            const max = Math.max(...item.points);
            const range = max - min || 1;
            const svgW = 42;
            const svgH = 16;
            const strokeColor = item.isUp ? "#10b981" : "#ef4444";

            const pathD = item.points
              .map((pt, i) => {
                const x = (i / (item.points.length - 1)) * svgW;
                const y = svgH - ((pt - min) / range) * (svgH - 4) - 2;
                return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(" ");

            return (
              <div
                key={idx}
                className="flex items-center space-x-2 shrink-0 px-2 py-1 rounded bg-slate-900/60 border border-slate-800/80"
              >
                <div className="flex flex-col">
                  <span className="text-slate-300 font-bold text-[11px] leading-tight">{item.symbol}</span>
                  <span className="text-slate-500 text-[9px] leading-tight">{item.name}</span>
                </div>

                {/* Inline SVG Mini Sparkline */}
                <svg width={svgW} height={svgH} className="overflow-visible">
                  <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
                </svg>

                <div className="flex flex-col text-right">
                  <span className="text-white font-semibold text-[11px] leading-tight">{item.price}</span>
                  <span className={`text-[9px] font-bold leading-tight ${item.isUp ? "text-emerald-400" : "text-red-400"}`}>
                    {item.change}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
