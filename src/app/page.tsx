"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import VoiceQuantConcierge from "@/components/ai/VoiceQuantConcierge";
import KeyboardShortcutsModal from "@/components/layout/KeyboardShortcutsModal";
import EagleCrest from "@/components/ui/EagleCrest";
import { cyberSound } from "@/lib/audio/sound-synth";
import { simulateMonteCarlo, MonteCarloResult } from "@/lib/quant/monte-carlo";

type ModuleCategory = "all" | "trading" | "quant" | "macro" | "fundamentals" | "geopolitics" | "ai" | "pillars";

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
  { id: "global-markets", name: "Global Markets Heatmap", category: "macro", description: "Real-time performance across 70+ exchanges, Americas, EMEA, and Asia-Pacific.", badge: "70+ Exchanges", icon: "🌍", proView: "global-markets" },
  { id: "economic-data", name: "FRED Macro Series Hub", category: "macro", description: "US Fed, ECB, and TCMB monetary aggregates, inflation, unemployment, and yield spreads.", badge: "Live API", icon: "🏦", proView: "economic-data" },
  { id: "market-briefs", name: "NFS Institutional Briefs", category: "macro", description: "Morning market pulses, central bank decision analysis, and sovereign debt memos.", badge: "Institutional", icon: "📰", proView: "news" },
  { id: "alerts", name: "HUD Audio Risk Alerts", category: "macro", description: "Synthesized audio chimes for volatility spikes, price breaks, and macro shocks.", badge: "Web Audio", icon: "🔔", proView: "alerts" },

  // Fundamentals & SEC
  { id: "fundamentals", name: "SEC EDGAR Direct XBRL", category: "fundamentals", description: "Direct US SEC 10-K, 10-Q XBRL company financials, P/E, EV/EBITDA, and DCF models.", badge: "Zero-Latency", icon: "🏛️", proView: "fundamentals" },
  { id: "screener", name: "Multi-Factor Screener", category: "fundamentals", description: "Filter 10,000+ equities by valuation, momentum, volatility, and dividend yield.", badge: "Custom Filters", icon: "🔍", proView: "screener" },
  { id: "data-ingest", name: "Data Ingest & TimescaleDB", category: "fundamentals", description: "High-throughput tick data ingest manager for EODHD, Yahoo Finance, and Alpha Vantage.", badge: "ETL Engine", icon: "📥", proView: "data-ingest" },

  // Geopolitics & 3D
  { id: "geopolitics", name: "Strategic Geopolitics Radar", category: "geopolitics", description: "ACLED live conflict incidents, critical rare earths, and uranium reserve cartography.", badge: "ACLED Intel", icon: "🌐", proView: "geopolitics" },
  { id: "chokepoints", name: "Maritime Chokepoint AIS", category: "geopolitics", description: "Hormuz, Bab el-Mandeb, Bosphorus, Malacca, and Suez crude tanker volume analytics.", badge: "AIS Real-time", icon: "🚢", proView: "geopolitics" },

  // AI & Development
  { id: "terminal-cli", name: "Bloomberg-Style CLI Console", category: "ai", description: "Keyboard-first command line supporting QUOTE, GP, FA, OVME, PORT, and RISK codes.", badge: "Terminal CLI", icon: "⌨️", proView: "terminal" },
  { id: "code-editor", name: "Monaco Quant IDE", category: "ai", description: "In-browser Python and TypeScript execution environment with live price-feed bindings.", badge: "Monaco Engine", icon: "💻", proView: "editor" },
  { id: "swarm-telemetry", name: "AI Swarm Telemetry", category: "ai", description: "Autonomous subagent conductor, live execution queues, and token cost telemetry.", badge: "4 Subagents", icon: "🧠", proView: "swarm" },

  // Holding Pillars
  { id: "tatar-finans", name: "Tatar Finans (+EV Engine)", category: "pillars", description: "Mathematical expected value E[X] vs speculative gambling conversion simulator.", badge: "+EV Alpha", icon: "⚖️", proView: "ai-tools" },
  { id: "nur-comm-pro", name: "NUR Comm Pro Treasury", category: "pillars", description: "Executive virtual Wall Street studio and unified overnight cash-flow arbitrage inbox.", badge: "Executive", icon: "🏢", proView: "dashboard" },
  { id: "ghost-vault", name: "GhostVault Nuclear Sandbox", category: "pillars", description: "Zero-trace RAM-only isolation, 15s compound interest cost gates, and data wipe.", badge: "Zero-Trace", icon: "🛡️", proView: "portfolio" },
];

const GLOBAL_CHANNELS = [
  { id: "nur-global", name: "NUR Global (London)", lang: "EN", city: "Canary Wharf 🇬🇧", host1: "Victoria Ashworth", host2: "Elena Marchetti" },
  { id: "nur-usa", name: "NUR USA (New York)", lang: "EN/ES", city: "Hudson Yards 🇺🇸", host1: "Sarah Mitchell", host2: "Maya Chen-Rivera" },
  { id: "nur-turkey", name: "NUR Türkiye (İstanbul)", lang: "TR", city: "Maslak Plaza 🇹🇷", host1: "Elif Nur", host2: "Alp Doğan" },
  { id: "nur-dach", name: "NUR DACH (Frankfurt)", lang: "DE", city: "Taunusanlage 🇩🇪", host1: "Klaus Weber", host2: "Greta Lindemann" },
  { id: "nur-france", name: "NUR France (Paris)", lang: "FR", city: "La Défense 🇫🇷", host1: "Camille Laurent", host2: "Julien Moreau" },
  { id: "nur-japan", name: "NUR Japan (Tokyo)", lang: "JA", city: "Otemachi 🇯🇵", host1: "Kenji Sato", host2: "Aoi Takahashi" },
  { id: "nur-mena", name: "NUR MENA (Dubai)", lang: "AR/EN", city: "DIFC Gate 🇦🇪", host1: "Tariq Al-Mansoor", host2: "Layla Haddad" },
  { id: "nur-china", name: "NUR China (Shanghai)", lang: "ZH", city: "Lujiazui 🇨🇳", host1: "Wei Zhang", host2: "Lin Zhao" },
];

interface MarketTickerItem {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  high52w: string;
  low52w: string;
  volume: string;
  category: "indices" | "forex" | "commodities" | "crypto" | "turkey";
}

