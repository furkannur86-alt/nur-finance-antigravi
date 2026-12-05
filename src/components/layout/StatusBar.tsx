"use client";

import Link from "next/link";
import { useIDEStore } from "@/stores/useIDEStore";
import { useEffect, useState } from "react";
import type { PanelView } from "@/types";

const viewLabels: Record<PanelView, string> = {
  editor: "EDITOR",
  dashboard: "DASHBOARD",
  portfolio: "PORTFOLIO",
  charts: "CHARTS",
  backtest: "BACKTEST",
  terminal: "TERMINAL",
  news: "MARKET BRIEFS",
  alerts: "ALERTS",
  research: "RESEARCH",
  "global-markets": "GLOBAL MARKETS",
  "economic-data": "MACRO DATA",
  "data-ingest": "DATA INGEST",
  geopolitics: "GEOPOLITICS",
  fundamentals: "FUNDAMENTALS",
  screener: "SCREENER",
  "news-feed": "LIVE NEWS",
  pricing: "PLANS",
  options: "OPTIONS",
  "ai-tools": "QUANT MODELS",
  "macro-risk": "MACRO RISK",
  "oms-ems": "ORDER PREPARATION (OPS)",
  "quant-copilot": "QUANT COPILOT",
  swarm: "AI SWARM",
  "cyber-radar": "CYBER RADAR",
  "nuclear-radar": "NUCLEAR / CTBTO",
  "ai-debate": "4-AGENT DEBATE",
  "gen-ui": "GENERATIVE UI",
  "forensic-quant": "FORENSIC & SPLC",
  "sovereign-v6": "SOVEREIGN v6.5",
  briefing: "AUDIO BRIEFING",
  "sovereign-desk": "SOVEREIGN DESKS",
  graphify: "GRAPHIFY AST",
  "warroom-gainers": "WAR-ROOM ▲",
  "warroom-losers": "WAR-ROOM ▼",
  "warroom-editorial": "DESK BRIEF",
  "media-production": "MEDIA STUDIO",
  "media-library": "MEDIA LIBRARY",
  "portfolio-attribution": "PORT ATTRIBUTION",
  "supply-chain": "SUPPLY CHAIN",
  "yield-curve": "YIELD CURVE",
  "sector-heatmap": "SECTOR HEATMAP",
  "earnings-calendar": "EARNINGS",
  "congress-trading": "CONGRESS TRADES",
  "correlation-matrix": "CORRELATION",
  "volatility-surface": "VOL SURFACE",
  "backtest-results": "BACKTEST RESULTS",
  "insider-trading": "INSIDER TRADES",
  "esg-score": "ESG SCORE",
  "currency-matrix": "FX MATRIX",
  "social-sentiment": "SENTIMENT",
  "earnings-transcript": "TRANSCRIPT NLP",
  "chart-replay": "CHART REPLAY",
  "company-comps": "COMPS BUILDER",
  "style-box": "STYLE BOX",
  "dcf-calculator": "DCF VALUATION",
  "sovereign-verticals": "SOVEREIGN VERTICALS",
  "fcds-command": "NUR-FCDS DEFENSE",
  "social-distribution": "SOCIAL DISTRIBUTION",
  "alpha-pulse": "ALPHA PULSE ($0 LIVE)",
  "dd-dossier": "DD DOSSIER & STRESS LAB",
  "research-matrix": "RESEARCH MATRIX · ZERO-HALLUCINATION VERIFIER",
};

const legalLinks = [
  { href: "/impressum", label: "Impressum" },
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/agb", label: "AGB" },
  { href: "/legal/disclaimer", label: "Disclaimer" },
];

export default function StatusBar() {
  const { tabs, activeTabId, isRunning, activeView } = useIDEStore();
  const activeTab = tabs.find((t) => t.id === activeTabId);

  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );
  useEffect(() => {
    const t = setInterval(() =>
      setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })),
    1000);
    return () => clearInterval(t);
  }, []);

  const viewLabel = viewLabels[activeView] || activeView.toUpperCase();
  const statusColor = isRunning ? "#f59e0b" : "#22c55e";

  return (
    <div
      data-statusbar
      className="flex items-center h-6 px-3 shrink-0 select-none relative"
      style={{
        background: "linear-gradient(180deg, #07080c 0%, #040508 100%)",
        borderTop: "1px solid rgba(220, 38, 38, 0.45)",
        boxShadow: "0 -1px 0 rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.03)",
      }}
    >
      {/* Left cluster */}
      <div className="flex items-center gap-2.5 text-[9px] font-mono font-bold tracking-widest">
        {/* Status indicator */}
        <div className="flex items-center gap-1">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: statusColor, boxShadow: `0 0 4px ${statusColor}` }}
          />
          <span style={{ color: statusColor }}>{isRunning ? "RUNNING" : "READY"}</span>
        </div>

        <span style={{ color: "rgba(255,255,255,0.18)" }}>│</span>

        <span style={{ color: "#ffffff" }}>
          NUR <span style={{ color: "#dc2626" }}>FINANCE</span> v8.2
        </span>

        <span style={{ color: "rgba(255,255,255,0.18)" }}>│</span>

        <span
          className="hidden md:inline px-1.5 py-0.5 rounded-sm"
          style={{
            background: "rgba(220, 38, 38, 0.14)",
            border: "1px solid rgba(220, 38, 38, 0.35)",
            color: "#fca5a5",
          }}
          title="Alman Bankacılık Kanunu §32 KWG / MiFID II: Non-Custodial Lisans Muaf Yazılım Aracı (Hilfsmittel)"
        >
          §32 KWG HILFSMITTEL
        </span>

        <span className="hidden md:inline" style={{ color: "rgba(255,255,255,0.18)" }}>│</span>

        {/* Active view */}
        <span
          className="px-1.5 py-0.5 rounded-sm"
          style={{
            background: "rgba(245, 158, 11, 0.12)",
            border: "1px solid rgba(245, 158, 11, 0.35)",
            color: "#fbbf24",
          }}
        >
          {viewLabel}
        </span>
      </div>

      <div className="flex-1" />

      {/* Right cluster */}
      <div className="flex items-center gap-2.5 text-[9px] font-mono font-bold tracking-widest">
        {/* Legal links */}
        <div className="hidden lg:flex items-center gap-2">
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors"
              style={{ color: "rgba(148,163,184,0.75)", textDecoration: "none" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fbbf24")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(148,163,184,0.75)")}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <span style={{ color: "rgba(255,255,255,0.18)" }}>│</span>

        {activeTab && (
          <>
            <span style={{ color: "#e2e8f0" }}>{activeTab.language.toUpperCase()}</span>
            <span
              style={{
                color: activeTab.modified ? "#f59e0b" : "#94a3b8",
              }}
            >
              {activeTab.modified ? "● MODIFIED" : "✓ SAVED"}
            </span>
            <span style={{ color: "rgba(255,255,255,0.18)" }}>│</span>
          </>
        )}

        <span style={{ color: "rgba(148,163,184,0.75)" }}>UTF-8</span>
        <span style={{ color: "rgba(255,255,255,0.18)" }}>│</span>
        <span className="hidden sm:inline" style={{ color: "#10b981" }}>● LIVE · YAHOO</span>
        <span className="hidden sm:inline" style={{ color: "rgba(255,255,255,0.18)" }}>│</span>

        {/* Clock */}
        <span suppressHydrationWarning style={{ color: "#fbbf24", letterSpacing: "0.1em" }}>
          {clock} UTC
        </span>
      </div>
    </div>
  );
}
