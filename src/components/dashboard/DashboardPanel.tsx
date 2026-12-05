"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { cyberSound } from "@/lib/audio/sound-synth";
import EagleCrest from "@/components/ui/EagleCrest";
import ChartsPanel from "./ChartsPanel";
import NewsFeedPanel from "@/components/news/NewsFeedPanel";
import GlobeWidget from "@/components/geo/GlobeWidget";

interface WorldMarketItem {
  symbol: string;
  name: string;
  category: "INDICES" | "COMMODITIES" | "FOREX" | "CRYPTO";
  region: string;
  price: number;
  changePercent: number;
  currency: string;
}

const WORLD_MARKET_ASSETS: WorldMarketItem[] = [
  // World Indices
  { symbol: "^GSPC", name: "S&P 500 (Wall Street)", category: "INDICES", region: "US", price: 5983.25, changePercent: 0.42, currency: "USD" },
  { symbol: "^IXIC", name: "Nasdaq 100 (Tech)", category: "INDICES", region: "US", price: 19124.80, changePercent: 0.68, currency: "USD" },
  { symbol: "^DJI", name: "Dow Jones Industrial", category: "INDICES", region: "US", price: 43910.50, changePercent: 0.15, currency: "USD" },
  { symbol: "^GDAXI", name: "DAX 40 (Frankfurt)", category: "INDICES", region: "EU", price: 19448.20, changePercent: -0.22, currency: "EUR" },
  { symbol: "^FTSE", name: "FTSE 100 (London)", category: "INDICES", region: "UK", price: 8328.40, changePercent: 0.12, currency: "GBP" },
  { symbol: "^N225", name: "Nikkei 225 (Tokyo)", category: "INDICES", region: "ASIA", price: 38920.00, changePercent: 0.85, currency: "JPY" },
  { symbol: "XU100.IS", name: "Borsa Istanbul (BIST 100)", category: "INDICES", region: "TR", price: 9680.40, changePercent: 1.15, currency: "TRY" },
  { symbol: "000001.SS", name: "Shanghai Composite", category: "INDICES", region: "ASIA", price: 3345.10, changePercent: -0.34, currency: "CNY" },
  { symbol: "^HSI", name: "Hang Seng (Hong Kong)", category: "INDICES", region: "ASIA", price: 19820.50, changePercent: 0.45, currency: "HKD" },

  // Commodities
  { symbol: "BRENT", name: "Brent Crude Oil", category: "COMMODITIES", region: "GLOBAL", price: 74.85, changePercent: -0.62, currency: "USD" },
  { symbol: "XAU/USD", name: "Gold Spot / Futures", category: "COMMODITIES", region: "GLOBAL", price: 2718.50, changePercent: 0.38, currency: "USD" },
  { symbol: "XAG/USD", name: "Silver Spot", category: "COMMODITIES", region: "GLOBAL", price: 32.14, changePercent: 0.94, currency: "USD" },
  { symbol: "COPPER", name: "High Grade Copper", category: "COMMODITIES", region: "GLOBAL", price: 4.38, changePercent: -0.18, currency: "USD" },
  { symbol: "NG", name: "Natural Gas Futures", category: "COMMODITIES", region: "US", price: 2.82, changePercent: 1.45, currency: "USD" },

  // Forex
  { symbol: "EUR/USD", name: "Euro / US Dollar", category: "FOREX", region: "EU/US", price: 1.0542, changePercent: -0.12, currency: "USD" },
  { symbol: "GBP/USD", name: "British Pound / USD", category: "FOREX", region: "UK/US", price: 1.2618, changePercent: 0.08, currency: "USD" },
  { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", category: "FOREX", region: "US/JP", price: 154.20, changePercent: 0.28, currency: "JPY" },
  { symbol: "USD/TRY", name: "US Dollar / Turkish Lira", category: "FOREX", region: "US/TR", price: 34.62, changePercent: 0.05, currency: "TRY" },
  { symbol: "DXY", name: "US Dollar Index", category: "FOREX", region: "US", price: 106.85, changePercent: 0.18, currency: "PTS" },

  // Crypto
  { symbol: "BTC/USD", name: "Bitcoin (Spot)", category: "CRYPTO", region: "GLOBAL", price: 97840.00, changePercent: 2.15, currency: "USD" },
  { symbol: "ETH/USD", name: "Ethereum (Spot)", category: "CRYPTO", region: "GLOBAL", price: 3620.50, changePercent: 1.84, currency: "USD" },
  { symbol: "SOL/USD", name: "Solana (Spot)", category: "CRYPTO", region: "GLOBAL", price: 218.40, changePercent: 3.42, currency: "USD" },
];

function MiniSparkline({ positive }: { positive: boolean }) {
  return (
    <svg className="w-14 h-4" viewBox="0 0 50 16" fill="none">
      <path
        d={
          positive
            ? "M0 12 Q 10 14, 20 8 T 35 6 T 50 2"
            : "M0 3 Q 12 2, 22 8 T 38 10 T 50 14"
        }
        stroke={positive ? "#10b981" : "#ef4444"}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function DashboardPanel() {
  const { activeSymbol, setActiveSymbol, userTier, setActiveView } = useIDEStore();
  const [marketFilter, setMarketFilter] = useState<"ALL" | "INDICES" | "COMMODITIES" | "FOREX" | "CRYPTO">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [rightTab, setRightTab] = useState<"NEWS" | "DMA" | "RISK" | "GLOBE">("NEWS");
  const [time, setTime] = useState(new Date());

  // Clock tick
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = time.toLocaleTimeString("en-US", { hour12: false });
  const utcStr = time.toUTCString().slice(17, 25) + " UTC";

  const filteredAssets = useMemo(() => {
    return WORLD_MARKET_ASSETS.filter((item) => {
      const matchesCat = marketFilter === "ALL" || item.category === marketFilter;
      const matchesSearch =
        !searchQuery ||
        item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [marketFilter, searchQuery]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[#050609] select-none text-slate-200">
      {/* ── TOP INSTITUTIONAL TICKER & METRIC BAR ── */}
      <div className="h-9 px-3 border-b border-red-600/35 bg-[#08090d] flex items-center justify-between gap-3 shrink-0 z-10">
        <div className="flex items-center gap-2.5 shrink-0">
          <EagleCrest size={22} />
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black tracking-wider text-white">
              NUR <span className="text-red-500">//</span> INSTITUTIONAL DESK
            </span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/35">
              &lt;GO&gt; WORKSTATION
            </span>
          </div>
        </div>

        {/* Global Market Tape */}
        <div className="hidden lg:flex items-center gap-3 overflow-hidden text-[10px] font-mono">
          {[
            { s: "SPX", p: "5,983.25", d: "+0.42%", pos: true },
            { s: "NDX", p: "19,124.8", d: "+0.68%", pos: true },
            { s: "DAX", p: "19,448.2", d: "-0.22%", pos: false },
            { s: "N225", p: "38,920.0", d: "+0.85%", pos: true },
            { s: "BIST", p: "9,680.4", d: "+1.15%", pos: true },
            { s: "BRENT", p: "$74.85", d: "-0.62%", pos: false },
            { s: "GOLD", p: "$2,718.5", d: "+0.38%", pos: true },
            { s: "BTC", p: "$97,840", d: "+2.15%", pos: true },
          ].map((m) => (
            <button
              key={m.s}
              onClick={() => {
                cyberSound.playClick();
                setActiveSymbol(m.s);
              }}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <span className="text-slate-400 font-bold">{m.s}</span>
              <span className="text-white">{m.p}</span>
              <span className={m.pos ? "text-emerald-400" : "text-rose-400"}>
                {m.d}
              </span>
            </button>
          ))}
        </div>

        {/* Right HUD info */}
        <div className="flex items-center gap-2 font-mono text-[10px] shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            <span>{utcStr}</span>
            <span className="text-zinc-600">|</span>
            <span className="text-amber-400 font-bold">{timeStr}</span>
          </div>
          <button
            onClick={() => {
              cyberSound.playClick();
              setActiveView("research-matrix");
            }}
            className="px-2 py-0.5 rounded bg-red-600/20 text-red-200 border border-red-500/45 hover:bg-red-600/35 transition-all flex items-center gap-1 text-[10px] font-bold"
            title="Research Matrix & Zero-Hallucination Verifier [MTX]"
          >
            <span>🧪 MATRIX</span>
          </button>
          <button
            onClick={() => {
              cyberSound.playClick();
              setActiveView("dd-dossier");
            }}
            className="hidden md:flex px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25 transition-all items-center gap-1 text-[10px] font-bold"
            title="Institutional DD Dossier & Stress Lab [DD]"
          >
            <span>📑 DD</span>
          </button>
          <button
            onClick={() => {
              cyberSound.playClick();
              setActiveView("alpha-pulse");
            }}
            className="hidden xl:flex px-2 py-0.5 rounded bg-white/5 text-white border border-white/15 hover:border-amber-500/50 transition-all items-center gap-1 text-[10px] font-bold"
            title="Alpha Pulse $0 Live Desk [ALPHA]"
          >
            <span>⚡ ALPHA</span>
          </button>
          <button
            onClick={() => {
              cyberSound.playClick();
              setActiveView("geopolitics");
            }}
            className="px-2 py-0.5 rounded bg-zinc-900 text-slate-200 border border-zinc-700 hover:border-red-500/60 transition-all flex items-center gap-1 text-[10px] font-bold"
            title="Expand into full 3D Earth Geopolitical Radar (F5)"
          >
            <span>🌍 3D</span>
          </button>
        </div>
      </div>

      {/* ── 3-COLUMN INSTITUTIONAL WORKSPACE ── */}
      <div className="flex-1 grid grid-cols-12 gap-2 p-2 min-h-0 overflow-hidden">
        {/* ── COLUMN 1: WORLD STOCK EXCHANGES & GLOBAL ASSETS (3.5 / 12 ~ 29%) ── */}
        <div className="col-span-12 md:col-span-4 xl:col-span-3 flex flex-col min-h-0 rounded-lg border border-zinc-800 bg-[#090b10] overflow-hidden shadow-2xl">
          {/* Header & Tabs */}
          <div className="p-2.5 border-b border-zinc-800 bg-[#06070a] space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-black text-white tracking-wider flex items-center gap-1.5">
                <span className="text-red-500">■</span> WORLD EXCHANGES
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/35">
                {filteredAssets.length} ACTIVE
              </span>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {(["ALL", "INDICES", "COMMODITIES", "FOREX", "CRYPTO"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    cyberSound.playClick();
                    setMarketFilter(cat);
                  }}
                  className={`px-1.5 py-0.5 text-[9px] font-mono rounded transition-all ${
                    marketFilter === cat
                      ? "bg-red-600 text-white font-black shadow-sm"
                      : "bg-zinc-900 text-slate-400 hover:text-white border border-zinc-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Fast search */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticker (SPX, DAX, BRENT, BTC)..."
              className="w-full h-6 px-2 text-[10px] font-mono rounded bg-black border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Asset List Rows */}
          <div className="flex-1 overflow-y-auto divide-y divide-zinc-900 font-mono text-[11px]">
            {filteredAssets.map((asset) => {
              const isSelected = activeSymbol === asset.symbol;
              const isPos = asset.changePercent >= 0;
              return (
                <button
                  key={asset.symbol}
                  onClick={() => {
                    cyberSound.playClick();
                    setActiveSymbol(asset.symbol);
                  }}
                  className={`w-full p-2 flex items-center justify-between text-left transition-all ${
                    isSelected
                      ? "bg-red-600/15 border-l-2 border-red-500"
                      : "hover:bg-white/5"
                  }`}
                >
                  <div className="min-w-0 pr-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-xs">{asset.symbol}</span>
                      <span className="text-[8px] px-1 rounded bg-white/5 text-slate-400">
                        {asset.region}
                      </span>
                    </div>
                    <div className="text-[9px] text-slate-400 truncate max-w-[150px]">
                      {asset.name}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <MiniSparkline positive={isPos} />
                    <div className="text-right">
                      <div className="font-bold text-white text-xs">
                        {asset.price.toLocaleString("en-US", {
                          minimumFractionDigits: asset.category === "FOREX" ? 4 : 2,
                          maximumFractionDigits: asset.category === "FOREX" ? 4 : 2,
                        })}
                      </div>
                      <div
                        className={`text-[10px] font-bold ${
                          isPos ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isPos ? "+" : ""}
                        {asset.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Left Metallic Globe Widget */}
          <div className="p-2 border-t border-white/10 shrink-0 hidden lg:block">
            <GlobeWidget
              title="GLOBAL MARKETS SATELLITE"
              rotationPeriodSec={20}
              size={185}
              themeColor="#10b981"
            />
          </div>
        </div>

        {/* ── COLUMN 2: REAL-TIME INTERACTIVE LIVE CHART (5.5 / 12 ~ 46%) ── */}
        <div className="col-span-12 md:col-span-8 xl:col-span-6 flex flex-col min-h-0 rounded-lg border border-zinc-800 bg-[#090b10] overflow-hidden shadow-2xl">
          <ChartsPanel tier="PRO" />
        </div>

        {/* ── COLUMN 3: LIVE WIRE & ORDER PREPARATION / RISK (3 / 12 ~ 25%) ── */}
        <div className="col-span-12 xl:col-span-3 flex flex-col min-h-0 rounded-lg border border-zinc-800 bg-[#090b10] overflow-hidden shadow-2xl">
          {/* Top Tab Switcher */}
          <div className="h-8 px-2 border-b border-zinc-800 bg-[#06070a] flex items-center justify-between shrink-0 font-mono text-[10px]">
            <div className="flex items-center gap-1">
              {[
                { id: "NEWS" as const, label: "📰 WIRE", icon: "📰" },
                { id: "DMA" as const, label: "⚡ DMA TICKET", icon: "⚡" },
                { id: "RISK" as const, label: "🛡️ RISK", icon: "🛡️" },
                { id: "GLOBE" as const, label: "🌐 GLOBE", icon: "🌐" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    cyberSound.playClick();
                    setRightTab(tab.id);
                  }}
                  className={`px-2 py-1 rounded transition-all ${
                    rightTab === tab.id
                      ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/45"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-[9px] text-red-400 font-bold">● LIVE</span>
          </div>

          {/* Tab 1: Live Wire */}
          {rightTab === "NEWS" && (
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
              <NewsFeedPanel />
            </div>
          )}

          {/* Tab 2: Quick DMA Ticket */}
          {rightTab === "DMA" && (
            <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-black/50 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Target Instrument:</span>
                  <span className="text-amber-300 font-bold text-sm">{activeSymbol}</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Order Routing:</span>
                  <span className="text-emerald-400 font-bold">SMART DMA (Zero-Slippage)</span>
                </div>
              </div>

              {/* Position Sizing */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Allocation Size:</span>
                  <span className="text-amber-300 font-bold">Half-Kelly (7.5%)</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {["$5,000", "$25,000", "$50,000", "MAX"].map((sz) => (
                    <button
                      key={sz}
                      className="py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-bold text-slate-300"
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* DMA Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => cyberSound.playQuantumUnlock()}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                  BUY @ ASK
                </button>
                <button
                  onClick={() => cyberSound.playAlert()}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-black text-xs transition-all shadow-lg shadow-rose-500/20 active:scale-95"
                >
                  SELL @ BID
                </button>
              </div>

              <div className="text-[9px] text-slate-500 text-center leading-relaxed">
                Institutional Paper DMA Sandbox · MiFID II & BaFin Best Execution Guarantee
              </div>
            </div>
          )}

          {/* Tab 3: Systemic Risk Gauges */}
          {rightTab === "RISK" && (
            <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-black/50 border border-white/10 space-y-2">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">
                  Portfolio Quantitative Scores
                </span>
                <div className="space-y-1.5">
                  {[
                    { label: "VIX Volatility Regime", val: "14.2 (Low Vol / Long Bull)", col: "text-emerald-400" },
                    { label: "Beta vs SPX", val: "0.78 (Defensive Alpha)", col: "text-amber-300" },
                    { label: "Sharpe Ratio (3Y)", val: "1.42 (Tier-1 Institutional)", col: "text-emerald-400" },
                    { label: "Calmar Ratio", val: "2.11 (+EV Drift)", col: "text-emerald-400" },
                    { label: "Max Drawdown Exposure", val: "-8.4% (VaR 99% Capped)", col: "text-rose-400" },
                    { label: "Sortino Ratio", val: "2.84", col: "text-amber-300" },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">{item.label}</span>
                      <span className={`font-bold ${item.col}`}>{item.val}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  cyberSound.playClick();
                  setActiveView("macro-risk");
                }}
                className="w-full py-2 rounded-lg bg-red-600/20 hover:bg-red-600/35 border border-red-500/45 text-red-200 font-bold text-xs transition-all"
              >
                OPEN FULL 10-FACTOR RISK RADAR →
              </button>
            </div>
          )}

          {/* Tab 4: 3D Global Intelligence Monitor */}
          {rightTab === "GLOBE" && (
            <div className="flex-1 overflow-y-auto p-3 flex flex-col items-center justify-center">
              <GlobeWidget
                title="TOP PROFIT / MARKET DRIVERS"
                rotationSpeed={0.035}
                size={220}
                themeColor="#00c896"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
