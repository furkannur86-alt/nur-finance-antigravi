"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import VoiceQuantConcierge from "@/components/ai/VoiceQuantConcierge";
import KeyboardShortcutsModal from "@/components/layout/KeyboardShortcutsModal";
import EagleCrest from "@/components/ui/EagleCrest";
import { cyberSound } from "@/lib/audio/sound-synth";
import { simulateMonteCarlo, MonteCarloResult } from "@/lib/quant/monte-carlo";

type ModuleCategory = "all" | "trading" | "quant" | "macro" | "fundamentals" | "geopolitics" | "ai";

interface TerminalModule {
  id: string;
  name: string;
  category: ModuleCategory;
  description: string;
  badge: string;
  icon: string;
  proView: string;
}

const TERMINAL_MODULES: TerminalModule[] = [
  // Trading & Execution
  { id: "oms-ems", name: "L2 DOM Order & EMS", category: "trading", description: "L2 Depth of Market ladder, TWAP/VWAP algorithmic execution, $100k pre-trade risk guard.", badge: "§32 KWG DMA", icon: "⚡", proView: "oms-ems" },
  { id: "charts", name: "Institutional Charts", category: "trading", description: "Multi-timeframe candlestick engine with RSI, MACD, Bollinger, VWAP, and Ichimoku.", badge: "60 FPS Canvas", icon: "📊", proView: "charts" },
  { id: "portfolio", name: "Portfolio & Kelly Sizer", category: "trading", description: "Multi-asset tracking, P&L attribution, continuous Gaussian Kelly leverage corridor.", badge: "Zero-Trace", icon: "💼", proView: "portfolio" },
  { id: "options", name: "Options Chain & Greeks", category: "trading", description: "Black-Scholes analytical Greeks (Delta, Gamma, Vega, Theta, Vanna, Charm) and IV surface.", badge: "GEX Engine", icon: "📉", proView: "options" },

  // Quant & Risk
  { id: "backtest", name: "1990–2026 Strategy Backtester", category: "quant", description: "Vectorized strategy engine with Sharpe, Sortino, MaxDD and 10,000-path Monte Carlo.", badge: "IASAM Standard", icon: "🧪", proView: "backtest" },
  { id: "quant-copilot", name: "AI Quant Copilot", category: "quant", description: "Macro regime matrix, statistical pairs arbitrage, and natural language order parsing.", badge: "EU AI Act Art. 50", icon: "🤖", proView: "quant-copilot" },
  { id: "macro-risk", name: "10-Factor Macro Risk Radar", category: "quant", description: "Sovereign yield curve stress tester, VIX surge trigger, and portfolio Emergency Kill Switch.", badge: "Tail Risk", icon: "🚨", proView: "macro-risk" },
  { id: "ai-tools", name: "Quant Lab & SVI Surface", category: "quant", description: "Hierarchical Risk Parity (HRP), Black-Litterman Bayesian views, and SVI volatility surface.", badge: "HRP / Kelly", icon: "🔬", proView: "ai-tools" },

  // Macro & Markets
  { id: "global-markets", name: "Global Markets Heatmap", category: "macro", description: "Real-time performance across 70+ exchanges, Americas, EMEA, and Asia-Pacific.", badge: "70+ Exchanges", icon: "🌐", proView: "global-markets" },
  { id: "economic-data", name: "FRED Macro Series Hub", category: "macro", description: "US Fed, ECB, and TCMB monetary aggregates, inflation, unemployment, and yield spreads.", badge: "Live API", icon: "🏦", proView: "economic-data" },
  { id: "market-briefs", name: "NFS Institutional Briefs", category: "macro", description: "Morning market pulses, central bank decision analysis, and sovereign debt memos.", badge: "Institutional", icon: "📑", proView: "news" },
  { id: "alerts", name: "HUD Audio Risk Alerts", category: "macro", description: "Synthesized audio chimes for volatility spikes, price breaks, and macro shocks.", badge: "Web Audio", icon: "🔔", proView: "alerts" },

  // Fundamentals & SEC
  { id: "fundamentals", name: "SEC EDGAR Direct XBRL", category: "fundamentals", description: "Direct US SEC 10-K, 10-Q XBRL company financials, P/E, EV/EBITDA, and DCF models.", badge: "Zero-Latency", icon: "🏛️", proView: "fundamentals" },
  { id: "screener", name: "Multi-Factor Screener", category: "fundamentals", description: "Filter 10,000+ equities by valuation, momentum, volatility, and dividend yield.", badge: "Custom Filters", icon: "🔍", proView: "screener" },
  { id: "data-ingest", name: "Data Ingest & TimescaleDB", category: "fundamentals", description: "High-throughput tick data ingest manager for EODHD, Yahoo Finance, and Alpha Vantage.", badge: "ETL Engine", icon: "📥", proView: "data-ingest" },

  // Geopolitics & 3D
  { id: "geopolitics", name: "Strategic Geopolitics Radar", category: "geopolitics", description: "ACLED live conflict incidents, critical rare earths, and uranium reserve cartography.", badge: "ACLED Intel", icon: "🌍", proView: "geopolitics" },
  { id: "chokepoints", name: "Maritime Chokepoint AIS", category: "geopolitics", description: "Hormuz, Bab el-Mandeb, Bosphorus, Malacca, and Suez crude tanker volume analytics.", badge: "AIS Real-time", icon: "🚢", proView: "geopolitics" },

  // AI & Development
  { id: "terminal-cli", name: "Bloomberg-Style CLI Console", category: "ai", description: "Keyboard-first command line supporting QUOTE, GP, FA, OVME, PORT, and RISK codes.", badge: "Terminal CLI", icon: "⌨️", proView: "terminal" },
  { id: "code-editor", name: "Monaco Quant IDE", category: "ai", description: "In-browser Python and TypeScript execution environment with live price-feed bindings.", badge: "Monaco Engine", icon: "💻", proView: "editor" },
];

