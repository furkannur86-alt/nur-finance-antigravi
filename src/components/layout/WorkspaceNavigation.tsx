"use client";

import React, { useMemo } from "react";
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

const WORKSPACE_TRANSLATIONS: Record<string, Record<CanonicalWorkspace, { label: string; views: Record<string, string> }>> = {
  en: {
    INTELLIGENCE: {
      label: "Global Intelligence",
      views: {
        geopolitics: "3D Earth Globe",
        "cyber-radar": "Cyber Warfare",
        "nuclear-radar": "Nuclear / CTBTO",
        "macro-risk": "Tail Risk",
      },
    },
    MARKETS: {
      label: "Markets & Financials",
      views: {
        charts: "Charts (GP)",
        fundamentals: "XBRL Financials (FA)",
        screener: "Stock Screener (EQS)",
        options: "Options & GEX",
        "economic-data": "FRED Macro (ECO)",
        "global-markets": "World Indices",
      },
    },
    EXECUTION: {
      label: "Quant & Execution",
      views: {
        "oms-ems": "Order Bridge (EMSX)",
        "quant-copilot": "AI Copilot",
        "ai-debate": "4-Agent Debate",
        backtest: "DSR Backtester",
        portfolio: "Portfolio & Kelly",
        "gen-ui": "Generative UI",
      },
    },
  },
  de: {
    INTELLIGENCE: {
      label: "Globale Aufklärung",
      views: {
        geopolitics: "3D Weltkugel",
        "cyber-radar": "Cyber-Radar",
        "nuclear-radar": "Nuklear / CTBTO",
        "macro-risk": "Tail-Risiko",
      },
    },
    MARKETS: {
      label: "Märkte & Bilanzen",
      views: {
        charts: "Charts (GP)",
        fundamentals: "XBRL Bilanzen (FA)",
        screener: "Aktien-Screener (EQS)",
        options: "Optionen & GEX",
        "economic-data": "FRED Makro (ECO)",
        "global-markets": "Weltindizes",
      },
    },
    EXECUTION: {
      label: "Quant & Ausführung",
      views: {
        "oms-ems": "Orderbrücke (EMSX)",
        "quant-copilot": "KI-Copilot",
        "ai-debate": "4-Agenten-Debatte",
        backtest: "DSR Backtester",
        portfolio: "Portfolio & Kelly",
        "gen-ui": "Generative UI",
      },
    },
  },
  tr: {
    INTELLIGENCE: {
      label: "Küresel İstihbarat",
      views: {
        geopolitics: "3D Dünya Küresi",
        "cyber-radar": "Siber Harp",
        "nuclear-radar": "Nükleer / CTBTO",
        "macro-risk": "Kuyruk Riski",
      },
    },
    MARKETS: {
      label: "Piyasa & Bilanço",
      views: {
        charts: "Grafikler (GP)",
        fundamentals: "XBRL Bilanço (FA)",
        screener: "Hisse Tarama (EQS)",
        options: "Opsiyon & GEX",
        "economic-data": "FRED Makro (ECO)",
        "global-markets": "Dünya Endeksleri",
      },
    },
    EXECUTION: {
      label: "Quant & İcra",
      views: {
        "oms-ems": "Emir Köprüsü (EMSX)",
        "quant-copilot": "AI Copilot",
        "ai-debate": "4-Ajan Münazara",
        backtest: "DSR Backtester",
        portfolio: "Portföy & Kelly",
        "gen-ui": "Generative UI",
      },
    },
  },
  es: {
    INTELLIGENCE: {
      label: "Inteligencia Global",
      views: {
        geopolitics: "Globo Terráqueo 3D",
        "cyber-radar": "Guerra Cibernética",
        "nuclear-radar": "Nuclear / CTBTO",
        "macro-risk": "Riesgo de Cola",
      },
    },
    MARKETS: {
      label: "Mercados y Balances",
      views: {
        charts: "Gráficos (GP)",
        fundamentals: "Balances XBRL (FA)",
        screener: "Filtro de Acciones (EQS)",
        options: "Opciones y GEX",
        "economic-data": "FRED Macro (ECO)",
        "global-markets": "Índices Globales",
      },
    },
    EXECUTION: {
      label: "Quant y Ejecución",
      views: {
        "oms-ems": "Puente de Órdenes (EMSX)",
        "quant-copilot": "Copiloto IA",
        "ai-debate": "Debate de 4 Agentes",
        backtest: "Backtester DSR",
        portfolio: "Cartera y Kelly",
        "gen-ui": "UI Generativa",
      },
    },
  },
};

