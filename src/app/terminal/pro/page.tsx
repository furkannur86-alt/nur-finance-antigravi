"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import TopBar from "@/components/layout/TopBar";
import WorkspaceSubNav from "@/components/layout/WorkspaceNavigation";
import Sidebar from "@/components/layout/Sidebar";
import StatusBar from "@/components/layout/StatusBar";
import EditorTabs from "@/components/editor/EditorTabs";
import TerminalPanel from "@/components/terminal/TerminalPanel";
import PortfolioManager from "@/components/portfolio/PortfolioManager";
import DashboardPanel from "@/components/dashboard/DashboardPanel";
import ChartsPanel from "@/components/dashboard/ChartsPanel";
import BacktestPanel from "@/components/backtest/BacktestPanel";
import GlobalMarketsPanel from "@/components/markets/GlobalMarketsPanel";
import EconomicDataPanel from "@/components/markets/EconomicDataPanel";
import DataIngestPanel from "@/components/ingest/DataIngestPanel";
import GeopoliticsPanel from "@/components/geopolitics/GeopoliticsPanel";
import FundamentalsPanel from "@/components/fundamentals/FundamentalsPanel";
import ScreenerPanel from "@/components/screener/ScreenerPanel";
import NewsFeedPanel from "@/components/news/NewsFeedPanel";
import PricingPanel from "@/components/pricing/PricingPanel";
import OptionsPanel from "@/components/derivatives/OptionsPanel";
import AIToolsPanel from "@/components/ai/AIToolsPanel";
import MacroRiskPanel from "@/components/macro/MacroRiskPanel";
import MarketBriefsPanel from "@/components/nfs/MarketBriefsPanel";
import RiskAlertsPanel from "@/components/nfs/RiskAlertsPanel";
import ResearchPanel from "@/components/nfs/ResearchPanel";
import NURTerminalPanel from "@/components/terminal/NURTerminalPanel";
import CommandPalette from "@/components/layout/CommandPalette";
import OMSEMSPanel from "@/components/trading/OMSEMSPanel";
import AIQuantCopilot from "@/components/ai/AIQuantCopilot";
import HUDNotificationSystem from "@/components/alerts/HUDNotificationSystem";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import ComputeAndWalletDock from "@/components/compute/ComputeAndWalletDock";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import VoiceQuantConcierge from "@/components/ai/VoiceQuantConcierge";
import KeyboardShortcutsModal from "@/components/layout/KeyboardShortcutsModal";
import { SwarmTelemetryPanel } from "@/components/swarm/SwarmTelemetryPanel";
import CyberThreatRadarPanel from "@/components/geopolitics/CyberThreatRadarPanel";
import NuclearSeismicPanel from "@/components/geopolitics/NuclearSeismicPanel";
import AIDebateRoomPanel from "@/components/ai/AIDebateRoomPanel";
import GenerativeUIPanel from "@/components/ai/GenerativeUIPanel";
import ForensicSupplyReplayPanel from "@/components/fundamentals/ForensicSupplyReplayPanel";
import FloatingPiPTV from "@/components/media/FloatingPiPTV";
import SovereignV6TelemetryPanel from "@/components/quant/SovereignV6TelemetryPanel";
import GraphifyKnowledgePanel from "@/components/graphify/GraphifyKnowledgePanel";

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false });

const MIN_CONSOLE_HEIGHT = 80;
const MAX_CONSOLE_HEIGHT = 500;
const DEFAULT_CONSOLE_HEIGHT = 200;

const FULLSCREEN_VIEWS = [
  "global-markets", "economic-data", "data-ingest", "geopolitics",
  "fundamentals", "screener", "news-feed", "pricing",
  "options", "ai-tools", "news", "alerts", "research", "terminal",
  "macro-risk", "oms-ems", "quant-copilot", "swarm",
  "cyber-radar", "nuclear-radar", "ai-debate", "gen-ui", "forensic-quant",
  "sovereign-v6", "graphify",
];