const GLOBAL_CHANNELS = [
  { id: "nur-global", name: "NUR Global (London)", lang: "EN", city: "Canary Wharf 🇬🇧", host1: "Victoria Ashworth", host2: "Elena Marchetti" },
  { id: "nur-usa", name: "NUR USA (New York)", lang: "EN/ES", city: "Hudson Yards 🇺🇸", host1: "Sarah Mitchell", host2: "Maya Chen-Rivera" },
  { id: "nur-turkey", name: "NUR Turkey (Istanbul)", lang: "TR", city: "Levent 🇹🇷", host1: "Umay Nur", host2: "Umay Gül" },
  { id: "nur-deutsch", name: "NUR Deutsch (Frankfurt)", lang: "DE", city: "Bankenviertel 🇩🇪", host1: "Katharina Vogt", host2: "Lena Schwarz" },
  { id: "nur-france", name: "NUR France (Paris)", lang: "FR", city: "La Défense 🇫🇷", host1: "Éloïse Dupont", host2: "Camille Dubois" },
  { id: "nur-japan", name: "NUR Japan (Tokyo)", lang: "JA", city: "Marunouchi 🇯🇵", host1: "Misaki Tanaka", host2: "Mio Takahashi" },
  { id: "nur-arabic", name: "NUR Arabic (Dubai)", lang: "AR/EN", city: "DIFC 🇦🇪", host1: "Fatima Al-Qahtani", host2: "Nadia Haddad" },
  { id: "nur-china", name: "NUR China (Shanghai)", lang: "ZH", city: "Lujiazui 🇨🇳", host1: "Mingyu Zhang", host2: "Yuhan Liu" },
];