const BASE_WORKSPACES: WorkspaceGroup[] = [
  {
    id: "INTELLIGENCE",
    label: "Global Intelligence",
    icon: "🌍",
    primaryView: "geopolitics",
    views: [
      { id: "geopolitics", label: "3D Earth Globe", icon: "🌐", shortcut: "F5" },
      { id: "cyber-radar", label: "Cyber Warfare", icon: "🛡️", shortcut: "F7" },
      { id: "nuclear-radar", label: "Nuclear / CTBTO", icon: "☢️" },
      { id: "macro-risk", label: "Tail Risk", icon: "⚠️", shortcut: "F2" },
    ],
  },
  {
    id: "MARKETS",
    label: "Markets & Financials",
    icon: "📈",
    primaryView: "charts",
    views: [
      { id: "charts", label: "Charts (GP)", icon: "📈", shortcut: "F8" },
      { id: "fundamentals", label: "XBRL Financials (FA)", icon: "📋" },
      { id: "screener", label: "Stock Screener (EQS)", icon: "🔍" },
      { id: "options", label: "Options & GEX", icon: "⚙️", shortcut: "F10" },
      { id: "economic-data", label: "FRED Macro (ECO)", icon: "🏦", shortcut: "F6" },
      { id: "global-markets", label: "World Indices", icon: "🌐" },
    ],
  },
  {
    id: "EXECUTION",
    label: "Quant & Execution",
    icon: "⚡",
    primaryView: "oms-ems",
    views: [
      { id: "oms-ems", label: "Order Bridge (EMSX)", icon: "⚡", shortcut: "F4" },
      { id: "quant-copilot", label: "AI Copilot", icon: "🤖" },
      { id: "ai-debate", label: "4-Agent Debate", icon: "⚖️", shortcut: "F12" },
      { id: "backtest", label: "DSR Backtester", icon: "⏪" },
      { id: "portfolio", label: "Portfolio & Kelly", icon: "💼", shortcut: "F3" },
      { id: "gen-ui", label: "Generative UI", icon: "🧬" },
    ],
  },
];

export const CANONICAL_WORKSPACES = BASE_WORKSPACES;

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
 * Displays only the focused sub-tools for the active workspace with dynamic multi-language adaptation.
 */
export default function WorkspaceSubNav() {
  const { activeView, setActiveView, locale } = useIDEStore();
  const currentWorkspace = getWorkspaceForView(activeView);

  const lang = (locale || "en").toLowerCase().slice(0, 2);
  const dict = WORKSPACE_TRANSLATIONS[lang] || WORKSPACE_TRANSLATIONS.en;

  const localizedWorkspaces = useMemo<WorkspaceGroup[]>(() => {
    return BASE_WORKSPACES.map((group) => {
      const gTrans = dict[group.id];
      return {
        ...group,
        label: gTrans?.label || group.label,
        views: group.views.map((v) => ({
          ...v,
          label: gTrans?.views[v.id] || v.label,
        })),
      };
    });
  }, [dict]);

  const activeGroup =
    localizedWorkspaces.find((g) => g.id === currentWorkspace) || localizedWorkspaces[0];

  const quickNavLabel = lang === "de" ? "Schnellmenü" : lang === "tr" ? "Kısayol Menüsü" : lang === "es" ? "Menú Rápido" : "Command Menu";
  const liveLabel = lang === "de" ? "● Live-Feed" : lang === "tr" ? "● Canlı Akış" : lang === "es" ? "● En Vivo" : "● Live Feed";
  const navAria = lang === "de" ? "Arbeitsbereich-Tools" : lang === "tr" ? "Çalışma Alanı Alt Araçları" : lang === "es" ? "Herramientas de Espacio de Trabajo" : "Workspace Sub-Tools";

  return (
    <nav
      aria-label={navAria}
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
              aria-label={`${v.label}${v.shortcut ? ` (${v.shortcut})` : ""}`}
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
        <span>{quickNavLabel}: <kbd className="text-slate-300">⌘K</kbd></span>
        <span className="text-emerald-400">{liveLabel}</span>
      </div>
    </nav>
  );
}

