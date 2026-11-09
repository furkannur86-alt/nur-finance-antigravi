"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";

interface AvatarHost {
  id: string;
  name: string;
  title: string;
  location: string;
  desk: string;
  image: string;
  status: "ON_AIR" | "PREPARING" | "STANDBY";
  currentTopic: string;
}

const AVATAR_HOSTS: AvatarHost[] = [
  {
    id: "elena",
    name: "Elena Vance",
    title: "Chief Global Macro Strategist",
    location: "London / Zurich",
    desk: "FX & Central Bank Rates Desk",
    image: "/assets/characters/host-elena.png",
    status: "ON_AIR",
    currentTopic: "Federal Reserve & ECB Policy Divergence: Yield Curve Inversion Impact",
  },
  {
    id: "marcus",
    name: "Marcus Sterling",
    title: "Senior Quantitative Asset Lead",
    location: "New York / Wall Street",
    desk: "US Equities & High-Beta Tech Desk",
    image: "/assets/characters/host-marcus.png",
    status: "PREPARING",
    currentTopic: "Semiconductor Sector Valuations & S&P 500 Gamma Squeeze Models",
  },
  {
    id: "camille",
    name: "Camille Dubois",
    title: "Head of Commodities & Energy Intelligence",
    location: "Paris / Geneva",
    desk: "Energy & Precious Metals Desk",
    image: "/assets/characters/host-camille.png",
    status: "STANDBY",
    currentTopic: "Brent Crude Backwardation & Strategic Mineral Reserve Flows",
  },
  {
    id: "defne",
    name: "Defne Yılmaz",
    title: "Emerging Markets & Eurasia Desk Chief",
    location: "Istanbul / Frankfurt",
    desk: "BIST100 & Eastern Europe Liquidity",
    image: "/assets/characters/host-defne.png",
    status: "STANDBY",
    currentTopic: "Eurasia Trade Corridors & BIST100 Banking Sector Inflows",
  },
];