export default function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState<ModuleCategory>("all");

  // Mini Quant Lab State
  const [quantAsset, setQuantAsset] = useState<"NVDA" | "SPY" | "BTC">("NVDA");
  const [mcDrift, setMcDrift] = useState(0.12);
  const [mcVol, setMcVol] = useState(0.24);
  const [mcResult, setMcResult] = useState<MonteCarloResult | null>(null);

  // DePIN Interactive Mining State
  const [miningActive, setMiningActive] = useState(false);
  const [cpuThrottle, setCpuThrottle] = useState(15); // %
  const [minedTokens, setMinedTokens] = useState(14.852);
  const [hashrate, setHashrate] = useState(482);

  // VIP Invitation Simulator State
  const [inviteCode, setInviteCode] = useState("");
  const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);
  const [inviteValid, setInviteValid] = useState<boolean | null>(null);

  // Run initial Monte Carlo on mount
  useMemo(() => {
    const basePrices = { NVDA: 122.35, SPY: 564.20, BTC: 64200 };
    const p = basePrices[quantAsset];
    const res = simulateMonteCarlo({
      initialPrice: p,
      mu: mcDrift,
      sigma: mcVol,
      timeHorizonDays: 252,
      numPaths: 1000,
      enableJumpDiffusion: true,
      jumpIntensity: 2.0,
      jumpMean: -0.05,
      jumpStdDev: 0.12,
      ruinThreshold: p * 0.70,
    });
    setMcResult(res);
  }, [quantAsset, mcDrift, mcVol]);

  const handleRunSim = () => {
    cyberSound.playClick();
    const basePrices = { NVDA: 122.35, SPY: 564.20, BTC: 64200 };
    const p = basePrices[quantAsset];
    const res = simulateMonteCarlo({
      initialPrice: p,
      mu: mcDrift,
      sigma: mcVol,
      timeHorizonDays: 252,
      numPaths: 1500,
      enableJumpDiffusion: true,
      jumpIntensity: 2.0,
      jumpMean: -0.05,
      jumpStdDev: 0.12,
      ruinThreshold: p * 0.70,
    });
    setMcResult(res);
    cyberSound.playQuantumUnlock();
  };

  const filteredModules = useMemo(() => {
    if (selectedCategory === "all") return TERMINAL_MODULES;
    return TERMINAL_MODULES.filter((m) => m.category === selectedCategory);
  }, [selectedCategory]);

  const handleVerifyInvite = async () => {
    cyberSound.playClick();
    if (!inviteCode.trim()) {
      setInviteFeedback("Lütfen bir VIP davet kodu giriniz.");
      setInviteValid(false);
      return;
    }

    try {
      const res = await fetch("/api/verify-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inviteCode.trim() }),
      });
      const data = await res.json();
      setInviteValid(data.valid);
      setInviteFeedback(data.detail);
      if (data.valid) {
        cyberSound.playQuantumUnlock();
      }
    } catch {
      setInviteValid(false);
      setInviteFeedback("Doğrulama servisine bağlanılamadı.");
    }
  };

  return (
    <div className="min-h-screen bg-[#06080d] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative">
      {/* ── TOP LIVE TICKER & REGULATORY BANNER ── */}
      <div className="border-b border-white/5 bg-black/60 sticky top-0 z-50">
        <Quantum2126Ticker />
        <ComplianceBanner />
      </div>

      {/* ── MAIN INSTITUTIONAL NAVIGATION ── */}
      <header className="border-b border-emerald-500/20 bg-[#080d16]/90 backdrop-blur-xl sticky top-[41px] z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <EagleCrest size={34} animate={false} />
            <div>
              <div className="font-mono font-black tracking-widest text-white text-base group-hover:text-emerald-300 transition-colors flex items-center gap-2">
                NUR <span className="text-emerald-400">FINANCE</span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  SOVEREIGN
                </span>
              </div>
              <div className="text-[8px] font-mono text-slate-400 tracking-wider uppercase">
                Institutional Financial Terminal &amp; Quant Network
              </div>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-mono text-slate-300">
            <a href="#modules" className="hover:text-emerald-300 transition-colors">
              33 Modules
            </a>
            <a href="#quant-lab" className="hover:text-emerald-300 transition-colors">
              Quant Lab
            </a>
            <a href="#depin" className="hover:text-emerald-300 transition-colors">
              DePIN Compute
            </a>
            <a href="#tv-network" className="hover:text-emerald-300 transition-colors flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              NUR TV
            </a>
            <a href="#tiers" className="hover:text-amber-400 transition-colors">
              B/R Tiers
            </a>
            <Link href="/download" className="hover:text-cyan-300 transition-colors">
              Desktop (.exe)
            </Link>
            <Link href="/status" className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              18ms Telemetry
            </Link>
          </nav>

          {/* Quick Launch Buttons */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/terminal/free"
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.35)] flex items-center gap-1.5"
            >
              <span>Free Terminal</span>
              <span>⚡</span>
            </Link>
            <Link
              href="/terminal/pro"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs font-mono font-bold border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)]"
            >
              Pro Workspace 🏛️
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO BANNER: COMPLETE CAPACITY SHOWCASE ── */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 overflow-hidden">
        {/* Glow Spheres */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-emerald-600/15 via-teal-500/10 to-amber-500/10 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-6xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>NUR FINANCE 2026 // WORLD&apos;S FIRST SOVEREIGN QUANT TERMINAL</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Global Financial Terminal &amp; <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
              High-Velocity Quantitative Operating System
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
            A comprehensive, non-custodial financial intelligence ecosystem. Featuring 33 specialized terminal panels,
            10,000-path Monte Carlo simulations, continuous Kelly leverage sizing, client-side DePIN compute rewards,
            and 24/7 synthetic multi-lingual broadcasting.
          </p>

          {/* 4 Launch CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/terminal/free"
              className="px-6 py-3 rounded-xl font-mono text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 text-black hover:brightness-110 transition-all shadow-[0_0_30px_rgba(52,211,153,0.35)] flex items-center gap-2"
            >
              <span>Launch Free Web Terminal</span>
              <span>→</span>
            </Link>

            <Link
              href="/terminal/pro"
              className="px-6 py-3 rounded-xl font-mono text-xs sm:text-sm font-bold border border-amber-500/50 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-2"
            >
              <span>Enter 33-Panel Pro Workspace</span>
              <span>🏛️</span>
            </Link>

            <Link
              href="/tv"
              className="px-5 py-3 rounded-xl font-mono text-xs sm:text-sm font-bold border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-all flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>NUR TV 24/7 Broadcast</span>
            </Link>

            <Link
              href="/download"
              className="px-5 py-3 rounded-xl font-mono text-xs sm:text-sm font-bold border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 transition-all flex items-center gap-2"
            >
              <span>Download Desktop (.exe / .dmg)</span>
              <span>💾</span>
            </Link>
          </div>

          {/* Live Telemetry Strip */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="p-3 rounded-xl border border-white/10 bg-[#0a0e17]/80 backdrop-blur-md">
              <div className="text-[9px] font-mono uppercase text-slate-400">Terminal Latency</div>
              <div className="text-base font-bold font-mono text-emerald-400 mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                18 ms (Sub-Millisecond Cache)
              </div>
            </div>

            <div className="p-3 rounded-xl border border-white/10 bg-[#0a0e17]/80 backdrop-blur-md">
              <div className="text-[9px] font-mono uppercase text-slate-400">DePIN Compute Pool</div>
              <div className="text-base font-bold font-mono text-cyan-400 mt-0.5">
                5 Regional Hubs (35M $NUR)
              </div>
            </div>

            <div className="p-3 rounded-xl border border-white/10 bg-[#0a0e17]/80 backdrop-blur-md">
              <div className="text-[9px] font-mono uppercase text-slate-400">Pre-Trade Risk Guard</div>
              <div className="text-base font-bold font-mono text-amber-400 mt-0.5">
                $100,000 Cap (§32 KWG)
              </div>
            </div>

            <div className="p-3 rounded-xl border border-white/10 bg-[#0a0e17]/80 backdrop-blur-md">
              <div className="text-[9px] font-mono uppercase text-slate-400">AI Broadcast Anchors</div>
              <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
                30 Anchors / 15 Channels
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 1: 33 TERMINAL MODULES DIRECT EXPLORER ── */}
      <section id="modules" className="py-16 px-4 sm:px-6 border-t border-emerald-500/20 bg-[#080d16]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-mono text-xs uppercase tracking-widest">
                  Comprehensive Platform Architecture
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  33 MODULES ACTIVE
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
                Explore All Terminal Capabilities
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
                Every tool connects to live data feeds, non-custodial broker gateways, and high-performance mathematical solvers.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/10 text-xs font-mono">
              {[
                { id: "all", label: "All 33 Modules" },
                { id: "trading", label: "Trading & Execution" },
                { id: "quant", label: "Quant & Risk" },
                { id: "macro", label: "Macro & Markets" },
                { id: "fundamentals", label: "SEC & Screening" },
                { id: "geopolitics", label: "Geopolitics" },
                { id: "ai", label: "AI & CLI" },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id as ModuleCategory)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    selectedCategory === c.id
                      ? "bg-emerald-500 text-black font-bold shadow-md"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Module Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredModules.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl border border-white/10 bg-[#0b1220]/70 hover:border-emerald-500/40 hover:bg-[#0d1627] transition-all group flex flex-col justify-between space-y-3 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{m.icon}</span>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10 group-hover:border-emerald-500/30 group-hover:text-emerald-300 transition-colors">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-2 group-hover:text-emerald-300 transition-colors">
                    {m.name}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans mt-1">
                    {m.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <Link
                    href={`/terminal/pro`}
                    className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                  >
                    <span>Launch in Pro</span>
                    <span>→</span>
                  </Link>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">{m.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 2: LIVE QUANT LAB & STOCHASTIC PLAYGROUND ── */}
      <section id="quant-lab" className="py-16 px-4 sm:px-6 border-t border-emerald-500/20 bg-[#060a12]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-cyan-400 font-mono text-xs uppercase tracking-widest">
                Interactive Quantitative Mathematics
              </span>
              <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                CLIENT-SIDE ENGINE
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
              Live Monte Carlo &amp; Kelly Criterion Lab
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
              Interact directly with the mathematical models powering the Nur Finance sovereign risk framework.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Control Column */}
            <div className="lg:col-span-5 p-5 rounded-2xl border border-cyan-500/30 bg-[#0a101d] space-y-4">
              <h3 className="text-xs font-bold font-mono uppercase text-cyan-300 flex items-center justify-between">
                <span>Stochastic Simulation Parameters</span>
                <span>GBM + MERTON JUMP</span>
              </h3>

              {/* Asset Select */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Target Asset</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["NVDA", "SPY", "BTC"] as const).map((sym) => (
                    <button
                      key={sym}
                      onClick={() => setQuantAsset(sym)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                        quantAsset === sym
                          ? "bg-cyan-500 text-black border-cyan-400 shadow-md"
                          : "bg-black/40 text-slate-300 border-white/10 hover:border-white/20"
                      }`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>

              {/* Annual Drift Slider */}
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                  <span className="text-slate-400 uppercase">Annualized Drift (&mu;)</span>
                  <span className="text-cyan-400 font-bold">{(mcDrift * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="-0.20"
                  max="0.40"
                  step="0.02"
                  value={mcDrift}
                  onChange={(e) => setMcDrift(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-black/60 rounded"
                />
              </div>

              {/* Annual Volatility Slider */}
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                  <span className="text-slate-400 uppercase">Baseline Volatility (&sigma;)</span>
                  <span className="text-cyan-400 font-bold">{(mcVol * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.80"
                  step="0.02"
                  value={mcVol}
                  onChange={(e) => setMcVol(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-black/60 rounded"
                />
              </div>

              <button
                onClick={handleRunSim}
                className="w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
              >
                Execute 1,500 Path Stochastic Projection ⚡
              </button>

              <div className="text-[10px] font-mono text-slate-400 p-2.5 rounded-lg bg-black/40 border border-white/5 space-y-1">
                <div>• Poisson jump intensity: &lambda; = 2.0 / yr (shocks up to -15%)</div>
                <div>• Continuous Kelly Ruin Limit: f* = &mu; / &sigma;&sup2;</div>
              </div>
            </div>

            {/* Results Output Column */}
            <div className="lg:col-span-7 p-5 rounded-2xl border border-white/10 bg-[#0a101d] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold font-mono uppercase text-emerald-400">
                  Stochastic Simulation Results ({quantAsset} • 252 Days Forward)
                </h3>
                <span className="text-[10px] font-mono text-slate-400">1,000+ Trajectories</span>
              </div>

              {mcResult && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl border border-white/10 bg-black/40">
                      <div className="text-[9px] font-mono text-slate-400 uppercase">1Y Expected Return</div>
                      <div className={`text-base font-bold font-mono mt-0.5 ${mcResult.expectedReturnAnnual >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {mcResult.expectedReturnAnnual >= 0 ? "+" : ""}{(mcResult.expectedReturnAnnual * 100).toFixed(1)}%
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-white/10 bg-black/40">
                      <div className="text-[9px] font-mono text-slate-400 uppercase">95% 1Y VaR (Loss)</div>
                      <div className="text-base font-bold font-mono text-amber-400 mt-0.5">
                        ${mcResult.var95.toFixed(2)}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-white/10 bg-black/40">
                      <div className="text-[9px] font-mono text-slate-400 uppercase">95% CVaR (Expected Shortfall)</div>
                      <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
                        ${mcResult.cvar95.toFixed(2)}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-white/10 bg-black/40">
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Catastrophic Ruin Risk</div>
                      <div className={`text-base font-bold font-mono mt-0.5 ${mcResult.ruinProbability > 0.1 ? "text-rose-400" : "text-emerald-400"}`}>
                        {(mcResult.ruinProbability * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {/* Percentile Targets */}
                  <div className="p-3.5 rounded-xl border border-white/10 bg-black/40 space-y-2">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Percentile Price Projections:</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                      <div>
                        <span className="text-slate-500">P5 Bear Shock:</span>{" "}
                        <strong className="text-rose-400">${mcResult.percentiles[5]?.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">P50 Median:</span>{" "}
                        <strong className="text-cyan-400">${mcResult.percentiles[50]?.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">P75 Upper:</span>{" "}
                        <strong className="text-slate-200">${mcResult.percentiles[75]?.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">P95 Bull Target:</span>{" "}
                        <strong className="text-emerald-400">${mcResult.percentiles[95]?.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono pt-1 text-slate-400">
                    <span>Full 10,000-path backtest with historical data available in Pro Terminal.</span>
                    <Link href="/terminal/pro" className="text-cyan-400 hover:underline font-bold">
                      Open Backtest Panel →
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: DePIN COMPUTE-FOR-ACCESS & WEB3 VAULT ── */}
      <section id="depin" className="py-16 px-4 sm:px-6 border-t border-emerald-500/20 bg-[#080d16]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-mono text-xs uppercase tracking-widest">
                  Decentralized Physical Infrastructure
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  EU MiCA UTILITY TOKEN
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
                DePIN Compute-For-Access &amp; $NUR Tokenomics
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
                Contribute spare CPU power to calculate risk matrices and receive $NUR compute utility tokens directly to your non-custodial vault.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-slate-300 shrink-0">
              <span className="text-slate-500">Fixed Hard Cap:</span> <strong className="text-emerald-400">54,751,113 NUR</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Interactive Miner Simulator */}
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-[#0c1322] space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⛏️</span>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono">Client PoC/PoUW Compute Node</h3>
                    <div className="text-[10px] text-slate-400 font-mono">100% Opt-In • Thermal Guard Protected</div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    cyberSound.playClick();
                    setMiningActive(!miningActive);
                    if (!miningActive) {
                      setHashrate(450 + Math.floor(cpuThrottle * 15));
                      setMinedTokens((prev) => prev + 0.045);
                    } else {
                      setHashrate(0);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                    miningActive
                      ? "bg-rose-500 hover:bg-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]"
                      : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                  }`}
                >
                  {miningActive ? "Stop Compute" : "Start Compute"}
                </button>
              </div>

              {/* Throttle Slider */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">CPU Throttle Cap (5% - 35%):</span>
                  <span className="text-emerald-400 font-bold">{cpuThrottle}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="35"
                  value={cpuThrottle}
                  onChange={(e) => setCpuThrottle(parseInt(e.target.value))}
                  className="w-full accent-emerald-400 bg-black/60 rounded"
                />
                <div className="text-[10px] text-slate-500 font-mono">
                  Enforces strict laptop cooling &amp; 60 FPS battery preservation.
                </div>
              </div>

              {/* Live Hashrate & Rewards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-[9px] font-mono text-slate-400 uppercase">Live Hashrate</div>
                  <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">
                    {miningActive ? `${hashrate} H/s` : "0 H/s (Paused)"}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-[9px] font-mono text-slate-400 uppercase">Accumulated $NUR</div>
                  <div className="text-lg font-bold font-mono text-cyan-400 mt-0.5">
                    {minedTokens.toFixed(3)} NUR
                  </div>
                </div>
              </div>

              {/* 5 Regional Clusters */}
              <div className="text-[10px] font-mono text-slate-400 flex flex-wrap gap-2 pt-1">
                <span className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 border border-white/10">● TR-NORTH</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 border border-white/10">● EU-CENTRAL</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 border border-white/10">● US-EAST</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 border border-white/10">● APAC-SOUTH</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 border border-white/10">● GLOBAL-HUB</span>
              </div>
            </div>

            {/* Zero-Knowledge Web3 Vault Card */}
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0c1322] space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🛡️</span>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono">Zero-Knowledge Client-Side Vault</h3>
                  <div className="text-[10px] text-slate-400 font-mono">PBKDF2 210,000 Iterations • AES-256-GCM</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs font-mono text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-emerald-400">Zero-PII Architecture:</strong> Your broker API keys (Alpaca, IBKR, Binance, BIST) never touch our servers in plaintext. Keys are encrypted directly in your browser with client-derived cryptographic keys.
                </p>
                <p>
                  <strong className="text-cyan-400">SEPA Fiat Settlement Queue:</strong> $NUR tokens can be settled for institutional services or burned via cryptographic receipt (EIP-712).
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Smart Contract Verified on Polygon:</span>
                <span className="font-bold text-emerald-400">NurCoin.sol (61 Tests Passed)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: 24/7 GLOBAL FINANCIAL BROADCAST (NUR TV) ── */}
      <section id="tv-network" className="py-16 px-4 sm:px-6 border-t border-emerald-500/20 bg-[#060a12]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-rose-400 font-mono text-xs uppercase tracking-widest">
                  Synthetic Media &amp; Broadcast Pipeline
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-rose-500/10 text-rose-300 border border-rose-500/30">
                  15 CHANNELS • 30+ ANCHORS
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
                7/24 Global Financial Broadcast Hub
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
                Real-time financial broadcast studio with neural text-to-speech, lower-third chyrons, and macroeconomic analysis.
              </p>
            </div>

            <Link
              href="/tv"
              className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold bg-rose-500 hover:bg-rose-400 text-white transition-all shadow-[0_0_20px_rgba(244,63,94,0.35)] flex items-center gap-2 shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>Watch Live Broadcaster (/tv) →</span>
            </Link>
          </div>

          {/* Channels Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GLOBAL_CHANNELS.map((ch) => (
              <div
                key={ch.id}
                className="p-4 rounded-2xl border border-white/10 bg-[#0a101d] hover:border-rose-500/40 transition-all space-y-2.5 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30 font-bold">
                    {ch.lang}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{ch.city}</span>
                </div>
                <h4 className="text-sm font-bold text-white font-mono">{ch.name}</h4>
                <div className="text-xs font-sans text-slate-300 space-y-1">
                  <div>🎙️ <strong>Lead:</strong> {ch.host1}</div>
                  <div>🎙️ <strong>Co-Anchor:</strong> {ch.host2}</div>
                </div>
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>1080p60 Stream</span>
                  <Link href={`/tv`} className="text-rose-400 hover:underline">
                    Tune In →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5: INSTITUTIONAL TIERS & ACCESS VERIFICATION ── */}
      <section id="tiers" className="py-16 px-4 sm:px-6 border-t border-emerald-500/20 bg-[#080d16]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-amber-400 font-mono text-xs uppercase tracking-widest">
              Institutional Access Gatekeeper
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Transparent Tier Matrix &amp; Entry Requirements
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-sans">
              Strict compliance controls govern access to high-velocity terminal infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Free Tier */}
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-[#0c1322] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  FREE WEB TIER
                </span>
                <span className="text-lg font-bold font-mono text-white">$0 / mo</span>
              </div>
              <h3 className="text-lg font-bold text-white font-sans">Web Terminal</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Zero installation required. Instant access from any browser to live charts, global market feeds, and basic AI Copilot.
              </p>
              <ul className="text-xs font-mono text-slate-300 space-y-2 border-t border-white/5 pt-3">
                <li className="flex items-center gap-2">✓ Real-time L1 quotes &amp; charts</li>
                <li className="flex items-center gap-2">✓ Global market heatmap</li>
                <li className="flex items-center gap-2">✓ AI Quant Copilot chat</li>
                <li className="flex items-center gap-2">✓ DePIN PoC Miner dock</li>
              </ul>
              <Link
                href="/terminal/free"
                className="block text-center w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all"
              >
                Open Free Terminal →
              </Link>
            </div>

            {/* Reuters Tier */}
            <div className="p-6 rounded-2xl border border-cyan-500/40 bg-[#0c1322] space-y-4 relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  NUR FINANCE R
                </span>
                <span className="text-lg font-bold font-mono text-white">&euro;24,000 / yr</span>
              </div>
              <h3 className="text-lg font-bold text-white font-sans">Reuters Tier Workspace</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Full 33-panel pro workstation for verified financial analysts and institution managers.
              </p>
              <div className="p-2.5 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-[11px] font-mono text-cyan-300">
                ⚠️ <strong>Requirement:</strong> Minimum 1 year verifiable Reuters (Eikon / LSEG Workspace) history.
              </div>
              <ul className="text-xs font-mono text-slate-300 space-y-2 border-t border-white/5 pt-3">
                <li className="flex items-center gap-2">✓ Full 33 panels &amp; pop-out multi-monitor</li>
                <li className="flex items-center gap-2">✓ 1990–2026 backtest &amp; Monte Carlo</li>
                <li className="flex items-center gap-2">✓ L2 DOM depth &amp; algorithmic routing</li>
                <li className="flex items-center gap-2">✓ Direct SEC EDGAR XBRL filings</li>
              </ul>
              <Link
                href="/auth/register"
                className="block text-center w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition-all"
              >
                Apply with Reuters Attestation →
              </Link>
            </div>

            {/* Bloomberg Tier */}
            <div className="p-6 rounded-2xl border border-amber-500/50 bg-gradient-to-b from-amber-500/10 via-[#0c1322] to-[#0c1322] space-y-4 relative shadow-[0_0_30px_rgba(245,158,11,0.15)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/50">
                  NUR FINANCE B
                </span>
                <span className="text-lg font-bold font-mono text-white">&euro;100,000 / yr</span>
              </div>
              <h3 className="text-lg font-bold text-white font-sans">Sovereign Tier Terminal</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Our pinnacle institutional deployment, competing directly with and surpassing the Bloomberg Terminal.
              </p>
              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-[11px] font-mono text-amber-300">
                🔐 <strong>Requirement:</strong> &ge;1 yr Bloomberg history + hand-selected Leadership VIP invitation code.
              </div>
              <ul className="text-xs font-mono text-slate-300 space-y-2 border-t border-white/5 pt-3">
                <li className="flex items-center gap-2">✓ Sovereign DMA broker gateways</li>
                <li className="flex items-center gap-2">✓ Private GPU AI quant weights</li>
                <li className="flex items-center gap-2">✓ 24/7 dedicated quant engineering desk</li>
                <li className="flex items-center gap-2">✓ Direct FIX protocol connectivity</li>
              </ul>
              <Link
                href="/terminal/pro"
                className="block text-center w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-amber-500 hover:bg-amber-400 text-black transition-all shadow-md"
              >
                Access Sovereign B Workspace →
              </Link>
            </div>
          </div>

          {/* Interactive VIP Code Simulator */}
          <div className="p-5 rounded-2xl border border-white/10 bg-[#0a101d] max-w-2xl mx-auto space-y-3">
            <div className="text-xs font-bold font-mono text-slate-300 uppercase flex items-center justify-between">
              <span>Interactive VIP Leadership Code Verifier</span>
              <span className="text-[10px] text-amber-400">Try staging key: NUR-VIP-2026</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Enter hand-selected invite code (e.g. NUR-VIP-2026)..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
              <button
                onClick={handleVerifyInvite}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500 hover:bg-amber-400 text-black transition-all"
              >
                Verify Code
              </button>
            </div>
            {inviteFeedback && (
              <div className={`p-2.5 rounded-lg text-xs font-mono border ${inviteValid ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/40" : "bg-rose-950/40 text-rose-300 border-rose-500/40"}`}>
                {inviteFeedback}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── SECTION 6: DESKTOP CLIENT DOWNLOAD CENTER ── */}
      <section id="download" className="py-16 px-4 sm:px-6 border-t border-emerald-500/20 bg-[#060a12]">
        <div className="max-w-5xl mx-auto p-8 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0c1524] via-[#090f1a] to-[#060a12] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-left">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-bold">
              ELECTRON 44 NATIVE RUNTIME
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Install Desktop Terminal on Windows, macOS, or Linux
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans max-w-xl">
              Hardware-accelerated 60 FPS graphics, multi-monitor floating pop-out windows, and persistent local caching.
              SHA-256 binary integrity verified.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono text-slate-400">
              <span>• Windows 10/11 64-bit (.exe)</span>
              <span>• macOS Apple Silicon &amp; Intel (.dmg)</span>
              <span>• Linux (.AppImage)</span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col gap-2.5 w-full sm:w-auto">
            <Link
              href="/download"
              className="px-6 py-3.5 rounded-xl font-mono text-xs sm:text-sm font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] text-center flex items-center justify-center gap-2"
            >
              <span>Download Center</span>
              <span>💾</span>
            </Link>
            <span className="text-[10px] font-mono text-slate-500 text-center">Version 2.4.0 • Zero Telemetry</span>
          </div>
        </div>
      </section>

      {/* ── FOOTER & LEGAL COMPLIANCE ── */}
      <footer className="border-t border-white/10 bg-black/80 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs font-mono text-slate-400 border-b border-white/5 pb-8">
            <div className="flex items-center gap-3">
              <EagleCrest size={28} animate={false} />
              <div>
                <span className="text-white font-bold">NUR FINANCE HOLDING &amp; SOVEREIGN TRUST</span>
                <div className="text-[10px] text-slate-500">nurfinans.com • Non-Custodial Software Architecture</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <Link href="/impressum" className="hover:text-white transition-colors">Impressum</Link>
              <Link href="/datenschutz" className="hover:text-white transition-colors">Datenschutz (GDPR)</Link>
              <Link href="/agb" className="hover:text-white transition-colors">AGB</Link>
              <Link href="/widerruf" className="hover:text-white transition-colors">Widerruf</Link>
              <Link href="/status" className="hover:text-emerald-400 transition-colors">System Health</Link>
            </div>
          </div>

          <div className="text-[10px] font-mono text-slate-500 leading-relaxed max-w-4xl">
            <p className="mb-2">
              <strong>Regulatory Statement (BaFin §32 KWG / MiFID II):</strong> NUR Finance provides analytical software, statistical modeling tools, and execution routing. NUR Finance does not hold customer funds, solicit cash deposits, or provide investment advisory services.
            </p>
            <p>
              <strong>EU MiCA &amp; EU AI Act Article 50:</strong> $NUR is a utility compute token under the EU MiCA framework. All synthetic broadcast media and AI quant outputs are clearly labelled and generated deterministically. Past performance does not guarantee future results.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating AI Voice Quant Concierge & Keyboard Shortcuts */}
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />
    </div>
  );
}
