"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import {
  CANONICAL_COMMANDS,
  NUR_AI_BRAINS,
  NurAiBrainId,
} from "@/lib/terminal/omni-engine";

interface Command {
  id: string;
  label: string;
  shortcut?: string;
  keywords?: string;
  group: string;
  action: () => void;
}

const views: { id: PanelView; label: string; num?: number; shortcut?: string; group: string }[] = [
  // 1. DOCTORAL v5.0 (AI & DEF)
  { id: "geopolitics", label: "NUR Earth 3D — Conflicts & Chokepoints Radar", num: 5, shortcut: "F5", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "sovereign-verticals", label: "Sovereign Verticals — ESG, RegTech, Subsurface Lite, 6 Straits, Satellite & Insurance", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "fcds-command", label: "NUR-FCDS Cyber Defense — SWIFT/FIX IDS, EU DORA, AI Firewall, BGP/RPKI & Wallet Shield", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "cyber-radar", label: "Cyber Threat Radar — BGP Hijack & 0-Day Tracker", shortcut: "F8", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "nuclear-radar", label: "Nuclear & Seismic Radar — CTBTO & DEFCON", shortcut: "F9", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "ai-debate", label: "4-Agent Investment Debate Council", shortcut: "F7", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "gen-ui", label: "Generative UI Workspace Synthesizer", shortcut: "F10", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "forensic-quant", label: "Forensic Accounting & Beneish M-Score", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "swarm", label: "Autonomous AI Swarm Telemetry", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "sovereign-v6", label: "IASAM 4-Regime & Sobol CVaR Engine", group: "Doctoral v5.0 (AI & DEF)" },
  { id: "graphify", label: "Graphify AST Knowledge Graph", group: "Doctoral v5.0 (AI & DEF)" },

  // 2. CORE TERMINAL
  { id: "dashboard", label: "Dashboard & Treasury Overview", num: 1, group: "Core Terminal" },
  { id: "research-matrix", label: "Research Matrix — Parallel Peer Grid, Zero-Hallucination Verifier, IC Memo & MCP (MTX)", group: "Core Terminal" },
  { id: "dd-dossier", label: "Institutional DD Dossier — Click-to-Citation Provenance & Stress-Test Lab (DD)", group: "Core Terminal" },
  { id: "alpha-pulse", label: "Alpha Pulse — Prediction Markets, CFTC COT, TGA Liquidity, SEC EDGAR & OpenFIGI", group: "Core Terminal" },
  { id: "charts", label: "60 FPS Interactive Charts (GP)", num: 2, shortcut: "F2", group: "Core Terminal" },
  { id: "portfolio", label: "Portfolio Manager & Multi-Broker P&L", num: 3, group: "Core Terminal" },
  { id: "backtest", label: "Quantitative Backtest Engine", group: "Core Terminal" },
  { id: "editor", label: "Monaco Quant IDE (Python / PineScript)", group: "Core Terminal" },

  // 3. MARKETS & MACRO
  { id: "global-markets", label: "World Equity Indices & FX (WEI)", group: "Markets & Macro" },
  { id: "economic-data", label: "FRED Macro Time-Series & Central Banks (ECO)", group: "Markets & Macro" },
  { id: "fundamentals", label: "SEC Edgar Financial Statements & Ratios (FA)", shortcut: "F3", group: "Markets & Macro" },
  { id: "screener", label: "Multi-Factor Equity & ETF Screener (EQS)", group: "Markets & Macro" },
  { id: "news-feed", label: "Institutional Wire & Real-Time Headlines", group: "Markets & Macro" },
  { id: "options", label: "Options Chains, SVI Vol Surface & Greeks (OVME)", shortcut: "F4", group: "Markets & Macro" },
  { id: "sovereign-desk", label: "7 Regional Sovereign Desks (Frankfurt, NY...)", group: "Markets & Macro" },
  { id: "briefing", label: "7-Region Neural Audio Briefing", shortcut: "F12", group: "Markets & Macro" },

  // 4. QUANT & ANALYSIS
  { id: "portfolio-attribution", label: "Brinson-Fachler Portfolio Attribution", group: "Quant & Analysis" },
  { id: "supply-chain", label: "SPLC 4-Tier Supply Chain Graph", group: "Quant & Analysis" },
  { id: "yield-curve", label: "Sovereign Yield Curves & NSS Curve Fitting", group: "Quant & Analysis" },
  { id: "sector-heatmap", label: "IMAP Interactive Sector Heatmap Treemap", group: "Quant & Analysis" },
  { id: "correlation-matrix", label: "Cross-Asset Correlation Heatmap Matrix", group: "Quant & Analysis" },
  { id: "volatility-surface", label: "3D Volatility Surface & Smile Analytics", group: "Quant & Analysis" },
  { id: "dcf-calculator", label: "Dynamic Discounted Cash Flow (DCF) Model", group: "Quant & Analysis" },
  { id: "earnings-calendar", label: "Corporate Earnings Calendar & EPS Surprises", group: "Quant & Analysis" },
  { id: "congress-trading", label: "STOCK Act Congressional Trading Tracker", group: "Quant & Analysis" },
  { id: "insider-trading", label: "SEC Form 4 Insider Transactions", group: "Quant & Analysis" },
  { id: "esg-score", label: "Environmental, Social & Governance (ESG) Score", group: "Quant & Analysis" },
  { id: "currency-matrix", label: "Cross-FX Currency Correlation Matrix", group: "Quant & Analysis" },
  { id: "social-sentiment", label: "Real-Time Social Media Sentiment NLP", group: "Quant & Analysis" },
  { id: "earnings-transcript", label: "Conference Call Transcript NLP Sentiment", group: "Quant & Analysis" },
  { id: "chart-replay", label: "Historical Tick Chart Replay Simulator", group: "Quant & Analysis" },
  { id: "company-comps", label: "Comparable Companies Valuation Matrix", group: "Quant & Analysis" },
  { id: "style-box", label: "Morningstar 9-Box Equity Style Matrix", group: "Quant & Analysis" },
  { id: "backtest-results", label: "Deep Statistical Backtest Metrics (Sortino, Calmar)", group: "Quant & Analysis" },

  // 5. TRADING & EXECUTION
  { id: "oms-ems", label: "L2 Order Book DOM & Smart Router (EMSX)", num: 4, shortcut: "F6", group: "Trading & Execution" },
  { id: "quant-copilot", label: "AI Quant Signal Copilot", group: "Trading & Execution" },
  { id: "macro-risk", label: "Tail Risk & Systemic Macro Surveillance", group: "Trading & Execution" },
  { id: "ai-tools", label: "Machine Learning Quantitative Models", group: "Trading & Execution" },
  { id: "data-ingest", label: "Automated Real-Time Data Ingestion", group: "Trading & Execution" },

  // 6. WAR ROOM & MEDIA
  { id: "warroom-gainers", label: "High-Conviction Gainers Shock Desk", group: "War Room & Media" },
  { id: "warroom-losers", label: "Capital Flight Losers Shock Desk", group: "War Room & Media" },
  { id: "warroom-editorial", label: "Breaking News Editorial Injection", group: "War Room & Media" },
  { id: "media-production", label: "5-PIP Studio Pipeline & Trading Desk Launcher", group: "War Room & Media" },
  { id: "social-distribution", label: "Omnichannel Social Distribution — YouTube 28-Ch, TikTok, Reels, X, LinkedIn & Telegram", group: "War Room & Media" },
  { id: "media-library", label: "Master Media & Video Production Library", group: "War Room & Media" },

  // 7. NFS & PLANS
  { id: "terminal", label: "NUR Sovereign CLI Shell (41 Omni-Commands)", group: "NFS & Plans" },
  { id: "news", label: "Curated Market Intelligence Briefs", group: "NFS & Plans" },
  { id: "alerts", label: "Tactical Risk Alerts HUD", group: "NFS & Plans" },
  { id: "research", label: "Institutional Macro Research Papers", group: "NFS & Plans" },
  { id: "pricing", label: "Open Self-Serve Plans & Pricing", group: "NFS & Plans" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    setActiveView,
    toggleSidebar,
    executeOmniCommand,
    selectedBrain,
    setSelectedBrain,
    activeSymbol,
  } = useIDEStore();

  const commands: Command[] = [
    ...CANONICAL_COMMANDS.map((cmd) => {
      const bbg = cmd.bloombergCode || cmd.code;
      const lseg = cmd.reutersCode || cmd.aliases[0] || cmd.code;
      const dualBadge = bbg !== lseg ? `BBG:${bbg} • LSEG:${lseg}` : `${cmd.code}`;
      return {
        id: `omni-${cmd.code}`,
        label: `${cmd.code} — ${cmd.title}`,
        shortcut: cmd.fKey ? `${dualBadge} • ${cmd.fKey}` : dualBadge,
        keywords: [cmd.code, bbg, lseg, ...cmd.aliases, cmd.description].join(" "),
        group: `${cmd.classicOrigin} Codes (${cmd.category})`,
        action: () => executeOmniCommand(`${activeSymbol} ${cmd.code}`),
      };
    }),
    ...views.map((v) => ({
      id: `view-${v.id}`,
      label: `Open: ${v.label}`,
      shortcut: v.shortcut || (v.num ? `Ctrl+${v.num}` : undefined),
      keywords: `${v.id} ${v.label} ${v.group}`,
      group: v.group,
      action: () => setActiveView(v.id),
    })),
  ];

  const filtered = query
    ? commands.filter((c) => {
        const q = query.toLowerCase();
        return (
          c.label.toLowerCase().includes(q) ||
          (c.shortcut && c.shortcut.toLowerCase().includes(q)) ||
          (c.keywords && c.keywords.toLowerCase().includes(q)) ||
          c.group.toLowerCase().includes(q)
        );
      })
    : commands;

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  useEffect(() => {
    const numViews = views.filter((v) => v.num);

    function handleGlobalKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key >= "1" && e.key <= "9") {
        const target = e.target as HTMLElement;
        if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return;
        e.preventDefault();
        const idx = parseInt(e.key) - 1;
        if (idx < numViews.length) {
          setActiveView(numViews[idx].id);
        }
      }
    }

    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [setActiveView, toggleSidebar]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  if (!open) return null;

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (
        query.trim() &&
        (query.includes("+") ||
          query.trim().split(/\s+/).length >= 2 ||
          filtered.length === 0)
      ) {
        executeOmniCommand(query);
        close();
      } else if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
        close();
      } else if (query.trim()) {
        executeOmniCommand(query);
        close();
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]"
      style={{ background: "rgba(0,0,0,0.68)", backdropFilter: "blur(6px)" }}
      onClick={close}
    >
      <div
        className="w-full max-w-2xl rounded-xl border shadow-2xl overflow-hidden"
        style={{ background: "#080a0f", borderColor: "rgba(220, 38, 38, 0.5)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Brain Selector Strip */}
        <div className="px-3 py-2 bg-[#050609] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-amber-400 font-bold">
            🧠 NUR INSTITUTIONAL AI ENGINE ($0.00 FREE):
          </span>
          <div className="flex flex-wrap gap-1">
            {NUR_AI_BRAINS.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBrain(b.id as NurAiBrainId)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all border ${
                  selectedBrain === b.id
                    ? "bg-red-600/20 text-white border-red-500/60 font-bold"
                    : "bg-zinc-900 text-slate-400 border-zinc-800 hover:text-white"
                }`}
              >
                {b.icon} {b.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div
          className="flex items-center px-3 border-b"
          style={{ borderColor: "#222631" }}
        >
          <span className="text-amber-400 mr-2 font-mono font-bold text-sm">&lt;GO&gt;</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKey}
            placeholder='Bloomberg/Reuters Code ("NVDA MTX", "NVDA DD", "ALPHA", "NVDA GP + FA") or natural language...'
            className="flex-1 bg-transparent py-3 text-sm outline-none font-mono text-white placeholder-slate-500"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-zinc-700 text-slate-400 font-mono">
            ESC
          </kbd>
        </div>

        {/* Direct Omni-Execution Banner when user types a query */}
        {query.trim() && (
          <button
            onClick={() => {
              executeOmniCommand(query);
              close();
            }}
            className="w-full text-left px-4 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 border-b border-amber-500/35 flex items-center justify-between text-xs font-mono text-amber-200"
          >
            <span>
              ⚡ <strong>Run NUR AI Omni-Command:</strong> &ldquo;{query}&rdquo;
            </span>
            <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold">
              &lt;GO&gt; ↵
            </span>
          </button>
        )}

        {/* Results */}
        <div className="max-h-80 overflow-auto py-1">
          {filtered.map((cmd, i) => (
            <button
              key={cmd.id}
              onClick={() => {
                cmd.action();
                close();
              }}
              onMouseEnter={() => setSelectedIndex(i)}
              className="flex items-center justify-between w-full px-3 py-2 text-xs text-left transition-colors"
              style={{
                background: i === selectedIndex ? "rgba(220, 38, 38, 0.16)" : "transparent",
                color: "var(--ag-text)",
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-slate-400 font-mono shrink-0">
                  {cmd.group}
                </span>
                <span className="truncate">{cmd.label}</span>
              </div>
              {cmd.shortcut && (
                <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 font-mono text-amber-300 shrink-0 ml-2">
                  {cmd.shortcut}
                </kbd>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
