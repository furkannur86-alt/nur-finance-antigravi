"use client";

import React, { useState, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import EagleCrest from "@/components/ui/EagleCrest";
import GlobeWidget from "@/components/geo/GlobeWidget";
import NurChart from "@/components/chart/NurChart";
import type { GlobeHeadline } from "@/components/geo/MetallicGlobe";

type NewsCategory = "ALL" | "MACRO" | "EQUITIES" | "BIST" | "ENERGY" | "CRYPTO" | "GEOPOLITICS";

interface BroadcastChannel {
  id: string;
  lang: string;
  flag: string;
  name: string;
  desk: string;
  youtubeId: string;
  status: "LIVE" | "STANDBY";
  viewers: string;
}

interface SocialVideoItem {
  id: string;
  title: string;
  platform: "YouTube" | "X / Twitter" | "Instagram" | "TikTok";
  youtubeId: string;
  duration: string;
  publishedAt: string;
  views: string;
  ticker: string;
}

interface FinancialNewsItem {
  id: string;
  title: string;
  summary: string;
  category: Exclude<NewsCategory, "ALL">;
  sources: string[];
  trendingOn: ("Reuters" | "Bloomberg" | "Investing" | "StockTwits" | "X" | "Facebook")[];
  socialPublished: ("X" | "YouTube" | "Instagram" | "TikTok")[];
  ticker: string;
  priceChange: string;
  isPositive: boolean;
  location: string;
  lat: number;
  lon: number;
  timestamp: string;
  impact: "CRITICAL" | "HIGH" | "MEDIUM";
}

const BROADCAST_CHANNELS: BroadcastChannel[] = [
  { id: "en-global", lang: "EN", flag: "🌐", name: "NUR TV Global", desk: "New York & London Desk", youtubeId: "jfKfPfyJRdk", status: "LIVE", viewers: "14.2K" },
  { id: "tr-ist", lang: "TR", flag: "🇹🇷", name: "NUR Finans TV", desk: "İstanbul & BIST Stüdyosu", youtubeId: "5qap5aO4i9A", status: "LIVE", viewers: "8.9K" },
  { id: "de-fra", lang: "DE", flag: "🇩🇪", name: "NUR Finanz DE", desk: "Frankfurt DAX Desk", youtubeId: "DWcJFNfaw9c", status: "LIVE", viewers: "4.1K" },
  { id: "ar-dxb", lang: "AR", flag: "🇦🇪", name: "NUR Arabia", desk: "Dubai DIFC & Energy", youtubeId: "21X5lGlDOfg", status: "LIVE", viewers: "5.7K" },
  { id: "zh-sha", lang: "ZH", flag: "🇨🇳", name: "NUR Asia", desk: "Shanghai & Hong Kong", youtubeId: "86YLFOog4GM", status: "LIVE", viewers: "6.4K" },
  { id: "jp-tyo", lang: "JP", flag: "🇯🇵", name: "NUR Tokyo", desk: "Nikkei & FX Desk", youtubeId: "n61ULEU7CO0", status: "LIVE", viewers: "3.8K" },
];

const SOCIAL_VIDEOS: SocialVideoItem[] = [
  { id: "sv-1", title: "NVIDIA Blackwell Supply Surge & AI Capex Outlook", platform: "YouTube", youtubeId: "jfKfPfyJRdk", duration: "04:18", publishedAt: "24m ago", views: "42.1K", ticker: "NVDA" },
  { id: "sv-2", title: "Strait of Hormuz Tanker Telemetry & Brent Crude Shock", platform: "X / Twitter", youtubeId: "21X5lGlDOfg", duration: "02:45", publishedAt: "1h ago", views: "118.4K", ticker: "BRENT" },
  { id: "sv-3", title: "BIST 100 Foreign Inflows: THYAO & Banking Breakout", platform: "YouTube", youtubeId: "5qap5aO4i9A", duration: "06:12", publishedAt: "2h ago", views: "31.8K", ticker: "THYAO" },
  { id: "sv-4", title: "Federal Reserve Dot Plot: 2027 Terminal Rate Deep Dive", platform: "Instagram", youtubeId: "DWcJFNfaw9c", duration: "01:30", publishedAt: "3h ago", views: "64.2K", ticker: "EUR/USD" },
  { id: "sv-5", title: "Bitcoin Institutional ETF Inflows Break Weekly Record", platform: "TikTok", youtubeId: "86YLFOog4GM", duration: "01:15", publishedAt: "5h ago", views: "95.0K", ticker: "BTC/USD" },
];

const NEWS_DATABASE: FinancialNewsItem[] = [
  {
    id: "nw-1",
    title: "Strait of Hormuz Maritime Escort Alert Triggers Brent Crude Backwardation Spike",
    summary: "Multi-spectral thermal anomalies and naval escort advisories along the northern separation lane prompt energy desks to reprice short-term supply risk.",
    category: "ENERGY",
    sources: ["Reuters", "Bloomberg", "ICE London"],
    trendingOn: ["Reuters", "Bloomberg", "X", "StockTwits"],
    socialPublished: ["X", "YouTube", "Instagram"],
    ticker: "BRENT",
    priceChange: "+2.45%",
    isPositive: true,
    location: "Strait of Hormuz",
    lat: 26.56,
    lon: 56.25,
    timestamp: "4m ago",
    impact: "CRITICAL",
  },
  {
    id: "nw-2",
    title: "NVIDIA & TSMC Fab Capacity Expansion Accelerates AI Infrastructure Margins",
    summary: "Institutional order flow surges across semiconductor supply chains following confirmed wafer allocation upgrades in Hsinchu and Arizona.",
    category: "EQUITIES",
    sources: ["Bloomberg", "Investing.com", "StockTwits"],
    trendingOn: ["Bloomberg", "StockTwits", "X", "Investing"],
    socialPublished: ["X", "YouTube", "TikTok"],
    ticker: "NVDA",
    priceChange: "+3.85%",
    isPositive: true,
    location: "Santa Clara / Hsinchu",
    lat: 37.37,
    lon: -121.96,
    timestamp: "12m ago",
    impact: "HIGH",
  },
  {
    id: "nw-3",
    title: "Borsa Istanbul Foreign Institutional Liquidity Hits 6-Month High Led by Aviation",
    summary: "Cross-border emerging market funds increase overweight exposure to Turkish blue-chips and aviation carriers ahead of Q4 passenger yield disclosures.",
    category: "BIST",
    sources: ["Reuters", "KAP", "Investing.com"],
    trendingOn: ["Investing", "X", "Facebook"],
    socialPublished: ["X", "YouTube", "Instagram"],
    ticker: "THYAO",
    priceChange: "+2.15%",
    isPositive: true,
    location: "Istanbul Financial Center",
    lat: 41.008,
    lon: 28.978,
    timestamp: "28m ago",
    impact: "HIGH",
  },
  {
    id: "nw-4",
    title: "Federal Reserve Minutes Signal Data-Dependent Terminal Rate Calibration",
    summary: "FOMC governors emphasize balanced employment and core PCE trajectories while US 10Y Treasury yields consolidate near 4.41%.",
    category: "MACRO",
    sources: ["Bloomberg", "Reuters", "FedWatch"],
    trendingOn: ["Reuters", "Bloomberg", "X", "Investing"],
    socialPublished: ["X", "YouTube"],
    ticker: "EUR/USD",
    priceChange: "-0.22%",
    isPositive: false,
    location: "Washington DC",
    lat: 38.895,
    lon: -77.036,
    timestamp: "45m ago",
    impact: "CRITICAL",
  },
  {
    id: "nw-5",
    title: "Bitcoin Spot ETF Net Inflows Cross $1.2B Weekly Threshold on Sovereign Interest",
    summary: "Custodial cold-storage inflows and CME futures open interest climb as macro allocators hedge fiat duration risk.",
    category: "CRYPTO",
    sources: ["Bloomberg", "StockTwits", "X"],
    trendingOn: ["StockTwits", "X", "Facebook", "Investing"],
    socialPublished: ["X", "YouTube", "TikTok", "Instagram"],
    ticker: "BTC/USD",
    priceChange: "+4.12%",
    isPositive: true,
    location: "New York / Zurich",
    lat: 40.712,
    lon: -74.006,
    timestamp: "1h ago",
    impact: "HIGH",
  },
  {
    id: "nw-6",
    title: "European Central Bank & Frankfurt Quant Desks Assess Industrial Grid Resilience",
    summary: "Cyber and energy corridor telemetry across Central Europe drives defensive capital rotation into gold and European infrastructure.",
    category: "GEOPOLITICS",
    sources: ["Reuters", "ECB", "Bloomberg"],
    trendingOn: ["Reuters", "Bloomberg", "X"],
    socialPublished: ["X", "YouTube"],
    ticker: "XAU/USD",
    priceChange: "+0.84%",
    isPositive: true,
    location: "Frankfurt am Main",
    lat: 50.11,
    lon: 8.68,
    timestamp: "2h ago",
    impact: "MEDIUM",
  },
];

export default function MediaLibraryPanel() {
  const { setActiveSymbol } = useIDEStore();
  const [selectedChannel, setSelectedChannel] = useState<BroadcastChannel>(BROADCAST_CHANNELS[0]);
  const [activeVideo, setActiveVideo] = useState<SocialVideoItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNews, setSelectedNews] = useState<FinancialNewsItem>(NEWS_DATABASE[0]);

  const filteredNews = useMemo(() => {
    return NEWS_DATABASE.filter((item) => {
      const catMatch = selectedCategory === "ALL" || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.ticker.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [selectedCategory, searchQuery]);

  const activeYoutubeId = activeVideo ? activeVideo.youtubeId : selectedChannel.youtubeId;

  const globeHeadlines: GlobeHeadline[] = useMemo(
    () =>
      NEWS_DATABASE.map((n) => ({
        title: n.title,
        source: n.sources[0] || "NUR Wire",
        impact: n.impact,
        location: n.location,
        lat: n.lat,
        lon: n.lon,
      })),
    []
  );

  const handleNewsClick = (item: FinancialNewsItem) => {
    setSelectedNews(item);
    setActiveSymbol(item.ticker);
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#050811] text-slate-100 overflow-hidden select-none">
      {/* ── TOP HEADER & MULTILINGUAL LIVE BROADCAST DESK SWITCHER ── */}
      <div className="px-4 py-2.5 border-b border-slate-800 bg-[#070b14] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <EagleCrest size={28} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-black tracking-wider text-white">
                NUR FINANCIAL MEDIA NETWORK
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[9px] font-mono font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                LIVE BROADCAST
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400">
              Global Financial Television · Multi-Source Trend Aggregator (Reuters / Bloomberg / Investing / X / StockTwits)
            </p>
          </div>
        </div>

        {/* Language / Regional Channel Selector */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {BROADCAST_CHANNELS.map((ch) => {
            const isActive = !activeVideo && selectedChannel.id === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => {
                  setActiveVideo(null);
                  setSelectedChannel(ch);
                }}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition-all border flex items-center gap-1.5 ${
                  isActive
                    ? "bg-rose-500/20 text-white border-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.2)]"
                    : "bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white hover:border-slate-600"
                }`}
              >
                <span>{ch.flag}</span>
                <span>{ch.lang}</span>
                <span className="text-[8px] text-emerald-400">● {ch.viewers}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── MAIN WORKSPACE SPLIT: LEFT (BROADCAST + ARCHIVE) | RIGHT (WIRE + CHART + AUTO-SAT GLOBE) ── */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* LEFT COLUMN (7/12): LIVE TV PLAYER + YOUTUBE/SOCIAL STRIP + SEARCHABLE NEWS DATABASE */}
        <div className="lg:col-span-7 flex flex-col min-h-0 border-r border-slate-800/80 overflow-y-auto p-3 space-y-3">
          {/* Live Broadcast Video Player */}
          <div className="rounded-xl border border-slate-800 bg-black overflow-hidden shadow-2xl shrink-0">
            <div className="px-3 py-1.5 bg-[#0a0f1a] border-b border-slate-800 flex items-center justify-between text-[10px] font-mono">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold text-[9px]">
                  {activeVideo ? activeVideo.platform.toUpperCase() : "ON AIR"}
                </span>
                <span className="text-slate-200 font-bold truncate max-w-[360px]">
                  {activeVideo ? activeVideo.title : `${selectedChannel.name} — ${selectedChannel.desk}`}
                </span>
              </div>
              {activeVideo && (
                <button
                  onClick={() => setActiveVideo(null)}
                  className="text-rose-400 hover:underline font-bold"
                >
                  ← Return to Live Broadcast
                </button>
              )}
            </div>

            <div className="relative w-full aspect-video max-h-[290px] bg-black">
              <iframe
                title="NUR Financial Broadcast Stream"
                src={`https://www.youtube.com/embed/${activeYoutubeId}?autoplay=0&rel=0&modestbranding=1`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>

          {/* Bottom Strip: Recently Published YouTube & Social Media Videos */}
          <div className="shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                📺 Latest YouTube & Social Media Financial Broadcasts (Click to Play)
              </span>
              <span className="text-[9px] font-mono text-emerald-400">
                Auto-Synced to X · YouTube · IG · TikTok
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SOCIAL_VIDEOS.map((vid) => {
                const isSelected = activeVideo?.id === vid.id;
                return (
                  <button
                    key={vid.id}
                    onClick={() => {
                      setActiveVideo(vid);
                      setActiveSymbol(vid.ticker);
                    }}
                    className={`text-left p-2 rounded-lg border transition-all flex flex-col justify-between min-h-[76px] ${
                      isSelected
                        ? "bg-rose-500/15 border-rose-500/60"
                        : "bg-[#090e1a] border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[8px] font-mono mb-1">
                      <span className="px-1 py-0.2 rounded bg-slate-800 text-cyan-300 font-bold">
                        {vid.platform}
                      </span>
                      <span className="text-slate-500">{vid.duration}</span>
                    </div>
                    <div className="text-[10px] font-semibold text-slate-200 line-clamp-2 leading-tight">
                      {vid.title}
                    </div>
                    <div className="flex items-center justify-between text-[8px] font-mono text-slate-400 mt-1 pt-1 border-t border-slate-800/60">
                      <span className="text-emerald-400 font-bold">${vid.ticker}</span>
                      <span>{vid.views} views</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categorical & Searchable Financial News / Social Archive */}
          <div className="flex-1 flex flex-col min-h-[260px] rounded-xl border border-slate-800 bg-[#080d18] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono font-bold text-[#d4af37]">
                🗄️ CATEGORICAL NEWS & SOCIAL TREND DATABASE
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search archive (Hormuz, NVDA, Fed, BIST)..."
                className="px-2.5 py-1 rounded bg-black/70 border border-slate-700 text-[11px] font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-56"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1">
              {(["ALL", "MACRO", "EQUITIES", "BIST", "ENERGY", "CRYPTO", "GEOPOLITICS"] as NewsCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold transition-all border ${
                    selectedCategory === cat
                      ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50"
                      : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* News Cards */}
            <div className="space-y-2 overflow-y-auto pr-1">
              {filteredNews.map((item) => {
                const isSelected = selectedNews.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleNewsClick(item)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/50"
                        : "bg-black/40 border-slate-800/80 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-mono mb-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-amber-300 font-bold">
                          {item.category}
                        </span>
                        <span className="text-slate-400">📍 {item.location}</span>
                        <span className="text-slate-500">· {item.timestamp}</span>
                      </div>
                      <span
                        className={`font-bold ${
                          item.isPositive ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        ${item.ticker} {item.priceChange}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                      {item.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-1.5 border-t border-slate-800/60 text-[8px] font-mono">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500">TRENDING:</span>
                        {item.trendingOn.map((src) => (
                          <span key={src} className="px-1 py-0.2 rounded bg-slate-900 border border-slate-700 text-slate-300">
                            {src}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-emerald-500">POSTED:</span>
                        {item.socialPublished.map((soc) => (
                          <span key={soc} className="px-1 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                            ✓ {soc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5/12): AUTO-ZOOMING 3D GLOBE + SATELLITE IMAGERY + SYNCHRONIZED LIVE CHART */}
        <div className="lg:col-span-5 flex flex-col min-h-0 bg-[#060911] p-3 space-y-3 overflow-y-auto">
          {/* 3D Globe & Automatic Satellite Telemetry Lock */}
          <GlobeWidget
            title="GEO-NEWS SATELLITE TARGETING"
            headlines={globeHeadlines}
            rotationSpeed={0.035}
            size={185}
            themeColor="#00c896"
            targetCoords={{
              lat: selectedNews.lat,
              lon: selectedNews.lon,
              label: selectedNews.location,
            }}
            autoSatellite={true}
          />

          {/* Synchronized Live Institutional Chart */}
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3 flex flex-col space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">
                  LIVE CHART SYNC · ${selectedNews.ticker}
                </span>
                <div className="text-[9px] font-mono text-slate-400 truncate max-w-[260px]">
                  Triggered by: {selectedNews.title}
                </div>
              </div>
              <span
                className={`text-xs font-mono font-black ${
                  selectedNews.isPositive ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {selectedNews.priceChange}
              </span>
            </div>

            <NurChart
              symbol={selectedNews.ticker}
              interval="15m"
              height={190}
              compact={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
