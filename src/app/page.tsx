"use client";

import Link from "next/link";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black">
      {/* ── LIVE STREAMING MARKET TICKER ── */}
      <div className="border-b border-white/5 bg-black/40">
        <Quantum2126Ticker />
      </div>

      {/* ── TOP NAVIGATION ── */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07090e]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-amber-500 p-0.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <div className="w-full h-full bg-[#0a0e17] rounded-[10px] flex items-center justify-center font-mono font-black text-emerald-400 text-sm">
                N
              </div>
            </div>
            <div>
              <div className="font-mono font-black tracking-wider text-white text-base">
                NUR <span className="text-emerald-400">FINANCE</span>
              </div>
              <div className="text-[9px] font-mono text-slate-400 tracking-widest uppercase">
                Quantitative Terminal Ecosystem
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-mono text-slate-300">
            <Link href="/terminal/free" className="hover:text-emerald-400 transition-colors">
              Free Terminal
            </Link>
            <Link href="/terminal/pro" className="hover:text-amber-400 transition-colors">
              Institutional Pro
            </Link>
            <Link href="#architecture" className="hover:text-white transition-colors">
              7-Pillar Architecture
            </Link>
            <Link href="#depin" className="hover:text-white transition-colors">
              DePIN Pools
            </Link>
            <Link href="/status" className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              System Status
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/terminal/free"
              className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)]"
            >
              Launch Terminal ➔
            </Link>
            <Link
              href="/terminal/pro"
              className="hidden sm:inline-flex px-4 py-2 rounded-lg text-xs font-mono font-bold bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
            >
              Pro Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section className="relative pt-20 pb-28 px-6 overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-emerald-600/15 via-amber-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            V3.0 QUANT ENGINE • BAFIN & MIFID II COMPLIANT
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
            Next-Generation <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
              Sovereign Financial Terminal
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            Institutional market intelligence, low-latency execution, multi-agent AI research swarms, and 24/7 autonomous broadcast streaming. Built for traders, quantitative funds, and sovereign allocators.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/terminal/free"
              className="px-8 py-3.5 rounded-xl font-mono text-sm font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 text-black hover:brightness-110 transition-all shadow-[0_0_30px_rgba(52,211,153,0.35)] flex items-center gap-2"
            >
              <span>Launch Free Web Terminal</span>
              <span>➔</span>
            </Link>
            <Link
              href="/terminal/pro"
              className="px-8 py-3.5 rounded-xl font-mono text-sm font-bold border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-2"
            >
              <span>Institutional Pro Desktop</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">B/R TIER</span>
            </Link>
            <Link
              href="/status"
              className="px-6 py-3.5 rounded-xl font-mono text-sm font-medium border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-all"
            >
              Live Telemetry & Status
            </Link>
          </div>
        </div>
      </section>

      {/* ── THREE-TIER TERMINAL SUITE ── */}
      <section className="py-20 border-y border-white/10 bg-[#090d16]" id="architecture">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-emerald-400">
              Complete Trading Infrastructure
            </h2>
            <p className="text-2xl sm:text-4xl font-bold text-white">
              Three Distinct Terminals. Zero Compromise.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Terminal 1 */}
            <div className="p-8 rounded-2xl border border-emerald-500/20 bg-black/40 hover:border-emerald-500/40 transition-all space-y-5">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  TIER 1 • WEB
                </span>
                <span className="text-emerald-400 text-xs font-mono font-bold">FREE ACCESS</span>
              </div>
              <h3 className="text-xl font-bold text-white">Free Web Terminal</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Instant browser-based terminal. High-speed candlestick charts, global asset monitors, news feeds, paper trading, and the AI Quant Copilot.
              </p>
              <ul className="text-xs font-mono text-slate-400 space-y-2">
                <li className="flex items-center gap-2">✓ No installation or KYC required</li>
                <li className="flex items-center gap-2">✓ Lightweight Charts v4.2+ engine</li>
                <li className="flex items-center gap-2">✓ Real-time news & sentiment analysis</li>
                <li className="flex items-center gap-2">✓ AI Quant Copilot sidebar</li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/terminal/free"
                  className="block text-center w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black transition-all"
                >
                  Open Free Terminal ➔
                </Link>
              </div>
            </div>

            {/* Terminal 2 */}
            <div className="p-8 rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 via-black/40 to-black/40 relative space-y-5 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  TIER 2 • REUTERS-GRADE
                </span>
                <span className="text-amber-400 text-xs font-mono font-bold">PROFESSIONAL</span>
              </div>
              <h3 className="text-xl font-bold text-white">Reuters-Tier Pro Web</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Engineered for equity research analysts and macro traders. SEC 10-K auto-parsing, central bank rate curves, and deep fundamental screeners.
              </p>
              <ul className="text-xs font-mono text-slate-400 space-y-2">
                <li className="flex items-center gap-2">✓ SEC EDGAR & Fed FRED API bridge</li>
                <li className="flex items-center gap-2">✓ Macro risk & yield curve telemetry</li>
                <li className="flex items-center gap-2">✓ BaFin & MiFID II compliant alerts</li>
                <li className="flex items-center gap-2">✓ High-speed WebSocket order stream</li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/terminal/pro"
                  className="block text-center w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  Access Pro Suite ➔
                </Link>
              </div>
            </div>

            {/* Terminal 3 */}
            <div className="p-8 rounded-2xl border border-white/10 bg-black/40 hover:border-white/20 transition-all space-y-5">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-white/10 text-slate-300 border border-white/20">
                  TIER 3 • BLOOMBERG-GRADE
                </span>
                <span className="text-slate-400 text-xs font-mono font-bold">DESKTOP APP</span>
              </div>
              <h3 className="text-xl font-bold text-white">Sovereign Institutional</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Electron desktop workstation. Multi-window floating canvas (FlexLayout), Level-2 book microstructure, and direct broker DMA execution.
              </p>
              <ul className="text-xs font-mono text-slate-400 space-y-2">
                <li className="flex items-center gap-2">✓ Multi-monitor dockable windows</li>
                <li className="flex items-center gap-2">✓ CCXT + Alpaca + IBKR trade gateway</li>
                <li className="flex items-center gap-2">✓ VectorBT & NautilusTrader quant core</li>
                <li className="flex items-center gap-2">✓ Local hardware accelerated render</li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/terminal/pro"
                  className="block text-center w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-all"
                >
                  Launch Desktop Station ➔
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5 REGIONAL DEPIN MINING POOLS ── */}
      <section className="py-20 px-6 max-w-7xl mx-auto space-y-12" id="depin">
        <div className="text-center space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-widest text-emerald-400">
            Decentralized Physical Infrastructure (DePIN)
          </h2>
          <p className="text-2xl sm:text-4xl font-bold text-white">
            5 Regional Compute Pools. Global Telemetry.
          </p>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Monetized through Compute-For-Access: contribute telemetry and compute power to offset terminal subscription fees via NUR Coin.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { code: "TR-NORTH", city: "Istanbul", latency: "14ms", status: "ONLINE", share: "28%" },
            { code: "EU-CENTRAL", city: "Frankfurt", latency: "22ms", status: "ONLINE", share: "25%" },
            { code: "US-EAST", city: "New York", latency: "68ms", status: "ONLINE", share: "22%" },
            { code: "APAC-SOUTH", city: "Singapore", latency: "110ms", status: "ONLINE", share: "15%" },
            { code: "GLOBAL-HUB", city: "Distributed", latency: "45ms", status: "ACTIVE", share: "10%" },
          ].map((region) => (
            <div
              key={region.code}
              className="p-5 rounded-xl border border-white/10 bg-[#090d16] hover:border-emerald-500/40 transition-all space-y-2 font-mono"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{region.code}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-xs text-slate-400">{region.city}</div>
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px]">
                <span className="text-slate-500">Latency:</span>
                <span className="text-emerald-300 font-bold">{region.latency}</span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-500">Allocation:</span>
                <span className="text-amber-300 font-bold">{region.share}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/10 bg-black/60 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs font-mono text-slate-400">
          <div>
            <span className="text-white font-bold">NUR FINANCE</span> © 2026. All sovereign IP and quantitative frameworks reserved.
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/agb" className="hover:text-white transition-colors">
              AGB
            </Link>
            <Link href="/datenschutz" className="hover:text-white transition-colors">
              Datenschutz
            </Link>
            <Link href="/impressum" className="hover:text-white transition-colors">
              Impressum
            </Link>
            <Link href="/widerruf" className="hover:text-white transition-colors">
              Widerruf
            </Link>
            <Link href="/status" className="hover:text-emerald-400 transition-colors">
              System Health
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