export default function NurTVPage() {
  const [activeHost, setActiveHost] = useState<AvatarHost>(AVATAR_HOSTS[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeSegment, setActiveSegment] = useState<"LIVE" | "ARCHIVE" | "STUDIO">("LIVE");
  const [viewerCount, setViewerCount] = useState(14820);

  useEffect(() => {
    const interval = setInterval(() => {
      setViewerCount((prev) => prev + Math.floor((Math.random() - 0.48) * 15));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#06080d] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black flex flex-col">
      {/* ── TICKER TAPE ── */}
      <div className="shrink-0 border-b border-white/5">
        <Quantum2126Ticker />
      </div>

      {/* ── HEADER ── */}
      <header className="h-14 border-b border-white/10 bg-[#090d16]/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-amber-500 p-0.5 shadow-[0_0_15px_rgba(239,68,68,0.4)]">
              <div className="w-full h-full bg-[#0a0e17] rounded-[6px] flex items-center justify-center font-mono font-black text-red-400 text-xs">
                TV
              </div>
            </div>
            <span className="font-mono font-black tracking-wider text-white">
              NUR <span className="text-red-500">TV</span> // 24/7 BROADCAST
            </span>
          </Link>
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] font-mono font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
            LIVE ON AIR
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs font-mono">
          <div className="hidden sm:flex items-center gap-2 text-slate-400">
            <span>Global Viewers:</span>
            <span className="text-emerald-400 font-bold">{viewerCount.toLocaleString()}</span>
          </div>
          <Link href="/terminal/free" className="text-slate-400 hover:text-white transition-colors">
            Free Terminal
          </Link>
          <Link href="/download" className="px-3 py-1.5 rounded-lg font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20">
            Download Desktop Pro
          </Link>
        </div>
      </header>

      {/* ── BROADCAST STUDIO WORKSPACE ── */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Main Video Stage */}
        <div className="flex-1 flex flex-col bg-black relative p-4 lg:p-6 overflow-auto">
          <div className="flex-1 rounded-2xl border border-white/10 bg-[#090c14] relative overflow-hidden flex flex-col justify-between shadow-2xl min-h-[420px]">
            {/* Upper Stream Bar */}
            <div className="p-4 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-mono font-bold tracking-wider">
                  NUR NEWSWIRE HD
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {activeHost.location} // Studio A
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Resolution: 1080p60 • NVENC Stream Active
              </div>
            </div>

            {/* Avatar Host Visual Stage */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full overflow-hidden border-2 border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                <img
                  src={activeHost.image}
                  alt={activeHost.name}
                  className="w-full h-full object-cover brightness-105 contrast-105"
                  onError={(e) => {
                    // Fallback to placeholder avatar if image path fails
                    (e.target as HTMLImageElement).src = "/assets/characters/host-elena.png";
                  }}
                />
                {/* Voice Wave Animation Glow */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/40">
                  <span className="w-1 h-3 bg-emerald-400 animate-[bounce_1s_infinite_100ms]" />
                  <span className="w-1 h-5 bg-emerald-400 animate-[bounce_1s_infinite_200ms]" />
                  <span className="w-1 h-2 bg-emerald-400 animate-[bounce_1s_infinite_300ms]" />
                  <span className="w-1 h-6 bg-emerald-400 animate-[bounce_1s_infinite_400ms]" />
                  <span className="w-1 h-4 bg-emerald-400 animate-[bounce_1s_infinite_250ms]" />
                  <span className="text-[10px] font-mono font-bold text-emerald-300 ml-1.5">VOICE SYNTH ACTIVE</span>
                </div>
              </div>
            </div>

            {/* Lower-Third Dynamic Financial Crawler */}
            <div className="p-4 z-10 bg-gradient-to-t from-black/95 via-black/80 to-transparent space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                    {activeHost.desk}
                  </div>
                  <div className="text-lg font-bold text-white flex items-center gap-2">
                    {activeHost.name}
                    <span className="text-xs font-normal text-slate-400">({activeHost.title})</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/10 hover:bg-white/20 text-white border border-white/10"
                  >
                    {isPlaying ? "❚❚ Mute Audio" : "▶ Unmute Stream"}
                  </button>
                </div>
              </div>

              {/* Breaking Headline Banner */}
              <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/40 flex items-center gap-3">
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-mono font-bold text-[9px] shrink-0">
                  BREAKING
                </span>
                <span className="text-xs font-medium text-slate-100 truncate">
                  {activeHost.currentTopic}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Host & News Desk Selector */}
        <aside className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#090d16] p-4 lg:p-6 space-y-6 shrink-0 overflow-auto">
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
              Anchor Roster (30 Institutional Hosts)
            </h3>
            <div className="space-y-2.5">
              {AVATAR_HOSTS.map((host) => (
                <div
                  key={host.id}
                  onClick={() => setActiveHost(host)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                    activeHost.id === host.id
                      ? "border-emerald-500/80 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                      : "border-white/5 bg-black/40 hover:border-white/20"
                  }`}
                >
                  <img
                    src={host.image}
                    alt={host.name}
                    className="w-12 h-12 rounded-full object-cover border border-white/10"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/assets/characters/host-elena.png";
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white truncate">{host.name}</span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                          host.status === "ON_AIR"
                            ? "bg-red-500/20 text-red-300 font-bold border border-red-500/30"
                            : "bg-white/5 text-slate-400"
                        }`}
                      >
                        {host.status}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{host.title}</div>
                    <div className="text-[9px] text-emerald-400/80 font-mono mt-0.5">{host.location}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Broadcast Pipeline Controls */}
          <div className="p-4 rounded-xl border border-white/10 bg-black/40 space-y-3 font-mono text-xs">
            <div className="text-amber-400 font-bold uppercase text-[11px]">
              ⚙️ Pipeline Architecture
            </div>
            <div className="space-y-1.5 text-slate-400 text-[10px]">
              <div className="flex justify-between">
                <span>Audio Engine:</span>
                <span className="text-slate-200">Edge-TTS & Piper Neural</span>
              </div>
              <div className="flex justify-between">
                <span>Lip-Sync Synthesis:</span>
                <span className="text-slate-200">MuseTalk 30 FPS VAE</span>
              </div>
              <div className="flex justify-between">
                <span>Lower-Third Composition:</span>
                <span className="text-slate-200">Remotion React Canvas</span>
              </div>
              <div className="flex justify-between">
                <span>Output Destination:</span>
                <span className="text-emerald-400">YouTube Live RTMP</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

