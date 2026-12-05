"use client";

import React, { useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import { cyberSound } from "@/lib/audio/sound-synth";

export type NavCategory = "MARKETS" | "TRADING" | "ANALYSIS" | "RISK" | "MEDIA" | "INTELLIGENCE";

export interface NavItem {
  id: PanelView;
  label: string;
  icon: string;
  shortcut?: string;
  hotkeyTag?: string;
}

export interface NavGroup {
  id: NavCategory;
  label: string;
  icon: string;
  color: string;
  views: NavItem[];
}

export const BLOOMBERG_NAV_GROUPS: NavGroup[] = [
  {
    id: "MARKETS",
    label: "Markets",
    icon: "📊",
    color: "#38bdf8",
    views: [
      { id: "dashboard", label: "Workstation", icon: "🖥️", shortcut: "F1", hotkeyTag: "TOP" },
      { id: "global-markets", label: "World Bourses", icon: "🌐", hotkeyTag: "WEI" },
      { id: "economic-data", label: "FRED Macro", icon: "🏦", shortcut: "F6", hotkeyTag: "ECO" },
      { id: "currency-matrix", label: "FX Matrix", icon: "💱", hotkeyTag: "FXC" },
    ],
  },
  {
    id: "TRADING",
    label: "Trading",
    icon: "⚡",
    color: "#f59e0b",
    views: [
      { id: "charts", label: "Candlestick 60FPS", icon: "📈", shortcut: "F8", hotkeyTag: "GP" },
      { id: "options", label: "Options & Greeks", icon: "⚙️", shortcut: "F10", hotkeyTag: "OMON" },
      { id: "oms-ems", label: "Order Bridge DMA", icon: "⚡", shortcut: "F4", hotkeyTag: "EMSX" },
      { id: "volatility-surface", label: "Vol Surface", icon: "🌊", hotkeyTag: "VOL" },
      { id: "portfolio", label: "Portfolio P&L", icon: "💼", shortcut: "F3", hotkeyTag: "PORT" },
      { id: "backtest", label: "Backtester", icon: "⏪", hotkeyTag: "BT" },
    ],
  },
  {
    id: "ANALYSIS",
    label: "Analysis",
    icon: "🔬",
    color: "#a78bfa",
    views: [
      { id: "fundamentals", label: "Financials (FA)", icon: "📋", hotkeyTag: "FA" },
      { id: "screener", label: "Stock Screener", icon: "🔍", hotkeyTag: "EQS" },
      { id: "yield-curve", label: "Yield Curve", icon: "📉", hotkeyTag: "YCRV" },
      { id: "dcf-calculator", label: "DCF Valuation", icon: "🧮", hotkeyTag: "DCF" },
      { id: "sector-heatmap", label: "Sector Treemap", icon: "🗺️", hotkeyTag: "MAP" },
      { id: "supply-chain", label: "Supply Chain", icon: "⛓️", hotkeyTag: "SPLC" },
    ],
  },
  {
    id: "RISK",
    label: "Risk & Security",
    icon: "🛡️",
    color: "#f43f5e",
    views: [
      { id: "macro-risk", label: "Tail Risk & VaR", icon: "⚠️", shortcut: "F2", hotkeyTag: "VAR" },
      { id: "fcds-command", label: "NUR-FCDS Defense", icon: "🔐", hotkeyTag: "FCDS" },
      { id: "sovereign-verticals", label: "Sovereign Verticals", icon: "🛰️", hotkeyTag: "VERT" },
      { id: "cyber-radar", label: "Cyber Warfare", icon: "🛡️", shortcut: "F7", hotkeyTag: "CYBR" },
      { id: "nuclear-radar", label: "CTBTO Nuclear", icon: "☢️", hotkeyTag: "NUKE" },
      { id: "geopolitics", label: "3D Earth Globe", icon: "🌍", shortcut: "F5", hotkeyTag: "GEO" },
    ],
  },
  {
    id: "MEDIA",
    label: "Media & News",
    icon: "📰",
    color: "#fbbf24",
    views: [
      { id: "news", label: "Institutional Wire", icon: "📰", hotkeyTag: "NW" },
      { id: "briefing", label: "Morning Audio Briefing", icon: "🎙️", shortcut: "F12", hotkeyTag: "BRF" },
      { id: "media-library", label: "Media Studio", icon: "📺", hotkeyTag: "TV" },
      { id: "social-distribution", label: "YT · TikTok Hub", icon: "📡", hotkeyTag: "SOC" },
      { id: "research", label: "Research Desk", icon: "📑", hotkeyTag: "RCH" },
    ],
  },
  {
    id: "INTELLIGENCE",
    label: "Intelligence",
    icon: "🧪",
    color: "#dc2626",
    views: [
      { id: "research-matrix", label: "Research Matrix & Verifier", icon: "🧪", hotkeyTag: "MTX" },
      { id: "dd-dossier", label: "DD Dossier & Stress", icon: "📑", hotkeyTag: "DD" },
      { id: "alpha-pulse", label: "Alpha Pulse ($0)", icon: "⚡", hotkeyTag: "ALPHA" },
      { id: "congress-trading", label: "Congress Trades", icon: "🏛️", hotkeyTag: "CAP" },
      { id: "insider-trading", label: "Insider Blotter", icon: "🕵️", hotkeyTag: "INS" },
      { id: "social-sentiment", label: "Sentiment Index", icon: "💬", hotkeyTag: "SENT" },
      { id: "ai-debate", label: "4-Agent Council", icon: "⚖️", shortcut: "F11", hotkeyTag: "AI" },
    ],
  },
];

export type CanonicalWorkspace = "INTELLIGENCE" | "MARKETS" | "EXECUTION";

export interface WorkspaceGroup {
  id: CanonicalWorkspace;
  label: string;
  icon: string;
  primaryView: PanelView;
  views: Array<{
    id: PanelView;
    label: string;
    icon: string;
    shortcut?: string;
  }>;
}

export const CANONICAL_WORKSPACES: WorkspaceGroup[] = [
  {
    id: "MARKETS",
    label: "Markets",
    icon: "📊",
    primaryView: "dashboard",
    views: [
      { id: "dashboard", label: "Workstation", icon: "🖥️", shortcut: "F1" },
      { id: "global-markets", label: "World Bourses", icon: "🌐" },
      { id: "charts", label: "Charts 60 FPS", icon: "📈", shortcut: "F8" },
      { id: "options", label: "Options & Greeks", icon: "⚙️", shortcut: "F10" },
    ],
  },
  {
    id: "INTELLIGENCE",
    label: "Risk & Intel",
    icon: "🛡️",
    primaryView: "macro-risk",
    views: [
      { id: "macro-risk", label: "Tail Risk", icon: "⚠️", shortcut: "F2" },
      { id: "cyber-radar", label: "Cyber Warfare", icon: "🛡️", shortcut: "F7" },
      { id: "nuclear-radar", label: "Nuclear CTBTO", icon: "☢️" },
      { id: "geopolitics", label: "3D Earth Globe", icon: "🌍", shortcut: "F5" },
    ],
  },
  {
    id: "EXECUTION",
    label: "Execution",
    icon: "⚡",
    primaryView: "oms-ems",
    views: [
      { id: "oms-ems", label: "Order Bridge DMA", icon: "⚡", shortcut: "F4" },
      { id: "portfolio", label: "Portfolio P&L", icon: "💼", shortcut: "F3" },
      { id: "ai-debate", label: "4-Agent Council", icon: "⚖️", shortcut: "F11" },
      { id: "briefing", label: "Audio Briefing", icon: "🎙️", shortcut: "F12" },
    ],
  },
];

export function getWorkspaceForView(view: PanelView): CanonicalWorkspace {
  if (
    [
      "macro-risk",
      "cyber-radar",
      "fcds-command",
      "sovereign-verticals",
      "nuclear-radar",
      "geopolitics",
      "congress-trading",
      "insider-trading",
      "social-sentiment",
    ].includes(view)
  ) {
    return "INTELLIGENCE";
  }
  if (
    [
      "oms-ems",
      "portfolio",
      "backtest",
      "ai-debate",
      "gen-ui",
      "quant-copilot",
    ].includes(view)
  ) {
    return "EXECUTION";
  }
  return "MARKETS";
}

function findCategoryForView(view: PanelView): NavCategory {
  for (const group of BLOOMBERG_NAV_GROUPS) {
    if (group.views.some((v) => v.id === view)) {
      return group.id;
    }
  }
  return "MARKETS";
}

export default function WorkspaceSubNav() {
  const { activeView, setActiveView } = useIDEStore();
  const currentCategory = findCategoryForView(activeView);
  const [selectedCategory, setSelectedCategory] = useState<NavCategory>(currentCategory);

  // Sync selectedCategory when activeView changes from external events
  React.useEffect(() => {
    setSelectedCategory(findCategoryForView(activeView));
  }, [activeView]);

  const activeGroup =
    BLOOMBERG_NAV_GROUPS.find((g) => g.id === selectedCategory) || BLOOMBERG_NAV_GROUPS[0];

  return (
    <nav
      aria-label="Bloomberg Workstation Categorized Navigation"
      className="bg-[#050810]/95 border-b border-slate-800/90 text-xs select-none backdrop-blur-md shrink-0 z-30"
    >
      {/* Category Level Bar */}
      <div className="h-7 px-3 flex items-center justify-between border-b border-white/[0.04] overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          {BLOOMBERG_NAV_GROUPS.map((group) => {
            const isCategoryActive = selectedCategory === group.id;
            return (
              <button
                key={group.id}
                onClick={() => {
                  cyberSound.playClick();
                  setSelectedCategory(group.id);
                  // Also switch to primary view if not currently in this category
                  if (findCategoryForView(activeView) !== group.id && group.views.length > 0) {
                    setActiveView(group.views[0].id);
                  }
                }}
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold tracking-wide transition-all flex items-center gap-1.5 ${
                  isCategoryActive
                    ? "bg-white/10 text-white shadow-sm border border-white/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                }`}
                style={isCategoryActive ? { color: group.color, borderColor: `${group.color}40` } : {}}
              >
                <span className="text-xs">{group.icon}</span>
                <span>{group.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-3 text-[10px] font-mono text-slate-400 shrink-0">
          <span>
            Quick Switch: <kbd className="text-emerald-400 font-bold">⌘K</kbd>
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            60 FPS STREAMING
          </span>
        </div>
      </div>

      {/* Sub-Views Level Bar */}
      <div className="h-6 px-3 bg-[#03060d]/90 flex items-center gap-1 overflow-x-auto no-scrollbar">
        <span
          className="text-[9px] font-mono font-bold tracking-widest uppercase mr-2 shrink-0"
          style={{ color: activeGroup.color }}
        >
          {activeGroup.id} &gt;
        </span>

        {activeGroup.views.map((v) => {
          const isActive = activeView === v.id;
          return (
            <button
              key={v.id}
              onClick={() => {
                cyberSound.playClick();
                setActiveView(v.id);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all flex items-center gap-1 shrink-0 ${
                isActive
                  ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 shadow-xs"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <span>{v.icon}</span>
              <span>{v.label}</span>
              {v.hotkeyTag && (
                <span className="text-[8px] px-1 py-0.2 rounded bg-black/40 text-slate-400 border border-white/10">
                  {v.hotkeyTag}
                </span>
              )}
              {v.shortcut && (
                <span className="text-[8px] text-amber-400 font-bold">
                  [{v.shortcut}]
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
