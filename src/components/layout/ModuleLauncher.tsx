"use client";

import { useEffect, useRef, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import { cyberSound } from "@/lib/audio/sound-synth";

interface Module {
  id: PanelView;
  label: string;
  icon: string;
  desc: string;
  color: string;
  group: string;
}

const MODULES: Module[] = [
  // CORE
  { id: "dashboard",         label: "Dashboard",        icon: "📊", desc: "Live markets overview",       color: "#00d4aa", group: "CORE" },
  { id: "portfolio",         label: "Portfolio",         icon: "💼", desc: "Positions & P&L tracker",     color: "#00d4aa", group: "CORE" },
  { id: "charts",            label: "Charts",            icon: "📈", desc: "Interactive price charts",    color: "#00d4aa", group: "CORE" },
  { id: "backtest",          label: "Backtest",          icon: "⏪", desc: "Strategy backtesting engine", color: "#00d4aa", group: "CORE" },
  { id: "editor",            label: "Quant IDE",         icon: "🧑‍💻", desc: "Monaco Python & PineScript",  color: "#00d4aa", group: "CORE" },

  // MARKETS
  { id: "global-markets",    label: "Global Markets",   icon: "🌍", desc: "World indices & FX",          color: "#38bdf8", group: "MARKETS" },
  { id: "economic-data",     label: "Macro Data",       icon: "🏦", desc: "FRED macroeconomic data",     color: "#38bdf8", group: "MARKETS" },
  { id: "fundamentals",      label: "Fundamentals",     icon: "📋", desc: "Company financials",          color: "#38bdf8", group: "MARKETS" },
  { id: "screener",          label: "Screener",         icon: "🔍", desc: "Stock & ETF screening",       color: "#38bdf8", group: "MARKETS" },
  { id: "news-feed",         label: "Live News",        icon: "📡", desc: "Real-time news stream",       color: "#38bdf8", group: "MARKETS" },
  { id: "options",           label: "Options",          icon: "⚙️", desc: "Options chain & Greeks",      color: "#38bdf8", group: "MARKETS" },
  { id: "sovereign-desk",    label: "Sovereign Desks",  icon: "🏛️", desc: "7 Global Regional Desks",     color: "#38bdf8", group: "MARKETS" },
  { id: "briefing",          label: "Audio Briefing",   icon: "🎙️", desc: "7-Region Neural Morning Brief", color: "#38bdf8", group: "MARKETS" },

  // TRADING
  { id: "oms-ems",           label: "OPS / Paper",      icon: "⚡", desc: "Order prep & Paper Sandbox", color: "#a78bfa", group: "TRADING" },

  // ANALYSIS
  { id: "quant-copilot",     label: "Quant Copilot",    icon: "🤖", desc: "AI-powered quant signals",   color: "#f59e0b", group: "ANALYSIS" },
  { id: "macro-risk",        label: "Macro Risk",       icon: "⚠️", desc: "Systemic risk dashboard",    color: "#f59e0b", group: "ANALYSIS" },
  { id: "ai-tools",          label: "Quant Models",     icon: "🧮", desc: "ML & quantitative models",   color: "#f59e0b", group: "ANALYSIS" },
  { id: "data-ingest",       label: "Data Ingest",      icon: "📥", desc: "Pipeline & data ingestion",  color: "#f59e0b", group: "ANALYSIS" },
  { id: "portfolio-attribution", label: "PORT Attribution", icon: "📊", desc: "Brinson attribution & VaR", color: "#f59e0b", group: "ANALYSIS" },
  { id: "supply-chain",     label: "Supply Chain",     icon: "🔗", desc: "SPLC supply chain graph",    color: "#f59e0b", group: "ANALYSIS" },
  { id: "yield-curve",      label: "Yield Curve",      icon: "📉", desc: "Sovereign yield curve & NSS", color: "#f59e0b", group: "ANALYSIS" },
  { id: "sector-heatmap",  label: "Sector Heatmap",   icon: "🗺️", desc: "IMAP sector treemap",        color: "#f59e0b", group: "ANALYSIS" },
  { id: "earnings-calendar", label: "Earnings Calendar", icon: "📅", desc: "Earnings dates & surprises", color: "#f59e0b", group: "ANALYSIS" },
  { id: "congress-trading",  label: "Congress Trading",  icon: "🏛️", desc: "Congressional stock trades",  color: "#f59e0b", group: "ANALYSIS" },
  { id: "correlation-matrix", label: "Correlation Matrix", icon: "🔢", desc: "Asset correlation heatmap", color: "#f59e0b", group: "ANALYSIS" },
  { id: "volatility-surface", label: "Vol Surface",       icon: "📐", desc: "Options volatility surface 3D", color: "#f59e0b", group: "ANALYSIS" },
  { id: "backtest-results",   label: "Backtest Results",  icon: "🧪", desc: "Strategy backtest analytics", color: "#f59e0b", group: "ANALYSIS" },
  { id: "insider-trading",    label: "Insider Trading",   icon: "👁️", desc: "SEC Form 4 insider tracker", color: "#f59e0b", group: "ANALYSIS" },
  { id: "esg-score",          label: "ESG Score",         icon: "🌱", desc: "Environmental Social Governance", color: "#f59e0b", group: "ANALYSIS" },
  { id: "currency-matrix",    label: "FX Matrix",         icon: "💱", desc: "Cross-rate currency matrix", color: "#f59e0b", group: "ANALYSIS" },
  { id: "social-sentiment",   label: "Social Sentiment",  icon: "💬", desc: "Reddit/Twitter sentiment", color: "#f59e0b", group: "ANALYSIS" },
  { id: "earnings-transcript", label: "Transcript NLP",   icon: "🎙️", desc: "Earnings call NLP analysis", color: "#f59e0b", group: "ANALYSIS" },
  { id: "chart-replay",       label: "Chart Replay",      icon: "⏯️", desc: "TradingView-style replay mode", color: "#f59e0b", group: "ANALYSIS" },
  { id: "company-comps",      label: "Company Comps",     icon: "📋", desc: "Comparable companies builder", color: "#f59e0b", group: "ANALYSIS" },
  { id: "style-box",          label: "Style Box",         icon: "📦", desc: "Morningstar style box", color: "#f59e0b", group: "ANALYSIS" },
  { id: "dcf-calculator",     label: "DCF Calculator",    icon: "🧮", desc: "Discounted cash flow model", color: "#f59e0b", group: "ANALYSIS" },

  // DOCTORAL v5.0 (GTCRA & NUR AI)
  { id: "geopolitics",       label: "NUR Earth 3D (GEO)",    icon: "🌐", desc: "Global Conflicts, Nuclear Sites & Strategic Chokepoints", color: "#00d4ff", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "sovereign-verticals", label: "Sovereign Verticals", icon: "🛰️", desc: "ESG/CSRD, RegTech, Real Estate, SEC 8-K, Subsurface, Satellite & Parametric Insurance", color: "#10b981", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "fcds-command",      label: "NUR-FCDS Defense",      icon: "🔐", desc: "SWIFT/FIX IDS, EU DORA Art. 19, AI Firewall, BGP/RPKI & Wallet Drainer Shield", color: "#f43f5e", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "cyber-radar",       label: "Cyber Radar (CYBER)",   icon: "🛡️", desc: "BGP Hijack, CISA 0-Day & Ransomware Tracker", color: "#ef4444", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "nuclear-radar",     label: "Nuclear & DEFCON",      icon: "☢️", desc: "CTBTO Seismic, NUKEMAP & Space Weather", color: "#f59e0b", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "ai-debate",         label: "4-AI Debate (DEBATE)",  icon: "⚖️", desc: "Bull vs Bear vs Forensic vs Judge", color: "#ec4899", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "gen-ui",            label: "Generative UI (GEN)",   icon: "🧬", desc: "Zero-Shot Workspace & Bot Synthesizer", color: "#a855f7", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "forensic-quant",    label: "Forensic & SPLC",       icon: "🕵️‍♂️", desc: "Beneish M-Score, 4-Tier Supply Chain & Replay", color: "#22d3ee", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "swarm",             label: "AI Swarm Telemetry",    icon: "🧠", desc: "Autonomous Sub-Agent Orchestrator", color: "#00d4ff", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "sovereign-v6",      label: "Sovereign v6.5",        icon: "👑", desc: "IASAM Regimes & Sobol CVaR", color: "#f59e0b", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },
  { id: "graphify",          label: "Graphify AST Map",      icon: "🕸️", desc: "Codebase Knowledge Graph", color: "#22d3ee", group: "DOCTORAL v5.0 (GTCRA & NUR AI)" },

  // NFS
  { id: "terminal",          label: "NUR Terminal",     icon: "💻", desc: "Command-line interface",      color: "#e879f9", group: "NFS" },
  { id: "news",              label: "Market Briefs",    icon: "📰", desc: "Market intelligence briefs", color: "#e879f9", group: "NFS" },
  { id: "alerts",            label: "Alerts",           icon: "🔔", desc: "Risk alert system",           color: "#e879f9", group: "NFS" },
  { id: "research",          label: "Research",         icon: "🔬", desc: "Deep-dive research reports", color: "#e879f9", group: "NFS" },
  { id: "pricing",           label: "Plans & Pricing",  icon: "💎", desc: "Subscription tiers",         color: "#e879f9", group: "NFS" },
  { id: "media-library",     label: "Media Library",    icon: "🎬", desc: "Master broadcast MP4 assets", color: "#e879f9", group: "NFS" },
  { id: "social-distribution", label: "YouTube & TikTok Hub", icon: "📡", desc: "28-Channel YouTube, TikTok, Reels, X, LinkedIn & Telegram Distributor", color: "#e879f9", group: "NFS" },
];

const GROUP_ORDER = ["DOCTORAL v5.0 (GTCRA & NUR AI)", "CORE", "MARKETS", "TRADING", "ANALYSIS", "NFS"];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ModuleLauncher({ open, onClose }: Props) {
  const { setActiveView } = useIDEStore();
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 80);
      setSearch("");
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const filtered = MODULES.filter((m) => {
    if (!search) return true;
    return (
      m.label.toLowerCase().includes(search.toLowerCase()) ||
      m.desc.toLowerCase().includes(search.toLowerCase()) ||
      m.group.toLowerCase().includes(search.toLowerCase())
    );
  });

  const groupedModules = GROUP_ORDER.map((g) => ({
    group: g,
    modules: filtered.filter((m) => m.group === g),
  })).filter((g) => g.modules.length > 0);

  const handleSelect = (id: PanelView) => {
    cyberSound.playClick();
    setActiveView(id);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center pt-16"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
    >
      <div
        className="w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(10,18,30,0.98) 0%, rgba(14,22,36,0.98) 100%)",
          border: "1px solid rgba(0,212,170,0.2)",
          boxShadow: "0 0 60px rgba(0,212,170,0.08), 0 40px 80px rgba(0,0,0,0.6)",
          maxHeight: "calc(100vh - 80px)",
        }}
      >
        {/* Search Header */}
        <div
          className="flex items-center gap-3 px-5 py-4 border-b"
          style={{ borderColor: "rgba(0,212,170,0.15)" }}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="rgba(0,212,170,0.6)" strokeWidth="2">
            <circle cx="9" cy="9" r="7" />
            <path d="m15 15 3 3" />
          </svg>
          <input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search modules... (Esc to close)"
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: "rgba(255,255,255,0.9)", caretColor: "#00d4aa" }}
          />
          <span className="text-[10px] px-2 py-1 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)" }}>
            {filtered.length} modules
          </span>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center text-xs hover:bg-white/10 transition-colors"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            ✕
          </button>
        </div>

        {/* Module Grid */}
        <div className="overflow-y-auto p-5 space-y-5" style={{ maxHeight: "calc(100vh - 200px)" }}>
          {groupedModules.map(({ group, modules }) => (
            <div key={group}>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="h-px flex-1"
                  style={{ background: `linear-gradient(to right, ${modules[0]?.color}30, transparent)` }}
                />
                <span
                  className="text-[9px] font-bold tracking-[0.2em] px-2"
                  style={{ color: modules[0]?.color + "aa" }}
                >
                  {group}
                </span>
                <div
                  className="h-px flex-1"
                  style={{ background: `linear-gradient(to left, ${modules[0]?.color}30, transparent)` }}
                />
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                {modules.map((m) => {
                  const isHovered = hovered === m.id;
                  return (
                    <div
                      key={m.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(m.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") handleSelect(m.id);
                      }}
                      onMouseEnter={() => setHovered(m.id)}
                      onMouseLeave={() => setHovered(null)}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl text-center transition-all duration-150 cursor-pointer select-none"
                      style={{
                        background: isHovered
                          ? `linear-gradient(135deg, ${m.color}18, ${m.color}08)`
                          : "rgba(255,255,255,0.03)",
                        border: `1px solid ${isHovered ? m.color + "50" : "rgba(255,255,255,0.06)"}`,
                        transform: isHovered ? "translateY(-2px) scale(1.03)" : "none",
                        boxShadow: isHovered ? `0 8px 24px ${m.color}18` : "none",
                      }}
                    >
                      <span className="text-2xl leading-none">{m.icon}</span>
                      <div className="w-full">
                        <div
                          className="text-[11px] font-semibold leading-tight truncate"
                          style={{ color: isHovered ? m.color : "rgba(255,255,255,0.8)" }}
                        >
                          {m.label}
                        </div>
                        <div
                          className="text-[9px] mt-0.5 leading-tight truncate"
                          style={{ color: "rgba(255,255,255,0.4)" }}
                        >
                          {m.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-5 py-3 border-t"
          style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.3)" }}
        >
          <div className="flex items-center gap-3 text-[9px]" style={{ color: "rgba(255,255,255,0.4)" }}>
            <span><kbd className="px-1 py-0.5 rounded text-[8px]" style={{ border: "1px solid rgba(255,255,255,0.15)" }}>↵</kbd> Open</span>
            <span><kbd className="px-1 py-0.5 rounded text-[8px]" style={{ border: "1px solid rgba(255,255,255,0.15)" }}>Esc</kbd> Close</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#00d4aa" }} />
            <span className="text-[9px]" style={{ color: "rgba(0,212,170,0.6)" }}>NUR Finance · {MODULES.length} Modules</span>
          </div>
        </div>
      </div>
    </div>
  );
}