export default function Home() {
  const {
    activeView,
    setActiveView,
    secondarySplitView,
    setSecondarySplitView,
    activeSymbol,
    setActiveSymbol,
    sidebarOpen,
    depinDockOpen,
    toggleDePINDock,
    sov6DrawerOpen,
    toggleSov6Drawer,
    tickerVisible,
    addConsoleMessage,
    consoleMessages,
  } = useIDEStore();
  const didInit = useRef(false);
  const [consoleHeight, setConsoleHeight] = useState(DEFAULT_CONSOLE_HEIGHT);
  const [consoleCollapsed, setConsoleCollapsed] = useState(false);
  const [isPopoutMode, setIsPopoutMode] = useState(false);
  const [showSov6Strip, setShowSov6Strip] = useState(false);
  const dragging = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const popout = urlParams.get("popout");
      const viewParam = urlParams.get("view");
      const splitParam = urlParams.get("split");
      const symParam = urlParams.get("symbol");
      if (symParam) {
        setActiveSymbol(symParam);
      }
      if (popout) {
        setActiveView(popout as PanelView);
        setIsPopoutMode(true);
      } else if (viewParam) {
        setActiveView(viewParam as PanelView);
      } else {
        // Kanonik açılış görünümü: NUR Earth 3D Küresel Çatışma & Boğazlar Radarı
        setActiveView("geopolitics");
      }
      if (splitParam) {
        setSecondarySplitView(splitParam as PanelView);
      }

      if ("BroadcastChannel" in window) {
        const bc = new BroadcastChannel("nur_terminal_sync_v5");
        bc.onmessage = (ev) => {
          if (ev.data?.type === "SYMBOL_SYNC" && ev.data?.symbol) {
            setActiveSymbol(ev.data.symbol);
          }
        };
        return () => bc.close();
      }
    }
  }, [setActiveView, setActiveSymbol]);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    if (consoleMessages.length === 0) {
      addConsoleMessage({ type: "info", text: "NUR Finance Sovereign Terminal OS v5.0 (Doctoral Edition)" });
      addConsoleMessage({ type: "success", text: "6-Layer Free NUR AI Mesh, 85+ Bloomberg/Reuters Codes, Cyber/Nuclear GTCRA & 4-Agent Debate Ready." });
    }
  }, [addConsoleMessage, consoleMessages.length]);

  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    startY.current = e.clientY;
    startHeight.current = consoleHeight;
    document.body.style.cursor = "ns-resize";
    document.body.style.userSelect = "none";

    function onMove(ev: MouseEvent) {
      if (!dragging.current) return;
      const delta = startY.current - ev.clientY;
      const next = Math.max(MIN_CONSOLE_HEIGHT, Math.min(MAX_CONSOLE_HEIGHT, startHeight.current + delta));
      setConsoleHeight(next);
    }
    function onUp() {
      dragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [consoleHeight]);

  const showConsole = !FULLSCREEN_VIEWS.includes(activeView) && !secondarySplitView;

  const renderPanelByView = (view: PanelView) => {
    switch (view) {
      case "dashboard":
        return <DashboardPanel />;
      case "portfolio":
        return <PortfolioManager />;
      case "charts":
        return <ChartsPanel />;
      case "backtest":
        return <BacktestPanel />;
      case "oms-ems":
        return <OMSEMSPanel />;
      case "quant-copilot":
        return <AIQuantCopilot />;
      case "swarm":
        return <SwarmTelemetryPanel />;
      case "cyber-radar":
        return <CyberThreatRadarPanel />;
      case "nuclear-radar":
        return <NuclearSeismicPanel />;
      case "ai-debate":
        return <AIDebateRoomPanel />;
      case "gen-ui":
        return <GenerativeUIPanel />;
      case "forensic-quant":
        return <ForensicSupplyReplayPanel />;
      case "graphify":
        return <GraphifyKnowledgePanel />;
      case "sovereign-v6":
        return <SovereignV6TelemetryPanel />;
      case "global-markets":
        return <GlobalMarketsPanel />;
      case "economic-data":
        return <EconomicDataPanel />;
      case "data-ingest":
        return <DataIngestPanel />;
      case "geopolitics":
        return <GeopoliticsPanel />;
      case "fundamentals":
        return <FundamentalsPanel />;
      case "screener":
        return <ScreenerPanel />;
      case "news-feed":
        return <NewsFeedPanel />;
      case "pricing":
        return <PricingPanel />;
      case "options":
        return <OptionsPanel />;
      case "ai-tools":
        return <AIToolsPanel />;
      case "macro-risk":
        return <MacroRiskPanel />;
      case "news":
        return <MarketBriefsPanel />;
      case "alerts":
        return <RiskAlertsPanel />;
      case "research":
        return <ResearchPanel />;
      case "terminal":
        return <NURTerminalPanel />;
      case "editor":
      default:
        return (
          <div className="flex flex-col flex-1 min-h-0">
            <EditorTabs />
            <div className="flex-1 min-h-0">
              <CodeEditor />
            </div>
          </div>
        );
    }
  };

  if (isPopoutMode) {
    return (
      <div className="w-screen h-screen bg-black overflow-auto select-text font-sans">
        {renderPanelByView(activeView)}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen relative overflow-hidden" style={{ background: "var(--ag-bg)" }}>
      <CommandPalette />
      <HUDNotificationSystem />
      {tickerVisible && <Quantum2126Ticker />}
      <ComplianceBanner compact={true} defaultDismissed={true} />
      <TopBar />
      <WorkspaceSubNav />

      {/* FLYOUT DRAWER: NCC Closed-Loop Credits & Web3 Vault (Only when toggled) */}
      {depinDockOpen && (
        <div className="z-50 relative border-b border-emerald-500/40 shadow-2xl bg-[#080c14]/98 backdrop-blur-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between px-3 py-1 bg-emerald-950/40 border-b border-emerald-500/20 text-[10px] font-mono">
            <span className="text-emerald-400 font-bold">🎫 NCC CREDITS &amp; NON-CUSTODIAL WEB3 VAULT</span>
            <button
              onClick={toggleDePINDock}
              className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold"
            >
              ✕ Kapat
            </button>
          </div>
          <ComputeAndWalletDock />
        </div>
      )}

      {/* FLYOUT DRAWER: Sovereign v6 Telemetry Panel (Only when toggled) */}
      {sov6DrawerOpen && (
        <div className="z-50 relative border-b border-amber-500/40 shadow-2xl bg-[#05080D]/98 backdrop-blur-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between px-3 py-1 bg-amber-950/40 border-b border-amber-500/20 text-[10px] font-mono">
            <span className="text-amber-400 font-bold">⚡ SOVEREIGN v6.5 DOKTORA TELEMETRİSİ</span>
            <button
              onClick={toggleSov6Drawer}
              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold"
            >
              ✕ Kapat
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto p-2">
            <SovereignV6TelemetryPanel symbol={activeSymbol || "THYAO"} />
          </div>
        </div>
      )}
      <div className="flex flex-1 min-h-0">
        {sidebarOpen && <Sidebar />}
        <div className="flex flex-col flex-1 min-w-0">
          {secondarySplitView ? (
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-x divide-emerald-500/25 overflow-hidden">
              <div className="h-full min-h-0 overflow-auto relative">
                {renderPanelByView(activeView)}
              </div>
              <div className="h-full min-h-0 overflow-auto relative">
                <button
                  onClick={() => setSecondarySplitView(null)}
                  className="absolute top-2 right-3 z-30 px-2 py-0.5 rounded bg-black/80 hover:bg-red-500/30 text-slate-300 hover:text-white border border-white/15 text-[10px] font-mono"
                  title="Sağ Ekranı Kapat"
                >
                  ✕ Bölünmüş Ekranı Kapat
                </button>
                {renderPanelByView(secondarySplitView)}
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-auto">{renderPanelByView(activeView)}</div>
          )}
          {showConsole && (
            <>
              <div
                onMouseDown={onDragStart}
                onDoubleClick={() => setConsoleCollapsed((c) => !c)}
                className="h-1 cursor-ns-resize hover:bg-[var(--ag-accent)] transition-colors flex-shrink-0"
                style={{ background: "var(--ag-border)" }}
                title="Drag to resize, double-click to toggle"
              />
              <div style={{ height: consoleCollapsed ? 0 : consoleHeight, overflow: "hidden" }}>
                <TerminalPanel />
              </div>
            </>
          )}
        </div>
      </div>
      <StatusBar />
      <FloatingPiPTV />
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />
    </div>
  );
}
