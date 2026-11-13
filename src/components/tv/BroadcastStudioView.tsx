"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { NUR_BROADCAST_STUDIOS, NurStudioLocation } from "@/lib/geo/nurStudioLocations";
import { broadcastThemeEngine } from "@/lib/audio/broadcastThemeEngine";
import { useIDEStore } from "@/stores/useIDEStore";

// Dynamically import 3D Globe with SSR false
const NurEarth3DGlobe = dynamic(
  () => import("@/components/geopolitics/NurEarth3DGlobe"),
  { ssr: false, loading: () => <div className="w-full h-full bg-[#050811] flex items-center justify-center text-emerald-400 font-mono text-sm animate-pulse">Initializing 3D Orbital Earth & Studio Telemetry...</div> }
);

interface TickerItem {
  symbol: string;
  price: string;
  change: string;
  isUp: boolean;
}

const LIVE_TICKER_FEED: TickerItem[] = [
  { symbol: "BIST 100", price: "9,248.50", change: "-1.42%", isUp: false },
  { symbol: "S&P 500", price: "5,864.20", change: "+0.38%", isUp: true },
  { symbol: "DAX 40", price: "19,114.80", change: "-0.54%", isUp: false },
  { symbol: "NIKKEI 225", price: "38,720.00", change: "+1.12%", isUp: true },
  { symbol: "BRENT", price: "$87.45", change: "+3.85%", isUp: true },
  { symbol: "GOLD", price: "$2,742.80", change: "+0.65%", isUp: true },
  { symbol: "BTC/USD", price: "$89,450.00", change: "+2.40%", isUp: true },
  { symbol: "USD/TRY", price: "34.38", change: "+0.15%", isUp: true },
  { symbol: "EUR/USD", price: "1.0825", change: "-0.22%", isUp: false },
];

