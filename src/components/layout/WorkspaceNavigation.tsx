"use client";

import React from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import { cyberSound } from "@/lib/audio/sound-synth";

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
    id: "INTELLIGENCE",
    label: "Küresel İstihbarat",
    icon: "🌍",
    primaryView: "geopolitics",
    views: [
      { id: "geopolitics", label: "3D Dünya Küresi", icon: "🌐", shortcut: "F5" },
      { id: "cyber-radar", label: "Siber Harp", icon: "🛡️", shortcut: "F7" },
      { id: "nuclear-radar", label: "Nükleer / CTBTO", icon: "☢️" },
      { id: "macro-risk", label: "Kuyruk Riski", icon: "⚠️", shortcut: "F2" },
    ],
  },
  {
    id: "MARKETS",
    label: "Piyasa & Bilanço",
    icon: "📈",
    primaryView: "charts",
    views: [
      { id: "charts", label: "Grafikler (GP)", icon: "📈", shortcut: "F8" },
      { id: "fundamentals", label: "XBRL Bilanço (FA)", icon: "📋" },
      { id: "screener", label: "Hisse Tarama (EQS)", icon: "🔍" },
      { id: "options", label: "Opsiyon & GEX", icon: "⚙️", shortcut: "F10" },
      { id: "economic-data", label: "FRED Makro (ECO)", icon: "🏦", shortcut: "F6" },
      { id: "global-markets", label: "Dünya Endeksleri", icon: "🌐" },
    ],
  },
  {
    id: "EXECUTION",
    label: "Quant & İcra",
    icon: "⚡",
    primaryView: "oms-ems",
    views: [
      { id: "oms-ems", label: "Emir Köprüsü (EMSX)", icon: "⚡", shortcut: "F4" },
      { id: "quant-copilot", label: "AI Copilot", icon: "🤖" },
      { id: "ai-debate", label: "4-Ajan Münazara", icon: "⚖️", shortcut: "F12" },
      { id: "backtest", label: "DSR Backtester", icon: "⏪" },
      { id: "portfolio", label: "Portföy & Kelly", icon: "💼", shortcut: "F3" },
      { id: "gen-ui", label: "Generative UI", icon: "🧬" },
    ],
  },
];

export function getWorkspaceForView(view: PanelView): CanonicalWorkspace {
  if (["geopolitics", "cyber-radar", "nuclear-radar", "macro-risk", "alerts"].includes(view)) {
    return "INTELLIGENCE";
  }
  if (
    [
      "charts",
      "fundamentals",
      "screener",
      "options",
      "economic-data",
      "global-markets",
      "news-feed",
      "data-ingest",
      "sovereign-desk",
      "briefing",
      "news",
      "research",
    ].includes(view)
  ) {
    return "MARKETS";
  }
  return "EXECUTION";
}

/**
 * Clean, modern Progressive Disclosure Sub-Navigation Bar (Height: 30px)
 * Displays only the focused sub-tools for the active workspace.
 */
export default function WorkspaceSubNav() {
  const { activeView, setActiveView } = useIDEStore();
  const currentWorkspace = getWorkspaceForView(activeView);
  const activeGroup =
    CANONICAL_WORKSPACES.find((g) => g.id === currentWorkspace) || CANONICAL_WORKSPACES[0];

  return (
    <nav
      aria-label="Çalışma Alanı Alt Araçları"
      className="h-7 px-3 bg-slate-950/90 border-b border-slate-800/80 flex items-center justify-between text-xs select-none backdrop-blur-md shrink-0"
    >
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar" role="tablist">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mr-1.5 hidden sm:inline">
          {activeGroup.label}:
        </span>
        {activeGroup.views.map((v) => {
          const isActive = activeView === v.id;
          return (
            <button
              key={v.id}
              role="tab"
              aria-selected={isActive}
              aria-label={`${v.label} panelini aç${v.shortcut ? ` (${v.shortcut})` : ""}`}
              onClick={() => {
                cyberSound.playClick();
                setActiveView(v.id);
              }}
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium transition-all flex items-center gap-1.5 focus-visible:ring-1 focus-visible:ring-emerald-400 focus-visible:outline-none ${
                isActive
                  ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <span className="text-xs" aria-hidden="true">{v.icon}</span>
              <span className="whitespace-nowrap">{v.label}</span>
              {v.shortcut && (
                <span className="text-[9px] text-slate-400 border border-slate-700/80 rounded px-1 hidden md:inline">
                  {v.shortcut}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-[10px] font-mono text-slate-400 hidden xl:flex items-center gap-3">
        <span>Kısayol Menüsü: <kbd className="text-slate-300">⌘K</kbd></span>
        <span className="text-emerald-400">● Canlı Akış</span>
      </div>
    </nav>
  );
}

