"use client";

import React, { useEffect, useRef, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";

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
  const activeCategory = findCategoryForView(activeView);
  const [openCategory, setOpenCategory] = useState<NavCategory | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenCategory(null);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenCategory(null);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const activeGroup =
    BLOOMBERG_NAV_GROUPS.find((g) => g.id === activeCategory) || BLOOMBERG_NAV_GROUPS[0];
  const activeItem = activeGroup.views.find((v) => v.id === activeView);

  return (
    <nav
      ref={navRef}
      aria-label="Institutional Desk Menu"
      className="h-7 px-2.5 bg-[#06070b] border-b border-zinc-800/90 text-xs select-none shrink-0 z-30 flex items-center justify-between relative"
    >
      {/* Single 28px Dropdown Category Menu Bar (G2) */}
      <div className="flex items-center gap-0.5">
        {BLOOMBERG_NAV_GROUPS.map((group) => {
          const isCategoryActive = activeCategory === group.id;
          const isOpen = openCategory === group.id;
          return (
            <div key={group.id} className="relative">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="menu"
                onClick={() => setOpenCategory(isOpen ? null : group.id)}
                className={`h-6 px-2 rounded text-[11px] font-mono font-semibold tracking-wide transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 cursor-pointer ${
                  isOpen
                    ? "bg-zinc-900 text-white border border-amber-500/50"
                    : isCategoryActive
                    ? "bg-white/[0.06] text-white border border-zinc-700/80"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
                }`}
              >
                <span className="text-[11px]" aria-hidden="true">
                  {group.icon}
                </span>
                <span className="hidden lg:inline">{group.label}</span>
                <span
                  className="text-[8px] opacity-60 ml-0.5"
                  style={isCategoryActive ? { color: group.color, opacity: 1 } : undefined}
                >
                  ▾
                </span>
              </button>

              {isOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-7 w-60 bg-[#080a0f] border border-zinc-700 rounded-lg shadow-2xl p-1 z-50 font-mono"
                >
                  <div className="px-2 py-1 text-[9px] font-bold tracking-widest uppercase border-b border-zinc-800/90 flex items-center justify-between">
                    <span style={{ color: group.color }}>{group.label}</span>
                    <span className="text-zinc-500">{group.views.length} DESKS</span>
                  </div>
                  <div className="py-0.5 space-y-0.5">
                    {group.views.map((v) => {
                      const isCurrent = activeView === v.id;
                      return (
                        <button
                          key={v.id}
                          role="menuitem"
                          type="button"
                          onClick={() => {
                            setActiveView(v.id);
                            setOpenCategory(null);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded text-[11px] flex items-center justify-between transition-colors cursor-pointer ${
                            isCurrent
                              ? "bg-red-600/20 text-white font-bold border border-red-500/45"
                              : "text-slate-300 hover:text-white hover:bg-zinc-900 border border-transparent"
                          }`}
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <span aria-hidden="true">{v.icon}</span>
                            <span className="truncate">{v.label}</span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 ml-2">
                            {v.hotkeyTag && (
                              <span className="text-[9px] px-1 rounded bg-black/70 text-amber-300 border border-amber-500/30 font-bold">
                                {v.hotkeyTag}
                              </span>
                            )}
                            {v.shortcut && (
                              <span className="text-[9px] text-zinc-500">{v.shortcut}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Compact Active Breadcrumb (Zero decorative noise) */}
      <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 shrink-0">
        <span className="uppercase font-bold" style={{ color: activeGroup.color }}>
          {activeGroup.label}
        </span>
        <span className="text-zinc-600">/</span>
        <span className="text-white font-semibold">{activeItem?.label ?? activeView}</span>
      </div>
    </nav>
  );
}