export default function BroadcastStudioView() {
  const { setFocusedCoordinates } = useIDEStore();

  const [activeStudioIndex, setActiveStudioIndex] = useState<number>(0);
  const activeStudio: NurStudioLocation = NUR_BROADCAST_STUDIOS[activeStudioIndex] || NUR_BROADCAST_STUDIOS[0];

  const [isAmbientPlaying, setIsAmbientPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [utcTime, setUtcTime] = useState<string>("");

  // Pre-roll countdown and breaking news state
  const [preRollSeconds, setPreRollSeconds] = useState<number | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoUrl, setVideoUrl] = useState<string>("/sample-broadcast.mp4");

  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);

  // UTC clock timer
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync 3D globe camera when active studio changes
  const handleSelectStudio = (index: number) => {
    setActiveStudioIndex(index);
    const studio = NUR_BROADCAST_STUDIOS[index];
    if (studio && setFocusedCoordinates) {
      setFocusedCoordinates([studio.lat, studio.lon]);
    }
  };

  // Toggle ambient Lo-Fi music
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

  // Trigger Sonar Ping & 15-second pre-roll countdown simulation
  const triggerBreakingNewsSimulation = () => {
    broadcastThemeEngine.playBreakingNewsSonar();
    let count = 10;
    setPreRollSeconds(count);

    const interval = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        clearInterval(interval);
        setPreRollSeconds(null);
        // Start video playback with seamless cross-fade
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

  const handleVideoEnded = () => {
    setIsVideoPlaying(false);
    broadcastThemeEngine.setAnchorSpeaking(false);
  };

  return (
    <div className="relative w-screen h-screen bg-[#020408] text-slate-100 flex flex-col overflow-hidden font-sans select-none">
      {/* ── TOP BROADCAST CONTROL BAR ─────────────────────────────────────── */}
      <header className="h-12 bg-[#060b16]/95 border-b border-emerald-900/40 px-4 flex items-center justify-between z-30 backdrop-blur-md">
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
          {/* Ambient Music Toggle */}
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

          {/* Test Sonar Jingle */}
          <button
            onClick={triggerBreakingNewsSimulation}
            disabled={preRollSeconds !== null}
            className="px-2.5 py-1 text-xs font-mono rounded bg-red-900/40 hover:bg-red-800/60 border border-red-500/50 text-red-200 transition-all font-semibold disabled:opacity-40"
          >
            🚨 BREAKING SONAR
          </button>

          {/* Mute Toggle */}
          <button
            onClick={toggleMute}
            className="p-1 px-2 text-xs font-mono rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            {isMuted ? "MUTED" : "UNMUTED"}
          </button>

          {/* Return to Terminal */}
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
        {/* Left 65%: 3D Earth Globe + Telemetry */}
        <section className="flex-1 relative h-full bg-[#03060f]">
          <NurEarth3DGlobe />

          {/* Studio Selector Overlay (Bottom Left) */}
          <div className="absolute bottom-16 left-4 z-20 flex flex-wrap gap-1 max-w-xl p-2 bg-slate-950/80 border border-slate-800/80 rounded-lg backdrop-blur-md">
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

        {/* Right 35%: Studio Presenter & Video Box */}
        <aside className="w-full md:w-[420px] lg:w-[480px] h-full bg-[#050914] border-l border-emerald-900/30 flex flex-col relative z-20">
          {/* Studio Header */}
          <div className="p-3 bg-[#080d1c] border-b border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-white flex items-center space-x-1.5">
                <span>{activeStudio.flag}</span>
                <span>{activeStudio.name}</span>
              </div>
              <div className="text-[11px] font-mono text-emerald-400">
                Spiker: <span className="font-semibold text-slate-200">{activeStudio.currentAnchor}</span>
              </div>
            </div>
            <div className="text-2xl">{activeStudio.culturalSymbol}</div>
          </div>

          {/* Video & 2.5D Audio-Reactive Anchor HUD Canvas */}
          <div className="flex-1 relative flex items-center justify-center p-4 bg-gradient-to-b from-[#060c1c] to-[#02050c]">
            {/* Mandatory Regulatory Badge: EU AI Act Art. 50 Synthetic Disclosure */}
            <div className="absolute top-2 left-2 z-30 pointer-events-none">
              <span className="px-2 py-0.5 rounded bg-black/80 border border-emerald-500/50 text-[9px] font-mono font-bold text-emerald-400 tracking-wider shadow-md backdrop-blur-md">
                [AI-GENERATED BROADCAST // NUR FINANCE QUANT LABS]
              </span>
            </div>

            {/* 1. Double-Buffering Video Player */}
            <video
              ref={activeVideoRef}
              src={videoUrl}
              onEnded={handleVideoEnded}
              playsInline
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 z-10 ${
                isVideoPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />

            {/* 2. Audio-Reactive 2.5D Spiker HUD (Idle / Fallback State) */}
            <div
              className={`flex flex-col items-center justify-center space-y-4 transition-opacity duration-300 ${
                isVideoPlaying ? "opacity-0" : "opacity-100"
              }`}
            >
              {/* Concentric Audio Pulse Rings */}
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div
                  className={`absolute inset-0 rounded-full border border-emerald-500/20 transition-all ${
                    isAmbientPlaying ? "animate-ping scale-110" : ""
                  }`}
                />
                <div
                  className={`absolute inset-2 rounded-full border border-cyan-500/30 transition-all ${
                    isAmbientPlaying ? "animate-pulse" : ""
                  }`}
                />
                <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-emerald-950 via-slate-900 to-cyan-950 border-2 border-emerald-500/60 flex flex-col items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.25)] relative overflow-hidden">
                  <div className="text-3xl mb-1">{activeStudio.flag}</div>
                  <div className="text-xs font-bold text-slate-100 text-center px-2">
                    {activeStudio.currentAnchor}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                    {activeStudio.city.toUpperCase()} BUREAU
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="text-center font-mono text-xs">
                <div className="text-slate-400">
                  Status:{" "}
                  <span className="text-emerald-400 font-semibold">
                    {isAmbientPlaying ? "STANDBY • AUDIO REACTIVE" : "STANDBY"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 max-w-xs">
                  {activeStudio.description}
                </div>
              </div>
            </div>

            {/* Pre-Roll 15s Countdown Overlay */}
            {preRollSeconds !== null && (
              <div className="absolute inset-0 bg-red-950/90 border-2 border-red-500 z-20 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm animate-pulse">
                <div className="text-red-400 font-mono text-sm tracking-widest font-bold">
                  🚨 FLAŞ GELİŞME YAYINA GİRİYOR
                </div>
                <div className="text-6xl font-black font-mono text-white my-3">
                  00:{preRollSeconds < 10 ? `0${preRollSeconds}` : preRollSeconds}
                </div>
                <div className="text-xs font-mono text-red-200">
                  {activeStudio.city} Stüdyoları canlı bağlantısı kuruluyor...
                </div>
              </div>
            )}
          </div>

          {/* Desk Telemetry Footer */}
          <div className="p-3 bg-[#060a16] border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
            <span>DAILY WINDOW: {activeStudio.dailyBroadcastWindow}</span>
            <span className="text-emerald-400 font-bold">{activeStudio.language} ED.</span>
          </div>

          {/* Regulatory Disclaimer Strip (BaFin §32 KWG / MiFID II Non-Advisory) */}
          <div className="px-3 py-1 bg-black/90 border-t border-slate-800 text-[9px] font-mono text-slate-500 text-center tracking-tight">
            Keine Anlageberatung gem. § 32 KWG / BaFin. Purely algorithmic scenario simulation and quantitative telemetry.
          </div>
        </aside>
      </main>

      {/* ── BOTTOM TICKER & BREAKING NEWS BANNER ─────────────────────────── */}
      <footer className="h-14 bg-black border-t border-slate-800 z-30 flex flex-col justify-between">
        {/* Upper Red Alert Bar */}
        <div className="h-6 bg-red-950 border-b border-red-900/60 px-4 flex items-center space-x-3 text-xs font-mono overflow-hidden">
          <span className="text-red-400 font-bold flex items-center space-x-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block" />
            <span>BREAKING ALERT:</span>
          </span>
          <span className="text-red-200 truncate">
            HÜRMÜZ BOĞAZI ŞOKU BRENT PETROLÜ 87 DOLARA ÇEKTİ • G29 DİJİTAL İKİZ ALMANYA VE TÜRKİYE BASKISINI HESAPLIYOR
          </span>
        </div>

        {/* Lower Crawling Financial Ticker */}
        <div className="h-8 bg-black flex items-center overflow-x-auto whitespace-nowrap px-4 space-x-6 text-xs font-mono scrollbar-none">
          {LIVE_TICKER_FEED.map((item, idx) => (
            <div key={idx} className="flex items-center space-x-1.5 shrink-0">
              <span className="text-slate-400 font-bold">{item.symbol}</span>
              <span className="text-white">{item.price}</span>
              <span className={`font-semibold ${item.isUp ? "text-emerald-400" : "text-red-400"}`}>
                {item.change}
              </span>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}