const MARKET_OVERVIEW: MarketTickerItem[] = [
  // World Indices
  { symbol: "SPX", name: "S&P 500 Index", price: "5,842.10", change: "+0.84%", isPositive: true, high52w: "5,878.50", low52w: "4,682.10", volume: "2.4B", category: "indices" },
  { symbol: "NDX", name: "NASDAQ 100", price: "20,410.50", change: "+1.12%", isPositive: true, high52w: "20,690.00", low52w: "15,720.00", volume: "4.1B", category: "indices" },
  { symbol: "DAX", name: "Frankfurt DAX 40", price: "19,240.80", change: "+0.45%", isPositive: true, high52w: "19,490.20", low52w: "15,830.40", volume: "740M", category: "indices" },
  { symbol: "FTSE", name: "FTSE 100 London", price: "8,270.40", change: "-0.22%", isPositive: false, high52w: "8,445.80", low52w: "7,380.10", volume: "620M", category: "indices" },
  { symbol: "N225", name: "Nikkei 225 Tokyo", price: "39,480.00", change: "+1.35%", isPositive: true, high52w: "42,426.00", low52w: "31,800.00", volume: "1.8B", category: "indices" },
  { symbol: "XU100", name: "BIST 100 İstanbul", price: "9,140.20", change: "+1.45%", isPositive: true, high52w: "11,252.00", low52w: "7,400.50", volume: "92B ₺", category: "indices" },

  // Forex & Yields
  { symbol: "EUR/USD", name: "Euro / US Dollar", price: "1.0842", change: "-0.18%", isPositive: false, high52w: "1.1214", low52w: "1.0450", volume: "$420B", category: "forex" },
  { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", price: "152.65", change: "+0.32%", isPositive: true, high52w: "161.95", low52w: "140.25", volume: "$380B", category: "forex" },
  { symbol: "GBP/USD", name: "British Pound / USD", price: "1.2980", change: "+0.15%", isPositive: true, high52w: "1.3430", low52w: "1.2040", volume: "$210B", category: "forex" },
  { symbol: "USD/TRY", name: "US Dollar / Turkish Lira", price: "34.285", change: "+0.08%", isPositive: true, high52w: "34.500", low52w: "28.500", volume: "$18B", category: "forex" },
  { symbol: "US10Y", name: "US 10-Year Benchmark Yield", price: "4.442%", change: "+0.030%", isPositive: false, high52w: "4.990%", low52w: "3.620%", volume: "$1.2T", category: "forex" },

  // Commodities
  { symbol: "BRENT", name: "Brent Crude Oil", price: "$78.45", change: "+1.40%", isPositive: true, high52w: "$92.40", low52w: "$68.70", volume: "1.1M bbl", category: "commodities" },
  { symbol: "WTI", name: "WTI Light Sweet Crude", price: "$74.80", change: "+1.25%", isPositive: true, high52w: "$87.60", low52w: "$65.20", volume: "1.4M bbl", category: "commodities" },
  { symbol: "XAU", name: "Gold Spot / USD", price: "$2,785.40", change: "+0.62%", isPositive: true, high52w: "$2,790.10", low52w: "$1,980.50", volume: "$95B", category: "commodities" },
  { symbol: "XAG", name: "Silver Spot / USD", price: "$33.85", change: "+1.85%", isPositive: true, high52w: "$34.80", low52w: "$21.90", volume: "$18B", category: "commodities" },
  { symbol: "U3O8", name: "Uranium Yellowcake Spot", price: "$82.50", change: "+0.95%", isPositive: true, high52w: "$106.00", low52w: "$65.00", volume: "450k lbs", category: "commodities" },

  // Crypto
  { symbol: "BTC", name: "Bitcoin Core", price: "$91,480.00", change: "+4.82%", isPositive: true, high52w: "$93,500.00", low52w: "$38,500.00", volume: "$48B", category: "crypto" },
  { symbol: "ETH", name: "Ethereum Network", price: "$3,180.40", change: "+3.20%", isPositive: true, high52w: "$4,090.00", low52w: "$2,150.00", volume: "$22B", category: "crypto" },
  { symbol: "SOL", name: "Solana High-TPS", price: "$214.50", change: "+5.10%", isPositive: true, high52w: "$225.00", low52w: "$54.00", volume: "$8.4B", category: "crypto" },
  { symbol: "NUR", name: "NUR Sovereign Token", price: "€0.1000", change: "+15.20%", isPositive: true, high52w: "€0.1000", low52w: "€0.0800", volume: "54.7M Cap", category: "crypto" },

  // Turkey TCMB & KAP
  { symbol: "TCMB-REPO", name: "TCMB 1-Hafta Politika Faizi", price: "%50.00", change: "0.00%", isPositive: true, high52w: "%50.00", low52w: "%35.00", volume: "Resmi", category: "turkey" },
  { symbol: "CPI-TUR", name: "TÜFE Yıllık Enflasyon", price: "%48.58", change: "-0.80%", isPositive: true, high52w: "%75.45", low52w: "%48.58", volume: "TÜİK", category: "turkey" },
  { symbol: "THYAO", name: "Türk Hava Yolları A.O.", price: "282.50 ₺", change: "+2.15%", isPositive: true, high52w: "330.00 ₺", low52w: "220.00 ₺", volume: "4.8B ₺", category: "turkey" },
  { symbol: "TUPRS", name: "Tüpraş Rafinerileri", price: "148.20 ₺", change: "+1.60%", isPositive: true, high52w: "192.00 ₺", low52w: "135.00 ₺", volume: "3.2B ₺", category: "turkey" },
];

export default function LandingPage() {
  const [activeCategory, setActiveCategory] = useState<ModuleCategory>("all");
  const [activeMarketTab, setActiveMarketTab] = useState<"indices" | "forex" | "commodities" | "crypto" | "turkey">("indices");
  const [activeHeroTab, setActiveHeroTab] = useState<"terminal" | "broadcast" | "quant" | "depin">("terminal");

  // Interactive Live Quant Simulator state
  const [simMu, setSimMu] = useState<number>(0.08);
  const [simSigma, setSimSigma] = useState<number>(0.22);
  const [simJumpIntensity, setSimJumpIntensity] = useState<number>(0.15);
  const [simInitialPrice, setSimInitialPrice] = useState<number>(100);

  // DePIN Interactive Miner Simulator state
  const [cpuThrottle, setCpuThrottle] = useState<number>(15);
  const [minerActive, setMinerActive] = useState<boolean>(true);
  const [minedTokens, setMinedTokens] = useState<number>(14.28);

  // VIP Verification state
  const [inviteCode, setInviteCode] = useState<string>("NUR-VIP-2026");
  const [inviteResult, setInviteResult] = useState<{ status: "idle" | "loading" | "valid" | "invalid"; message: string }>({
    status: "idle",
    message: "",
  });

  // Run real in-browser Monte Carlo calculation using pure quant engine
  const mcResult: MonteCarloResult = useMemo(() => {
    return simulateMonteCarlo({
      initialPrice: simInitialPrice,
      mu: simMu,
      sigma: simSigma,
      timeHorizonDays: 252,
      numPaths: 1000,
      jumpIntensity: simJumpIntensity,
      jumpMean: -0.02,
      jumpStdDev: 0.05,
      seed: 42,
    });
  }, [simInitialPrice, simMu, simSigma, simJumpIntensity]);

  // Compute live Kelly criterion fraction
  const kellyCorridor = useMemo(() => {
    const winRate = 0.56;
    const avgWin = 0.045;
    const avgLoss = 0.035;
    const fullKelly = (winRate * avgWin - (1 - winRate) * avgLoss) / (avgWin * avgLoss);
    const halfKelly = fullKelly * 0.5;
    return {
      fullKellyPercent: Math.max(0, Math.min(100, fullKelly * 10)),
      halfKellyPercent: Math.max(0, Math.min(50, halfKelly * 10)),
    };
  }, []);

  // DePIN Mining ticker simulation
  useEffect(() => {
    if (!minerActive) return;
    const interval = setInterval(() => {
      const increment = (cpuThrottle / 100) * 0.015;
      setMinedTokens((prev) => Number((prev + increment).toFixed(4)));
    }, 2000);
    return () => clearInterval(interval);
  }, [minerActive, cpuThrottle]);

  const verifyCode = async () => {
    cyberSound.playClick();
    setInviteResult({ status: "loading", message: "Verifying cryptographic signature with Sovereign Hub..." });
    try {
      const res = await fetch("/api/verify-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inviteCode }),
      });
      const data = await res.json();
      if (data.valid) {
        cyberSound.playQuantumUnlock();
        setInviteResult({
          status: "valid",
          message: `ACCESS GRANTED: ${data.tier || "Tier B Sovereign"} entitlement activated under SHA-256 seal.`,
        });
      } else {
        cyberSound.playAlert();
        setInviteResult({
          status: "invalid",
          message: data.reason || "Verification rejected: Invalid cryptographic invitation token.",
        });
      }
    } catch {
      cyberSound.playAlert();
      setInviteResult({ status: "invalid", message: "Hub connection failed. Please retry." });
    }
  };

  const filteredModules = useMemo(() => {
    if (activeCategory === "all") return TERMINAL_MODULES;
    return TERMINAL_MODULES.filter((m) => m.category === activeCategory);
  }, [activeCategory]);

  const filteredMarkets = useMemo(() => {
    return MARKET_OVERVIEW.filter((m) => m.category === activeMarketTab);
  }, [activeMarketTab]);

  return (
    <div className="min-h-screen bg-[#07090e] text-[#e8eaf0] font-sans selection:bg-[#00c896]/30 selection:text-[#00c896] relative overflow-x-hidden">
      {/* Topmost Regulatory Banner */}
      <ComplianceBanner />

      {/* Real-Time Market Ticker Ribbon with Clocks & Sparklines */}
      <Quantum2126Ticker />

      {/* Floating Voice Quant Concierge & Shortcuts */}
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />

      {/* Global Executive Header */}
      <header className="sticky top-0 z-40 bg-[#07090e]/90 backdrop-blur-md border-b border-[#181c28]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Identity */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <EagleCrest size={34} />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-wider text-base sm:text-lg text-white group-hover:text-[#00d4ff] transition-colors">
                  NUR FINANCE
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#00c896]/15 text-[#00c896] border border-[#00c896]/30">
                  SOVEREIGN
                </span>
              </div>
              <span className="text-[10px] tracking-widest text-[#7a8090] font-mono">
                BLOOMBERG & REUTERS CLASS TERMINAL
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-[#8e97a8]">
            <a href="#markets" className="hover:text-white transition-colors">Markets</a>
            <a href="#modules" className="hover:text-white transition-colors">33 Modules</a>
            <a href="#quant-lab" className="hover:text-white transition-colors">Quant Lab</a>
            <a href="#depin" className="hover:text-white transition-colors">DePIN Compute</a>
            <a href="#tv-network" className="hover:text-white transition-colors">24/7 TV</a>
            <a href="#tiers" className="hover:text-white transition-colors">Tiers & Pricing</a>
            <a href="#download" className="hover:text-white transition-colors">Desktop App</a>
          </nav>

          {/* Quick Action CTAs */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/terminal/free"
              onClick={() => cyberSound.playClick()}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#121622] hover:bg-[#1a2030] text-[#00d4ff] border border-[#00d4ff]/30 transition-all hover:scale-105"
            >
              Free Web Terminal
            </Link>

            <Link
              href="/terminal/pro"
              onClick={() => cyberSound.playClick()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-[#f5a623] to-[#e69512] text-black shadow-[0_0_15px_rgba(245,166,35,0.35)] hover:shadow-[0_0_20px_rgba(245,166,35,0.6)] transition-all hover:scale-105"
            >
              <span>Pro Workspace</span>
              <span className="text-[10px] bg-black/20 px-1 py-0.2 rounded font-mono">33 Panels</span>
            </Link>

            <Link
              href="/auth/login"
              className="p-1.5 text-xs text-[#7a8090] hover:text-white transition-colors"
              title="Kurumsal Giriş"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="space-y-20 pb-20">
        {/* ========================================================================= */}
        {/* HERO SECTION WITH INTERACTIVE 4-MODE CONSOLE                             */}
        {/* ========================================================================= */}
        <section className="relative pt-12 pb-16 px-4 sm:px-6 max-w-7xl mx-auto">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-gradient-to-br from-[#00d4ff]/10 via-[#00c896]/10 to-transparent blur-[120px] pointer-events-none" />

          <div className="text-center max-w-4xl mx-auto space-y-6 relative z-10">
            {/* Live Operational Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121622]/90 border border-[#1e2436] text-[11px] font-mono text-[#00c896] backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#00c896] animate-pulse" />
              <span>BaFin §32 KWG Non-Custodial Architecture • 18ms DMA Route Active</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              The Sovereign Financial Terminal &{" "}
              <span className="bg-gradient-to-r from-[#00d4ff] via-[#00c896] to-[#f5a623] bg-clip-text text-transparent">
                24/7 Media Empire
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#9aa2b1] max-w-3xl mx-auto leading-relaxed">
              Institutional DMA execution across Interactive Brokers, OANDA, and Borsa İstanbul. 10,000-path stochastic Monte Carlo risk models, autonomous AI swarm conductors, and 24/7 global financial television — accessible in your browser or native desktop.
            </p>

            {/* Core Action Button Group */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/terminal/free"
                onClick={() => cyberSound.playClick()}
                className="px-5 py-3 rounded-xl text-sm font-bold bg-[#00c896] hover:bg-[#00b084] text-black shadow-[0_0_20px_rgba(0,200,150,0.3)] transition-all hover:scale-105 flex items-center gap-2"
              >
                <span>Launch Free Web Terminal</span>
                <span className="text-xs bg-black/20 px-1.5 py-0.5 rounded font-mono">Instant</span>
              </Link>

              <Link
                href="/terminal/pro"
                onClick={() => cyberSound.playClick()}
                className="px-5 py-3 rounded-xl text-sm font-bold bg-[#141926] hover:bg-[#1c2336] text-[#00d4ff] border border-[#00d4ff]/40 shadow-[0_0_15px_rgba(0,212,255,0.15)] transition-all hover:scale-105 flex items-center gap-2"
              >
                <span>Pro Workspace</span>
                <span className="text-xs bg-[#00d4ff]/20 px-1.5 py-0.5 rounded font-mono">33 Panels</span>
              </Link>

              <Link
                href="/tv"
                onClick={() => cyberSound.playClick()}
                className="px-5 py-3 rounded-xl text-sm font-bold bg-[#141926] hover:bg-[#1c2336] text-[#f5a623] border border-[#f5a623]/40 transition-all hover:scale-105 flex items-center gap-2"
              >
                <span>24/7 Live TV</span>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              </Link>

              <Link
                href="/download"
                onClick={() => cyberSound.playClick()}
                className="px-5 py-3 rounded-xl text-sm font-bold bg-[#121622] hover:bg-[#181d2a] text-[#8e97a8] hover:text-white border border-[#252d40] transition-all hover:scale-105"
              >
                Desktop App (.exe / .dmg)
              </Link>
            </div>

            {/* Telemetry Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 max-w-3xl mx-auto text-left font-mono">
              <div className="bg-[#0e121c] border border-[#1b2233] rounded-lg p-3">
                <span className="text-[10px] text-[#6b7280] uppercase tracking-wider block">DMA Execution</span>
                <span className="text-sm sm:text-base font-bold text-[#00c896]">18 ms Latency</span>
              </div>
              <div className="bg-[#0e121c] border border-[#1b2233] rounded-lg p-3">
                <span className="text-[10px] text-[#6b7280] uppercase tracking-wider block">DePIN Compute</span>
                <span className="text-sm sm:text-base font-bold text-[#00d4ff]">5 Global Hubs</span>
              </div>
              <div className="bg-[#0e121c] border border-[#1b2233] rounded-lg p-3">
                <span className="text-[10px] text-[#6b7280] uppercase tracking-wider block">Pre-Trade Risk</span>
                <span className="text-sm sm:text-base font-bold text-[#f5a623]">$100k Single Cap</span>
              </div>
              <div className="bg-[#0e121c] border border-[#1b2233] rounded-lg p-3">
                <span className="text-[10px] text-[#6b7280] uppercase tracking-wider block">AI TV Anchors</span>
                <span className="text-sm sm:text-base font-bold text-white">30+ Live 24/7</span>
              </div>
            </div>
          </div>

          {/* Interactive 4-Mode Hero Showcase Box */}
          <div className="mt-12 bg-[#0c101a] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden relative">
            {/* Showcase Tab Header */}
            <div className="flex items-center justify-between border-b border-[#1b2234] bg-[#090c14] px-4 py-2.5 overflow-x-auto text-xs font-mono">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
                <span className="ml-2 text-slate-400 font-semibold text-[11px]">NUR Sovereign Console Preview</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => { cyberSound.playClick(); setActiveHeroTab("terminal"); }}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeHeroTab === "terminal" ? "bg-[#00d4ff] text-black font-bold shadow-sm" : "text-[#7a8090] hover:text-white"
                  }`}
                >
                  ⚡ Pro Workspace
                </button>
                <button
                  onClick={() => { cyberSound.playClick(); setActiveHeroTab("broadcast"); }}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeHeroTab === "broadcast" ? "bg-[#f5a623] text-black font-bold shadow-sm" : "text-[#7a8090] hover:text-white"
                  }`}
                >
                  📺 24/7 Live TV
                </button>
                <button
                  onClick={() => { cyberSound.playClick(); setActiveHeroTab("quant"); }}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeHeroTab === "quant" ? "bg-[#00c896] text-black font-bold shadow-sm" : "text-[#7a8090] hover:text-white"
                  }`}
                >
                  🧪 Quant Lab
                </button>
                <button
                  onClick={() => { cyberSound.playClick(); setActiveHeroTab("depin"); }}
                  className={`px-3 py-1 rounded-md transition-all ${
                    activeHeroTab === "depin" ? "bg-[#a78bfa] text-black font-bold shadow-sm" : "text-[#7a8090] hover:text-white"
                  }`}
                >
                  ⛏️ DePIN Miner
                </button>
              </div>
            </div>

            {/* Tab 1: Terminal Workspace Live Preview */}
            {activeHeroTab === "terminal" && (
              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-white text-base">NVDA • NVIDIA Corp</span>
                      <span className="text-[#00c896] font-mono font-bold">$142.50 (+3.42%)</span>
                    </div>
                    <span className="font-mono text-[#7a8090]">VWAP: $141.20 • Vol: 42.8M</span>
                  </div>

                  {/* Candlestick Visualization Preview */}
                  <div className="h-56 bg-[#07090e] rounded-xl border border-[#181d2a] p-3 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#6b7280]">
                      <span>60 FPS Hardware Rendered Candlesticks</span>
                      <span className="text-[#00c896]">RSI(14): 58.4 • MACD: Bullish Divergence</span>
                    </div>

                    <div className="flex items-end justify-between h-36 px-2 gap-1.5">
                      {[
                        { o: 40, h: 65, l: 30, c: 55, pos: true },
                        { o: 55, h: 70, l: 45, c: 68, pos: true },
                        { o: 68, h: 80, l: 60, c: 62, pos: false },
                        { o: 62, h: 75, l: 50, c: 74, pos: true },
                        { o: 74, h: 90, l: 68, c: 88, pos: true },
                        { o: 88, h: 95, l: 80, c: 84, pos: false },
                        { o: 84, h: 105, l: 78, c: 102, pos: true },
                        { o: 102, h: 120, l: 95, c: 118, pos: true },
                        { o: 118, h: 130, l: 110, c: 125, pos: true },
                        { o: 125, h: 145, l: 120, c: 142, pos: true },
                      ].map((bar, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                          <div
                            className={`w-0.5 ${bar.pos ? "bg-[#00c896]" : "bg-[#ff4d6a]"}`}
                            style={{ height: `${bar.h - bar.l}%` }}
                          />
                          <div
                            className={`w-full max-w-[14px] rounded-sm ${bar.pos ? "bg-[#00c896]" : "bg-[#ff4d6a]"}`}
                            style={{ height: `${Math.max(4, Math.abs(bar.c - bar.o))}%` }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-[#7a8090] border-t border-[#181d2a] pt-1">
                      <span>09:30</span>
                      <span>11:00</span>
                      <span>13:00</span>
                      <span>15:00</span>
                      <span>16:00 CLOSE</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#8e97a8]">Multi-Broker Smart Order Router: IBKR, OANDA, Matriks IQ & BtcTurk</span>
                    <Link href="/terminal/pro" className="text-[#00d4ff] hover:underline font-bold flex items-center gap-1">
                      Open in 33-Panel Pro Terminal →
                    </Link>
                  </div>
                </div>

                {/* Right: Simulated L2 Order Book & Pre-Trade Ticket */}
                <div className="bg-[#080b12] rounded-xl border border-[#181d2a] p-4 flex flex-col justify-between font-mono text-xs">
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-[#181d2a]">
                      <span className="font-bold text-white">L2 Depth Ladder</span>
                      <span className="text-[10px] text-[#00c896]">SPREAD: $0.02</span>
                    </div>
                    <div className="space-y-1.5 mt-3 text-[11px]">
                      <div className="flex justify-between text-[#ff4d6a]">
                        <span>142.54</span>
                        <span>4,200</span>
                        <span className="text-[10px] text-[#6b7280]">ASK</span>
                      </div>
                      <div className="flex justify-between text-[#ff4d6a]">
                        <span>142.52</span>
                        <span>2,850</span>
                        <span className="text-[10px] text-[#6b7280]">ASK</span>
                      </div>
                      <div className="py-1 text-center font-bold text-white bg-[#10141e] rounded my-1 border border-[#1e2436]">
                        MID $142.50
                      </div>
                      <div className="flex justify-between text-[#00c896]">
                        <span>142.48</span>
                        <span>3,400</span>
                        <span className="text-[10px] text-[#6b7280]">BID</span>
                      </div>
                      <div className="flex justify-between text-[#00c896]">
                        <span>142.46</span>
                        <span>5,120</span>
                        <span className="text-[10px] text-[#6b7280]">BID</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#181d2a] space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-[#7a8090]">
                      <span>Order Type: TWAP / Slice</span>
                      <span>Risk: $100k Guard</span>
                    </div>
                    <button
                      onClick={() => { cyberSound.playQuantumUnlock(); alert("Simulation: Order transmitted to paper router."); }}
                      className="w-full py-2 rounded-lg bg-[#00c896] hover:bg-[#00b084] text-black font-bold text-xs transition-colors"
                    >
                      Transmit Buy 100 NVDA (Paper DMA)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: 24/7 Live Financial TV Studio Preview */}
            {activeHeroTab === "broadcast" && (
              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-[#1e2538] flex flex-col justify-between p-4">
                    {/* Live Stream Overlay Tags */}
                    <div className="flex items-center justify-between z-10">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold text-[10px] tracking-wider animate-pulse">
                          LIVE 24/7
                        </span>
                        <span className="text-xs font-bold text-white drop-shadow">NUR GLOBAL CANARY WHARF</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono text-[#00d4ff] border border-[#00d4ff]/30">
                        EU AI ACT ART. 50 COMPLIANT
                      </span>
                    </div>

                    {/* Simulated Live Audio Spectrum Visualizer */}
                    <div className="flex items-end justify-center gap-1 h-24 my-auto">
                      {[30, 45, 60, 85, 95, 70, 50, 40, 65, 80, 100, 75, 55, 35, 60, 90, 80, 45].map((h, i) => (
                        <div
                          key={i}
                          className="w-2 rounded-t bg-gradient-to-t from-[#00d4ff] to-[#00c896] transition-all duration-300"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>

                    {/* Lower Third Ticker Bar */}
                    <div className="z-10 bg-black/85 backdrop-blur-md p-2.5 rounded-lg border border-white/10 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[#f5a623] font-bold block text-[10px]">BREAKING FINANCIAL WIRE</span>
                        <span className="text-white font-semibold">ECB signals potential 25 bps rate calibration as services inflation moderates</span>
                      </div>
                      <Link href="/tv" className="px-3 py-1 rounded bg-[#f5a623] text-black font-bold text-xs shrink-0 ml-4 hover:scale-105 transition-all">
                        Watch Live TV →
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="bg-[#080b12] rounded-xl border border-[#181d2a] p-4 flex flex-col justify-between text-xs">
                  <div>
                    <h3 className="font-bold text-white text-sm">Active Studio Anchors</h3>
                    <p className="text-[11px] text-[#7a8090] mt-1">Synthetic media with Edge TTS Neural HD and real-time lip-sync visemes.</p>
                    <div className="space-y-3 mt-4">
                      <div className="p-2.5 rounded-lg bg-[#0e121c] border border-[#1a2030] flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-900 flex items-center justify-center font-bold text-cyan-300">EV</div>
                        <div>
                          <span className="font-bold text-white block">Elena Vance</span>
                          <span className="text-[10px] text-[#8e97a8]">Chief Macro Strategist • Canary Wharf</span>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#0e121c] border border-[#1a2030] flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-900 flex items-center justify-center font-bold text-amber-300">MS</div>
                        <div>
                          <span className="font-bold text-white block">Marcus Sterling</span>
                          <span className="text-[10px] text-[#8e97a8]">Derivatives & Quant Desk • Hudson Yards</span>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#0e121c] border border-[#1a2030] flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-900 flex items-center justify-center font-bold text-emerald-300">EN</div>
                        <div>
                          <span className="font-bold text-white block">Elif Nur</span>
                          <span className="text-[10px] text-[#8e97a8]">Borsa İstanbul & Regional Desk • Maslak</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link href="/tv" className="mt-4 w-full py-2 rounded-lg bg-[#141926] hover:bg-[#1a2030] text-[#f5a623] border border-[#f5a623]/30 text-center font-bold">
                    Explore All 15 Global Channels
                  </Link>
                </div>
              </div>
            )}

            {/* Tab 3: Interactive Quant Lab & Monte Carlo Simulator */}
            {activeHeroTab === "quant" && (
              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-sm block">Merton Jump-Diffusion & GARCH(1,1) Stochastic Engine</span>
                      <span className="text-[10px] text-[#7a8090]">1,000 paths calculated in-browser • Pure TypeScript math engine</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#00c896]/20 text-[#00c896] text-[10px] font-bold border border-[#00c896]/40">
                      CALCULATED LIVE
                    </span>
                  </div>

                  {/* Quantitative Trajectory Chart */}
                  <div className="h-52 bg-[#07090e] rounded-xl border border-[#181d2a] p-4 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#6b7280]">Terminal Price Distribution (P5 → P95)</span>
                      <span className="text-white font-bold">Mean Terminal: ${mcResult.meanTerminalPrice.toFixed(2)}</span>
                    </div>

                    {/* SVG Curve Plot */}
                    <svg className="w-full h-32 overflow-visible" viewBox="0 0 500 120">
                      {/* P5 Worst Case */}
                      <path d="M 0 60 Q 250 80 500 110" fill="none" stroke="#ff4d6a" strokeWidth="2" strokeDasharray="3,3" />
                      {/* Mean Path */}
                      <path d="M 0 60 Q 250 50 500 35" fill="none" stroke="#00d4ff" strokeWidth="2.5" />
                      {/* P95 Bullish Path */}
                      <path d="M 0 60 Q 250 30 500 10" fill="none" stroke="#00c896" strokeWidth="2" strokeDasharray="3,3" />
                    </svg>

                    <div className="flex items-center justify-between text-[10px] text-[#7a8090] border-t border-[#181d2a] pt-1.5">
                      <span className="text-[#ff4d6a]">P5 (Stress): ${mcResult.percentiles[5]?.toFixed(2) ?? "N/A"}</span>
                      <span className="text-[#00d4ff]">Median: ${mcResult.medianTerminalPrice.toFixed(2)}</span>
                      <span className="text-[#00c896]">P95 (Upside): ${mcResult.percentiles[95]?.toFixed(2) ?? "N/A"}</span>
                    </div>
                  </div>

                  {/* Risk Metrics Output Row */}
                  <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                    <div className="bg-[#0e121c] p-2 rounded border border-[#1a2030]">
                      <span className="text-[#6b7280] block">Parametric VaR 95</span>
                      <span className="text-white font-bold">${mcResult.var95.toFixed(2)}</span>
                    </div>
                    <div className="bg-[#0e121c] p-2 rounded border border-[#1a2030]">
                      <span className="text-[#6b7280] block">Expected Shortfall</span>
                      <span className="text-[#ff4d6a] font-bold">${mcResult.cvar95.toFixed(2)}</span>
                    </div>
                    <div className="bg-[#0e121c] p-2 rounded border border-[#1a2030]">
                      <span className="text-[#6b7280] block">Ruin Probability</span>
                      <span className="text-[#00c896] font-bold">{(mcResult.ruinProbability * 100).toFixed(2)}%</span>
                    </div>
                    <div className="bg-[#0e121c] p-2 rounded border border-[#1a2030]">
                      <span className="text-[#6b7280] block">Half-Kelly Leverage</span>
                      <span className="text-[#f5a623] font-bold">{kellyCorridor.halfKellyPercent.toFixed(1)}% Allocation</span>
                    </div>
                  </div>
                </div>

                {/* Left: Interactive Model Calibration Sliders */}
                <div className="bg-[#080b12] rounded-xl border border-[#181d2a] p-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="font-bold text-white text-xs block border-b border-[#181d2a] pb-2">
                      Interactive Calibration
                    </span>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#8e97a8]">Annualized Drift (μ)</span>
                        <span className="text-white font-bold">{(simMu * 100).toFixed(1)}%</span>
                      </div>
                      <input
                        type="range" min="-0.10" max="0.30" step="0.01" value={simMu}
                        onChange={(e) => setSimMu(parseFloat(e.target.value))}
                        className="w-full accent-[#00c896]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#8e97a8]">Diffusion Volatility (σ)</span>
                        <span className="text-white font-bold">{(simSigma * 100).toFixed(1)}%</span>
                      </div>
                      <input
                        type="range" min="0.05" max="0.60" step="0.01" value={simSigma}
                        onChange={(e) => setSimSigma(parseFloat(e.target.value))}
                        className="w-full accent-[#00d4ff]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#8e97a8]">Poisson Jump Intensity (λ)</span>
                        <span className="text-white font-bold">{simJumpIntensity.toFixed(2)}</span>
                      </div>
                      <input
                        type="range" min="0.00" max="0.50" step="0.02" value={simJumpIntensity}
                        onChange={(e) => setSimJumpIntensity(parseFloat(e.target.value))}
                        className="w-full accent-[#f5a623]"
                      />
                    </div>
                  </div>

                  <Link href="/terminal/pro" className="mt-4 w-full py-2 rounded-lg bg-[#00c896] hover:bg-[#00b084] text-black font-bold text-center block transition-colors">
                    Execute in Pro Quant IDE →
                  </Link>
                </div>
              </div>
            )}

            {/* Tab 4: DePIN Compute-for-Access Station */}
            {activeHeroTab === "depin" && (
              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-sm block">Proof-of-Useful-Work (PoUW) Compute Station</span>
                      <span className="text-[10px] text-[#7a8090]">Share spare CPU/GPU to unlock zero-cost institutional Bloomberg/Reuters access.</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#00c896]/20 text-[#00c896] text-[10px] font-bold border border-[#00c896]/40">
                      GERMAN ENERGY GUARD: ACTIVE
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#080b12] p-3 rounded-xl border border-[#181d2a]">
                      <span className="text-[10px] text-[#6b7280] block">Hardware Telemetry</span>
                      <span className="text-base font-bold text-white mt-1 block">{(cpuThrottle * 18.4).toFixed(0)} H/s</span>
                      <span className="text-[10px] text-[#00c896]">Thermal &lt; 58°C</span>
                    </div>
                    <div className="bg-[#080b12] p-3 rounded-xl border border-[#181d2a]">
                      <span className="text-[10px] text-[#6b7280] block">Mined $NUR Balance</span>
                      <span className="text-base font-bold text-[#00d4ff] mt-1 block">{minedTokens.toFixed(2)} NUR</span>
                      <span className="text-[10px] text-[#7a8090]">Seed: €0.10 / token</span>
                    </div>
                    <div className="bg-[#080b12] p-3 rounded-xl border border-[#181d2a]">
                      <span className="text-[10px] text-[#6b7280] block">Access Entitlement</span>
                      <span className="text-base font-bold text-[#f5a623] mt-1 block">FREE TIER</span>
                      <span className="text-[10px] text-[#00c896]">100% Unlocked</span>
                    </div>
                  </div>

                  <div className="bg-[#07090e] p-4 rounded-xl border border-[#181d2a] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-300 font-semibold">Active Regional Hub: TR-NORTH (Istanbul AWS / Equinix)</span>
                      <span className="text-[#00c896]">14ms Ping • 30s Heartbeat Verified</span>
                    </div>
                    <p className="text-[10px] text-[#7a8090] leading-relaxed">
                      Compliant with §32 KWG non-custodial software criteria. Compute rewards are cryptographically minted by `NurCoin.sol` and redeemable via SEPA/SWIFT fiat wire queue or ERC-20 polygon transfer.
                    </p>
                  </div>
                </div>

                <div className="bg-[#080b12] rounded-xl border border-[#181d2a] p-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="font-bold text-white text-xs block border-b border-[#181d2a] pb-2">
                      Miner Throttle Control
                    </span>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#8e97a8]">CPU Cap (5% - 35%)</span>
                        <span className="text-white font-bold">{cpuThrottle}%</span>
                      </div>
                      <input
                        type="range" min="5" max="35" step="5" value={cpuThrottle}
                        onChange={(e) => setCpuThrottle(parseInt(e.target.value))}
                        className="w-full accent-[#00c896]"
                      />
                      <span className="text-[9px] text-[#6b7280] block mt-1">Guarantees 60 FPS laptop UI smoothness.</span>
                    </div>

                    <div className="p-2.5 rounded bg-[#0e121c] border border-[#1a2030] text-[10px] text-[#8e97a8] space-y-1">
                      <div className="flex justify-between">
                        <span>Energy Cap:</span>
                        <span className="text-white">€30 / month max</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Off-Peak Policy:</span>
                        <span className="text-[#00c896]">14h / day guard</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => { cyberSound.playClick(); setMinerActive(!minerActive); }}
                    className={`mt-4 w-full py-2 rounded-lg font-bold text-center block transition-colors ${
                      minerActive ? "bg-[#ff4d6a]/20 text-[#ff4d6a] border border-[#ff4d6a]/40" : "bg-[#00c896] text-black"
                    }`}
                  >
                    {minerActive ? "Pause Background Worker" : "Activate Background Worker"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* MULTI-ASSET REAL-TIME MARKET OVERVIEW TABS                               */}
        {/* ========================================================================= */}
        <section id="markets" className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-[#00d4ff] uppercase block">
                GLOBAL MARKET RADAR
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Real-Time Quotes, Curves & Turkish Alpha
              </h2>
            </div>

            {/* Asset Class Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0c101a] border border-[#1e2538] overflow-x-auto text-xs font-mono">
              {[
                { id: "indices" as const, label: "World Equities" },
                { id: "forex" as const, label: "FX & Yields" },
                { id: "commodities" as const, label: "Commodities & Energy" },
                { id: "crypto" as const, label: "Crypto Sovereignty" },
                { id: "turkey" as const, label: "TCMB / BIST Alpha" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { cyberSound.playClick(); setActiveMarketTab(tab.id); }}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                    activeMarketTab === tab.id
                      ? "bg-[#00c896] text-black font-bold shadow-sm"
                      : "text-[#8e97a8] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Market Grid Table */}
          <div className="bg-[#0b0e17] border border-[#1b2234] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono divide-y divide-[#181d2a]">
                <thead className="bg-[#080b12] text-[#6b7280]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">TICKER / NAME</th>
                    <th className="py-3 px-4 font-semibold text-right">LAST PRICE</th>
                    <th className="py-3 px-4 font-semibold text-right">24H CHANGE</th>
                    <th className="py-3 px-4 font-semibold text-right hidden sm:table-cell">52W RANGE</th>
                    <th className="py-3 px-4 font-semibold text-right hidden md:table-cell">24H VOLUME</th>
                    <th className="py-3 px-4 font-semibold text-center">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141926]">
                  {filteredMarkets.map((item) => (
                    <tr key={item.symbol} className="hover:bg-[#101522] transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-white block text-sm">{item.symbol}</span>
                        <span className="text-[11px] text-[#7a8090] font-sans">{item.name}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-white text-sm">
                        {item.price}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          item.isPositive ? "bg-[#00c896]/15 text-[#00c896]" : "bg-[#ff4d6a]/15 text-[#ff4d6a]"
                        }`}>
                          {item.change}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#8e97a8] text-[11px] hidden sm:table-cell">
                        {item.low52w} — {item.high52w}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#7a8090] text-[11px] hidden md:table-cell">
                        {item.volume}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Link
                          href={`/terminal/pro?symbol=${item.symbol}`}
                          className="px-2.5 py-1 rounded bg-[#151a26] hover:bg-[#1e2536] text-[#00d4ff] border border-[#00d4ff]/30 text-[10px] font-bold transition-all hover:scale-105"
                        >
                          Trade in Pro →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 33-PANEL INSTITUTIONAL MODULE EXPLORER                                   */}
        {/* ========================================================================= */}
        <section id="modules" className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-[#00c896] uppercase block">
                FULL-CAPACITY SYSTEM EXPLORER
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                33 Sovereign Terminal Panels
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0c101a] border border-[#1e2538] overflow-x-auto text-xs font-mono">
              {[
                { id: "all" as const, label: "All (33)" },
                { id: "trading" as const, label: "Trading & DMA" },
                { id: "quant" as const, label: "Quant & Risk" },
                { id: "macro" as const, label: "Macro & FRED" },
                { id: "fundamentals" as const, label: "SEC & XBRL" },
                { id: "geopolitics" as const, label: "Geopolitics & 3D" },
                { id: "ai" as const, label: "AI & Swarm" },
                { id: "pillars" as const, label: "Holding Pillars" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => { cyberSound.playClick(); setActiveCategory(pill.id); }}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                    activeCategory === pill.id
                      ? "bg-[#00d4ff] text-black font-bold shadow-sm"
                      : "text-[#8e97a8] hover:text-white"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Module Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModules.map((mod) => (
              <div
                key={mod.id}
                className="bg-[#0b0e17] border border-[#1a2030] hover:border-[#00d4ff]/40 rounded-xl p-4 flex flex-col justify-between transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.5)] group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{mod.icon}</span>
                      <h3 className="font-bold text-white text-sm group-hover:text-[#00d4ff] transition-colors">
                        {mod.name}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#141926] text-[#00c896] border border-[#1e2538]">
                      {mod.badge}
                    </span>
                  </div>
                  <p className="text-xs text-[#8e97a8] mt-2.5 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#141926] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#6b7280]">View: `{mod.proView}`</span>
                  <Link
                    href={`/terminal/pro?view=${mod.proView}`}
                    onClick={() => cyberSound.playClick()}
                    className="text-[#00d4ff] group-hover:translate-x-1 transition-transform font-bold inline-flex items-center gap-1"
                  >
                    <span>Launch in Pro</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 24/7 GLOBAL FINANCIAL BROADCAST NETWORK GRID                             */}
        {/* ========================================================================= */}
        <section id="tv-network" className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-[#f5a623] uppercase block">
                GLOBAL BROADCAST SYNDICATION
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                15 Continuous 24/7 TV Channels
              </h2>
            </div>

            <Link
              href="/tv"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f5a623] text-black font-bold text-xs hover:scale-105 transition-all"
            >
              <span>Watch Live Broadcaster</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GLOBAL_CHANNELS.map((ch) => (
              <div
                key={ch.id}
                className="bg-[#0b0e17] border border-[#1a2030] hover:border-[#f5a623]/40 rounded-xl p-4 flex flex-col justify-between transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#f5a623]/15 text-[#f5a623] border border-[#f5a623]/30">
                      {ch.lang}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-mono text-red-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      <span>ON AIR</span>
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm mt-2 group-hover:text-[#f5a623] transition-colors">
                    {ch.name}
                  </h3>
                  <p className="text-[11px] text-[#7a8090] mt-0.5 font-mono">{ch.city}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#141926] text-xs">
                  <div className="text-[11px] text-[#8e97a8] truncate">
                    <span>Anchors: {ch.host1} & {ch.host2}</span>
                  </div>
                  <Link
                    href={`/tv?channel=${ch.id}`}
                    className="mt-2.5 block text-center py-1.5 rounded bg-[#141926] hover:bg-[#1a2030] text-[#f5a623] text-[11px] font-mono font-bold border border-[#f5a623]/30"
                  >
                    Tune In Channel →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* INSTITUTIONAL TIERS & VIP VERIFICATION SIMULATOR                         */}
        {/* ========================================================================= */}
        <section id="tiers" className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-mono font-bold tracking-widest text-[#00c896] uppercase block">
              NON-CUSTODIAL PRICING TIERS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Terminal Access & Verification Architecture
            </h2>
            <p className="text-xs sm:text-sm text-[#8e97a8] mt-2">
              Strictly enforced under Chapter 1 Non-Negotiable Business Rules. Dual cancellation of Bloomberg and NUR R triggers permanent irrevocable ban.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tier Free */}
            <div className="bg-[#0b0e17] border border-[#1b2234] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00c896]/15 text-[#00c896] border border-[#00c896]/30">
                  TIER FREE
                </span>
                <h3 className="text-xl font-bold text-white mt-2">Web Terminal</h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">€0</span>
                  <span className="text-xs text-[#7a8090]">/ month</span>
                </div>
                <p className="text-xs text-[#8e97a8] mt-2">Zero setup, lightweight in-browser terminal with opt-in compute-for-access.</p>

                <ul className="space-y-2.5 mt-6 text-xs text-[#9aa2b1]">
                  <li className="flex items-center gap-2">✓ Real-time multi-asset quotes & charts</li>
                  <li className="flex items-center gap-2">✓ DePIN PoC CPU miner with 5-35% throttle</li>
                  <li className="flex items-center gap-2">✓ Client-side AES-256 Web3 Vault</li>
                  <li className="flex items-center gap-2">✓ Global news & FRED macro indicators</li>
                  <li className="flex items-center gap-2">✓ 24/7 NUR TV stream access</li>
                </ul>
              </div>

              <Link
                href="/terminal/free"
                className="mt-8 w-full py-2.5 rounded-xl bg-[#141926] hover:bg-[#1c2336] text-[#00c896] border border-[#00c896]/30 text-center font-bold text-xs"
              >
                Launch Free Terminal
              </Link>
            </div>

            {/* Tier Reuters */}
            <div className="bg-[#0c101a] border-2 border-[#00d4ff]/50 rounded-2xl p-6 flex flex-col justify-between relative shadow-[0_0_30px_rgba(0,212,255,0.15)]">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#00d4ff] text-black font-extrabold text-[10px] tracking-wider uppercase">
                INSTITUTIONAL POPULAR
              </span>
              <div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00d4ff]/15 text-[#00d4ff] border border-[#00d4ff]/30">
                  TIER REUTERS (R)
                </span>
                <h3 className="text-xl font-bold text-white mt-2">NUR Finance R</h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">€24,000</span>
                  <span className="text-xs text-[#7a8090]">/ year</span>
                </div>
                <p className="text-xs text-[#8e97a8] mt-2">Full replacement for Reuters Eikon / LSEG Workspace with §32 KWG DMA gateway.</p>

                <ul className="space-y-2.5 mt-6 text-xs text-[#9aa2b1]">
                  <li className="flex items-center gap-2">✓ Complete 33-Panel Pro Workspace</li>
                  <li className="flex items-center gap-2">✓ IBKR, OANDA, Matriks & BtcTurk DMA Router</li>
                  <li className="flex items-center gap-2">✓ 10,000-path stochastic Monte Carlo engine</li>
                  <li className="flex items-center gap-2">✓ Options SVI surface & Dealer GEX analytics</li>
                  <li className="flex items-center gap-2">✓ Electron 44 multi-monitor desktop client</li>
                  <li className="flex items-center gap-2">✓ Pre-requisite: 1-year institutional tenure</li>
                </ul>
              </div>

              <Link
                href="/auth/register?tier=reuters"
                className="mt-8 w-full py-2.5 rounded-xl bg-[#00d4ff] hover:bg-[#00bfe6] text-black text-center font-bold text-xs shadow-md"
              >
                Apply for Tier R Access
              </Link>
            </div>

            {/* Tier Bloomberg */}
            <div className="bg-[#0b0e17] border border-[#f5a623]/40 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#f5a623]/15 text-[#f5a623] border border-[#f5a623]/30">
                  TIER BLOOMBERG (B)
                </span>
                <h3 className="text-xl font-bold text-white mt-2">NUR Finance B</h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">€100,000</span>
                  <span className="text-xs text-[#7a8090]">/ year</span>
                </div>
                <p className="text-xs text-[#8e97a8] mt-2">Sovereign invitation-only tier. Requires 1 full year Bloomberg tenure + leadership invite.</p>

                <ul className="space-y-2.5 mt-6 text-xs text-[#9aa2b1]">
                  <li className="flex items-center gap-2">✓ All Tier R capabilities + B-PIPE server bridge</li>
                  <li className="flex items-center gap-2">✓ Dedicated AI Swarm subagent cluster</li>
                  <li className="flex items-center gap-2">✓ 7-year immutable WORM audit logs</li>
                  <li className="flex items-center gap-2">✓ Executive virtual Wall Street studio rights</li>
                  <li className="flex items-center gap-2">✓ 24/7 dedicated quant engineering desk</li>
                  <li className="flex items-center gap-2">✓ Strict HMAC leadership invitation verification</li>
                </ul>
              </div>

              <Link
                href="/auth/register?tier=bloomberg"
                className="mt-8 w-full py-2.5 rounded-xl bg-[#f5a623] hover:bg-[#df9419] text-black text-center font-bold text-xs"
              >
                Request Sovereign Verification
              </Link>
            </div>
          </div>

          {/* Interactive VIP Verification Sandbox */}
          <div className="mt-10 bg-[#0c101a] border border-[#1e2538] rounded-2xl p-6 max-w-2xl mx-auto font-mono text-xs">
            <div className="flex items-center gap-2 text-white font-bold text-sm mb-2">
              <span>🔒 Cryptographic Invitation Gatekeeper</span>
            </div>
            <p className="text-[#8e97a8] text-[11px] mb-4">
              Test your invitation token against the live server verification endpoint (`/api/verify-invitation`).
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Enter Invitation Hash (e.g. NUR-VIP-2026)"
                className="flex-1 bg-[#07090e] border border-[#1e2538] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#00d4ff]"
              />
              <button
                onClick={verifyCode}
                className="px-4 py-2 bg-[#00d4ff] hover:bg-[#00bfe6] text-black font-bold rounded-lg transition-colors"
              >
                Verify Hash
              </button>
            </div>

            {inviteResult.status !== "idle" && (
              <div className={`mt-3 p-3 rounded-lg text-xs ${
                inviteResult.status === "valid"
                  ? "bg-[#00c896]/15 text-[#00c896] border border-[#00c896]/40"
                  : inviteResult.status === "loading"
                  ? "bg-[#141926] text-slate-300 border border-[#1e2538]"
                  : "bg-[#ff4d6a]/15 text-[#ff4d6a] border border-[#ff4d6a]/40"
              }`}>
                {inviteResult.message}
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* DESKTOP ELECTRON 44 DOWNLOAD STATION                                     */}
        {/* ========================================================================= */}
        <section id="download" className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-[#0c101a] via-[#090d16] to-[#07090e] border border-[#1e2538] rounded-3xl p-8 sm:p-12 relative overflow-hidden">
            <div className="max-w-3xl space-y-4 relative z-10">
              <span className="text-xs font-mono font-bold tracking-widest text-[#00d4ff] uppercase block">
                NATIVE DESKTOP RUNTIME
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
                Download NUR Finance Terminal for Windows, macOS & Linux
              </h2>
              <p className="text-xs sm:text-sm text-[#9aa2b1] leading-relaxed">
                Engineered with Electron 44 and native WebGPU for 60 FPS multi-monitor rendering. Borderless F11 kiosk mode, isolated client memory sandbox, and hardware-accelerated Bloomberg keyboard shortcut processing.
              </p>

              <div className="flex flex-wrap gap-3 pt-4">
                <Link
                  href="/download"
                  className="px-5 py-3 rounded-xl bg-white hover:bg-slate-200 text-black font-bold text-xs flex items-center gap-2 shadow-lg hover:scale-105 transition-all"
                >
                  <span>🪟 Windows (.exe 64-bit)</span>
                </Link>
                <Link
                  href="/download"
                  className="px-5 py-3 rounded-xl bg-[#141926] hover:bg-[#1e2436] text-white border border-[#252d40] font-bold text-xs flex items-center gap-2 hover:scale-105 transition-all"
                >
                  <span>🍎 macOS (.dmg Universal)</span>
                </Link>
                <Link
                  href="/download"
                  className="px-5 py-3 rounded-xl bg-[#141926] hover:bg-[#1e2436] text-white border border-[#252d40] font-bold text-xs flex items-center gap-2 hover:scale-105 transition-all"
                >
                  <span>🐧 Linux (.AppImage)</span>
                </Link>
              </div>

              <div className="pt-4 flex items-center gap-4 text-[10px] font-mono text-[#6b7280]">
                <span>Latest Release: v3.0.0</span>
                <span>•</span>
                <span>Checksum: SHA-256 Verified</span>
                <span>•</span>
                <span>Zero-Trace RAM-Only Mode</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Global Institutional Footer */}
      <footer className="border-t border-[#181c28] bg-[#05070a] py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <EagleCrest size={24} />
                <span className="font-extrabold text-white text-sm">NUR FINANCE</span>
              </div>
              <p className="text-[11px] text-[#7a8090] leading-relaxed">
                Sovereign financial terminal, quantitative mathematics engine, and 24/7 global broadcast media network.
              </p>
              <div className="flex items-center gap-2 text-[10px] font-mono text-[#00c896]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00c896]" />
                <span>ALL SYSTEMS OPERATIONAL</span>
              </div>
            </div>

            <div>
              <span className="font-bold text-white text-xs block mb-3 font-mono">PLATFORM ROUTES</span>
              <ul className="space-y-2 text-[#7a8090]">
                <li><Link href="/" className="hover:text-white transition-colors">Home Showcase</Link></li>
                <li><Link href="/terminal/free" className="hover:text-white transition-colors">Free Web Terminal</Link></li>
                <li><Link href="/terminal/pro" className="hover:text-white transition-colors">Pro Workspace (33 Panels)</Link></li>
                <li><Link href="/tv" className="hover:text-white transition-colors">24/7 Live Broadcast Network</Link></li>
                <li><Link href="/download" className="hover:text-white transition-colors">Desktop Electron App</Link></li>
                <li><Link href="/status" className="hover:text-white transition-colors">System Health Telemetry</Link></li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white text-xs block mb-3 font-mono">ENGINEERING & APIs</span>
              <ul className="space-y-2 text-[#7a8090]">
                <li><Link href="/api/health/db" className="hover:text-white transition-colors">Database Health API</Link></li>
                <li><Link href="/api/health/broker" className="hover:text-white transition-colors">Broker DMA Gateway API</Link></li>
                <li><Link href="/api/health/stream" className="hover:text-white transition-colors">Media Stream API</Link></li>
                <li><Link href="/api/health/swarm" className="hover:text-white transition-colors">AI Swarm Health API</Link></li>
                <li><Link href="/api/mining/pool" className="hover:text-white transition-colors">DePIN PoUW Mining Pool</Link></li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white text-xs block mb-3 font-mono">REGULATORY COMPLIANCE</span>
              <ul className="space-y-2 text-[#7a8090]">
                <li><Link href="/impressum" className="hover:text-white transition-colors">Impressum (DDG §5)</Link></li>
                <li><Link href="/datenschutz" className="hover:text-white transition-colors">Datenschutz (GDPR/DSGVO)</Link></li>
                <li><Link href="/agb" className="hover:text-white transition-colors">AGB (Terms of Service)</Link></li>
                <li><Link href="/widerruf" className="hover:text-white transition-colors">Widerrufsbelehrung</Link></li>
                <li><span className="text-[#00c896] block text-[10px]">BaFin §32 KWG Non-Custodial</span></li>
                <li><span className="text-[#00d4ff] block text-[10px]">EU AI Act Art. 50 Transparent</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#141926] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#6b7280] font-mono gap-4">
            <div>
              © 2026 NUR Finance Holding & Sovereign Trust (`nurfinans.com`). All Rights Reserved.
            </div>
            <div>
              Domain: <span className="text-white">nurfinans.com</span> • Corporate Mail: <span className="text-white">@nurfinance.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
