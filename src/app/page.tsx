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
                Financial Research Terminal
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-mono text-slate-300">
            <Link href="/terminal/free" className="hover:text-emerald-400 transition-colors">
              Free Terminal
            </Link>
            <Link href="/terminal/pro" className="hover:text-amber-400 transition-colors">
              Pro Terminal
            </Link>
            <Link href="#features" className="hover:text-white transition-colors">
              Features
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
              Launch Terminal
            </Link>
            <Link
              href="/terminal/pro"
              className="hidden sm:inline-flex px-4 py-2 rounded-lg text-xs font-mono font-bold bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
            >
              Pro Terminal
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section className="relative pt-20 pb-28 px-6 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-emerald-600/15 via-amber-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            RESEARCH & TOOLS — NOT INVESTMENT ADVICE
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
            Professional <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
              Financial Research Terminal
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            Market intelligence, quantitative analysis, AI-powered research tools and real-time global data.
            Built for analysts, traders and quantitative researchers.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/terminal/free"
              className="px-8 py-3.5 rounded-xl font-mono text-sm font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 text-black hover:brightness-110 transition-all shadow-[0_0_30px_rgba(52,211,153,0.35)] flex items-center gap-2"
            >
              <span>Launch Free Terminal</span>
              <span>→</span>
            </Link>
            <Link
              href="/terminal/pro"
              className="px-8 py-3.5 rounded-xl font-mono text-sm font-bold border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-2"
            >
              <span>Pro Terminal</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 border-y border-white/10 bg-[#090d16]" id="features">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-emerald-400">
              Terminal Features
            </h2>
            <p className="text-2xl sm:text-4xl font-bold text-white">
              Research Tools That Actually Work
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 - Free */}
            <div className="p-8 rounded-2xl border border-emerald-500/20 bg-black/40 hover:border-emerald-500/40 transition-all space-y-5">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  FREE
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Web Terminal</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Browser-based terminal with interactive charts, global market data, news feeds and AI research copilot.
              </p>
              <ul className="text-xs font-mono text-slate-400 space-y-2">
                <li className="flex items-center gap-2">✓ No installation required</li>
                <li className="flex items-center gap-2">✓ Real-time market data</li>
                <li className="flex items-center gap-2">✓ AI Quant Copilot</li>
                <li className="flex items-center gap-2">✓ News & sentiment analysis</li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/terminal/free"
                  className="block text-center w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black transition-all"
                >
                  Open Free Terminal →
                </Link>
              </div>
            </div>

            {/* Feature 2 - Pro */}
            <div className="p-8 rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 via-black/40 to-black/40 relative space-y-5 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  PRO
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Pro Terminal</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Full-featured research workstation with backtesting, OMS/EMS, macro risk analysis, screeners and quantitative models.
              </p>
              <ul className="text-xs font-mono text-slate-400 space-y-2">
                <li className="flex items-center gap-2">✓ Strategy backtesting engine</li>
                <li className="flex items-center gap-2">✓ OMS / EMS order management</li>
                <li className="flex items-center gap-2">✓ Macro risk & economic data</li>
                <li className="flex items-center gap-2">✓ Options chain & Greeks</li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/terminal/pro"
                  className="block text-center w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  Open Pro Terminal →
                </Link>
              </div>
            </div>

            {/* Feature 3 - Data */}
            <div className="p-8 rounded-2xl border border-white/10 bg-black/40 hover:border-white/20 transition-all space-y-5">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-white/10 text-slate-300 border border-white/20">
                  DATA
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Global Coverage</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                World indices, commodities, forex, crypto. FRED macro data, company fundamentals, geopolitical risk monitoring.
              </p>
              <ul className="text-xs font-mono text-slate-400 space-y-2">
                <li className="flex items-center gap-2">✓ 70+ exchanges, 60+ countries</li>
                <li className="flex items-center gap-2">✓ FRED macroeconomic series</li>
                <li className="flex items-center gap-2">✓ Company fundamentals & filings</li>
                <li className="flex items-center gap-2">✓ Geopolitical risk data</li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/terminal/pro"
                  className="block text-center w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-all"
                >
                  Explore Data →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DISCLAIMER ── */}
      <section className="py-8 px-6 bg-[#090d16] border-b border-white/5">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs text-slate-500 font-mono leading-relaxed">
            Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung.
            All data is provided for informational purposes only and does not constitute financial advice.
          </p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/10 bg-black/60 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs font-mono text-slate-400">
          <div>
            <span className="text-white font-bold">NUR FINANCE</span> © 2026. All rights reserved.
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
              System Status
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
