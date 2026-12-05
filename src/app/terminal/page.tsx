"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import {
  TIER_CATALOG,
  getRequiredTierForPanel,
  isPanelUnlockedForTier,
} from "@/lib/config/tierCatalog";
import { fetchMarketCached } from "@/lib/market/marketClientCache";
import TopBar from "@/components/layout/TopBar";
import WorkspaceSubNav from "@/components/layout/WorkspaceNavigation";
import Sidebar from "@/components/layout/Sidebar";
import StatusBar from "@/components/layout/StatusBar";
import EditorTabs from "@/components/editor/EditorTabs";
import TerminalPanel from "@/components/terminal/TerminalPanel";
import CommandPalette from "@/components/layout/CommandPalette";
import HUDNotificationSystem from "@/components/alerts/HUDNotificationSystem";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import VoiceQuantConcierge from "@/components/ai/VoiceQuantConcierge";
import KeyboardShortcutsModal from "@/components/layout/KeyboardShortcutsModal";
import FloatingWindowManager from "@/components/layout/FloatingWindowManager";
import MobileBottomDock from "@/components/layout/MobileBottomDock";
import { PanelErrorBoundary } from "@/components/terminal/PanelShell";
import {
  buildGeoFinancialSignals,
  normalizeSignalTicker,
} from "@/lib/geo/geoFinancialBridge";

const PanelFallback = () => (
  <div className="flex items-center justify-center h-full min-h-[240px] text-xs font-mono text-slate-400">
    Loading module...
  </div>
);

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false, loading: PanelFallback });
const PortfolioManager = dynamic(() => import("@/components/portfolio/PortfolioManager"), { ssr: false, loading: PanelFallback });
const DashboardPanel = dynamic(() => import("@/components/dashboard/DashboardPanel"), { ssr: false, loading: PanelFallback });
const ChartsPanel = dynamic(() => import("@/components/dashboard/ChartsPanel"), { ssr: false, loading: PanelFallback });
const BacktestPanel = dynamic(() => import("@/components/backtest/BacktestPanel"), { ssr: false, loading: PanelFallback });
const GlobalMarketsPanel = dynamic(() => import("@/components/markets/GlobalMarketsPanel"), { ssr: false, loading: PanelFallback });
const EconomicDataPanel = dynamic(() => import("@/components/markets/EconomicDataPanel"), { ssr: false, loading: PanelFallback });
const DataIngestPanel = dynamic(() => import("@/components/ingest/DataIngestPanel"), { ssr: false, loading: PanelFallback });
const GeopoliticsPanel = dynamic(() => import("@/components/geopolitics/GeopoliticsPanel"), { ssr: false, loading: PanelFallback });
const FundamentalsPanel = dynamic(() => import("@/components/fundamentals/FundamentalsPanel"), { ssr: false, loading: PanelFallback });
const ScreenerPanel = dynamic(() => import("@/components/screener/ScreenerPanel"), { ssr: false, loading: PanelFallback });
const NewsFeedPanel = dynamic(() => import("@/components/news/NewsFeedPanel"), { ssr: false, loading: PanelFallback });
const PricingPanel = dynamic(() => import("@/components/pricing/PricingPanel"), { ssr: false, loading: PanelFallback });
const OptionsPanel = dynamic(() => import("@/components/derivatives/OptionsPanel"), { ssr: false, loading: PanelFallback });
const AIToolsPanel = dynamic(() => import("@/components/ai/AIToolsPanel"), { ssr: false, loading: PanelFallback });
const MacroRiskPanel = dynamic(() => import("@/components/macro/MacroRiskPanel"), { ssr: false, loading: PanelFallback });
const MarketBriefsPanel = dynamic(() => import("@/components/nfs/MarketBriefsPanel"), { ssr: false, loading: PanelFallback });
const RiskAlertsPanel = dynamic(() => import("@/components/nfs/RiskAlertsPanel"), { ssr: false, loading: PanelFallback });
const ResearchPanel = dynamic(() => import("@/components/nfs/ResearchPanel"), { ssr: false, loading: PanelFallback });
const NURTerminalPanel = dynamic(() => import("@/components/terminal/NURTerminalPanel"), { ssr: false, loading: PanelFallback });
const OMSEMSPanel = dynamic(() => import("@/components/trading/OMSEMSPanel"), { ssr: false, loading: PanelFallback });
const AIQuantCopilot = dynamic(() => import("@/components/ai/AIQuantCopilot"), { ssr: false, loading: PanelFallback });
const SwarmTelemetryPanel = dynamic(
  () => import("@/components/swarm/SwarmTelemetryPanel").then((m) => m.SwarmTelemetryPanel),
  { ssr: false, loading: PanelFallback }
);
const CyberThreatRadarPanel = dynamic(() => import("@/components/geopolitics/CyberThreatRadarPanel"), { ssr: false, loading: PanelFallback });
const NuclearSeismicPanel = dynamic(() => import("@/components/geopolitics/NuclearSeismicPanel"), { ssr: false, loading: PanelFallback });
const AIDebateRoomPanel = dynamic(() => import("@/components/ai/AIDebateRoomPanel"), { ssr: false, loading: PanelFallback });
const GenerativeUIPanel = dynamic(() => import("@/components/ai/GenerativeUIPanel"), { ssr: false, loading: PanelFallback });
const ForensicSupplyReplayPanel = dynamic(() => import("@/components/fundamentals/ForensicSupplyReplayPanel"), { ssr: false, loading: PanelFallback });
const FloatingPiPTV = dynamic(() => import("@/components/media/FloatingPiPTV"), { ssr: false });
const MorningBriefingPanel = dynamic(() => import("@/components/briefing/MorningBriefingPanel"), { ssr: false, loading: PanelFallback });
const SovereignV6TelemetryPanel = dynamic(() => import("@/components/quant/SovereignV6TelemetryPanel"), { ssr: false, loading: PanelFallback });
const GraphifyKnowledgePanel = dynamic(() => import("@/components/graphify/GraphifyKnowledgePanel"), { ssr: false, loading: PanelFallback });
const RegionalDeskPanel = dynamic(() => import("@/components/markets/RegionalDeskPanel"), { ssr: false, loading: PanelFallback });
const WarRoomImpactPanel = dynamic(() => import("@/components/terminal/WarRoomImpactPanel"), { ssr: false, loading: PanelFallback });
const EditorialVideoInjectionPanel = dynamic(() => import("@/components/terminal/EditorialVideoInjectionPanel"), { ssr: false, loading: PanelFallback });
const MediaProductionPanel = dynamic(() => import("@/components/terminal/MediaProductionPanel"), { ssr: false, loading: PanelFallback });
const MediaLibraryPanel = dynamic(() => import("@/components/media/MediaLibraryPanel"), { ssr: false, loading: PanelFallback });
const AlphaPulsePanel = dynamic(() => import("@/components/intelligence/AlphaPulsePanel"), { ssr: false, loading: PanelFallback });
const ProvenanceDossierPanel = dynamic(() => import("@/components/intelligence/ProvenanceDossierPanel"), { ssr: false, loading: PanelFallback });
const ResearchMatrixPanel = dynamic(() => import("@/components/intelligence/ResearchMatrixPanel"), { ssr: false, loading: PanelFallback });
const PortfolioAttributionPanel = dynamic(() => import("@/components/analysis/PortfolioAttributionPanel"), { ssr: false, loading: PanelFallback });
const SupplyChainPanel = dynamic(() => import("@/components/analysis/SupplyChainPanel"), { ssr: false, loading: PanelFallback });
const YieldCurvePanel = dynamic(() => import("@/components/analysis/YieldCurvePanel"), { ssr: false, loading: PanelFallback });
const SectorHeatmapPanel = dynamic(() => import("@/components/analysis/SectorHeatmapPanel"), { ssr: false, loading: PanelFallback });
const EarningsCalendarPanel = dynamic(() => import("@/components/analysis/EarningsCalendarPanel"), { ssr: false, loading: PanelFallback });
const CongressTradingPanel = dynamic(() => import("@/components/analysis/CongressTradingPanel"), { ssr: false, loading: PanelFallback });
const CorrelationMatrixPanel = dynamic(() => import("@/components/analysis/CorrelationMatrixPanel"), { ssr: false, loading: PanelFallback });
const VolatilitySurfacePanel = dynamic(() => import("@/components/analysis/VolatilitySurfacePanel"), { ssr: false, loading: PanelFallback });
const BacktestResultsPanel = dynamic(() => import("@/components/analysis/BacktestResultsPanel"), { ssr: false, loading: PanelFallback });
const InsiderTradingPanel = dynamic(() => import("@/components/analysis/InsiderTradingPanel"), { ssr: false, loading: PanelFallback });
const ESGScorePanel = dynamic(() => import("@/components/analysis/ESGScorePanel"), { ssr: false, loading: PanelFallback });
const CurrencyMatrixPanel = dynamic(() => import("@/components/analysis/CurrencyMatrixPanel"), { ssr: false, loading: PanelFallback });
const SocialSentimentPanel = dynamic(() => import("@/components/analysis/SocialSentimentPanel"), { ssr: false, loading: PanelFallback });
const EarningsTranscriptPanel = dynamic(() => import("@/components/analysis/EarningsTranscriptPanel"), { ssr: false, loading: PanelFallback });
const ChartReplayPanel = dynamic(() => import("@/components/analysis/ChartReplayPanel"), { ssr: false, loading: PanelFallback });
const CompanyCompsPanel = dynamic(() => import("@/components/analysis/CompanyCompsPanel"), { ssr: false, loading: PanelFallback });
const StyleBoxPanel = dynamic(() => import("@/components/analysis/StyleBoxPanel"), { ssr: false, loading: PanelFallback });
const DCFCalculatorPanel = dynamic(() => import("@/components/analysis/DCFCalculatorPanel"), { ssr: false, loading: PanelFallback });
const SovereignVerticalsPanel = dynamic(() => import("@/components/verticals/SovereignVerticalsPanel"), { ssr: false, loading: PanelFallback });
const NurFcdsCommandPanel = dynamic(() => import("@/components/security/NurFcdsCommandPanel"), { ssr: false, loading: PanelFallback });
const OmnichannelDistributionPanel = dynamic(() => import("@/components/media/OmnichannelDistributionPanel"), { ssr: false, loading: PanelFallback });

const ALT_VIEW_SHORTCUTS: Record<string, PanelView> = {
  "1": "geopolitics",
  "2": "charts",
  "3": "fundamentals",
  "4": "oms-ems",
  "5": "ai-debate",
  "6": "macro-risk",
};

const MIN_CONSOLE_HEIGHT = 80;
const MAX_CONSOLE_HEIGHT = 500;
const DEFAULT_CONSOLE_HEIGHT = 200;

const FULLSCREEN_VIEWS = [
  "dashboard", "alpha-pulse", "dd-dossier", "research-matrix",
  "global-markets", "economic-data", "data-ingest", "geopolitics",
  "fundamentals", "screener", "news-feed", "pricing",
  "options", "ai-tools", "news", "alerts", "research", "terminal",
  "macro-risk", "oms-ems", "quant-copilot", "swarm",
  "cyber-radar", "nuclear-radar", "ai-debate", "gen-ui", "forensic-quant",
  "sovereign-v6", "graphify", "briefing", "sovereign-desk",
  "warroom-gainers", "warroom-losers", "warroom-editorial", "media-production", "media-library",
  "portfolio-attribution", "supply-chain", "yield-curve", "sector-heatmap",
  "earnings-calendar", "congress-trading", "correlation-matrix", "volatility-surface",
  "backtest-results", "insider-trading", "esg-score", "currency-matrix",
  "social-sentiment", "earnings-transcript", "chart-replay", "company-comps",
  "style-box", "dcf-calculator", "sovereign-verticals", "fcds-command", "social-distribution",
];

export default function UnifiedTerminalPage() {
  const {
    activeView,
    setActiveView,
    secondarySplitView,
    setSecondarySplitView,
    activeSymbol,
    setActiveSymbol,
    userTier,
    setUserTier,
    sidebarOpen,
    sov6DrawerOpen,
    toggleSov6Drawer,
    tickerVisible,
    focusMode,
    toggleFocusMode,
    setFocusMode,
    setLinkGroup,
    addConsoleMessage,
    consoleMessages,
  } = useIDEStore();
  const didInit = useRef(false);
  const [consoleHeight, setConsoleHeight] = useState(DEFAULT_CONSOLE_HEIGHT);
  const [consoleCollapsed, setConsoleCollapsed] = useState(false);
  const [isPopoutMode, setIsPopoutMode] = useState(false);
  const [liveVix, setLiveVix] = useState<number | null>(null);
  const dragging = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(0);

  // Always-Open Browser Tab Title (VIX Guard per MASTER §4.4)
  useEffect(() => {
    let active = true;
    const refreshVix = async () => {
      try {
        const res = await fetchMarketCached<{ vix?: number; snapshot?: { vix?: number } }>(
          "/api/market/keyless",
          { ttlMs: 30_000, staleMaxAgeMs: 120_000, skipIfHidden: true }
        );
        const vixVal = res?.vix ?? res?.snapshot?.vix;
        if (active && typeof vixVal === "number" && Number.isFinite(vixVal)) {
          setLiveVix(vixVal);
        }
      } catch {
        // Non-fatal: tab title keeps symbol without polling storm
      }
    };
    refreshVix();
    const timer = setInterval(refreshVix, 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const sym = activeSymbol || "THYAO";
    if (liveVix !== null) {
      document.title =
        liveVix >= 30
          ? `🔴 VIX ${liveVix.toFixed(1)} — Regime Shift | ${sym} — NUR Terminal`
          : `▲ ${sym} | VIX ${liveVix.toFixed(1)} — NUR Terminal`;
    } else {
      document.title = `▲ ${sym} | NUR Finance Terminal`;
    }
  }, [activeSymbol, liveVix]);

  // Alt+1..6 quick workspace switcher
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        toggleFocusMode();
        return;
      }
      const nextView = ALT_VIEW_SHORTCUTS[e.key];
      if (nextView) {
        e.preventDefault();
        setActiveView(nextView);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setActiveView, toggleFocusMode]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const popout = urlParams.get("popout");
      const viewParam = urlParams.get("view");
      const splitParam = urlParams.get("split");
      const symParam = urlParams.get("symbol");
      const groupParam = urlParams.get("group")?.toUpperCase();
      const focusParam = urlParams.get("focus");
      const arcParam = urlParams.get("arc");
      const planParam = urlParams.get("plan") || urlParams.get("tier");
      // Security: never allow unauthenticated URL query params to escalate above Free Observer tier
      if (planParam && (planParam.toLowerCase() === "free" || planParam.toLowerCase() === "observer")) {
        setUserTier("observer");
      } else if (
        process.env.NODE_ENV === "development" &&
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
      ) {
        // Local owner dev workspace on localhost: unlock full Sovereign Terminal (compiled out in production)
        setUserTier("sovereign");
      }
      if (groupParam && ["A", "B", "C", "D"].includes(groupParam)) {
        setLinkGroup(groupParam as "A" | "B" | "C" | "D");
      }
      if (focusParam === "1" || focusParam === "true") {
        setFocusMode(true);
      }
      if (symParam) {
        setActiveSymbol(symParam);
      }
      if (popout) {
        setActiveView(popout as PanelView);
        setIsPopoutMode(true);
      } else if (viewParam) {
        setActiveView(viewParam as PanelView);
      } else {
        setActiveView("dashboard");
      }
      if (splitParam) {
        setSecondarySplitView(splitParam as PanelView);
      }
      if (arcParam) {
        const signals = buildGeoFinancialSignals();
        const normalizedArc = arcParam.toLowerCase();
        const matched =
          signals.find((s) => s.id.toLowerCase() === normalizedArc) ??
          signals.find((s) => s.title.toLowerCase().includes(normalizedArc));
        const storeState = useIDEStore.getState();
        if (matched) {
          storeState.setActiveGeoEvent?.(matched);
          storeState.setFocusedCoordinates?.([matched.lat, matched.lon]);
          storeState.setActiveArcFocus?.(matched.id, {
            lat: matched.lat,
            lng: matched.lon,
            zoom: 2.2,
          });
          if (!symParam) {
            setActiveSymbol(normalizeSignalTicker(matched.primaryTicker));
          }
          if (!popout && !viewParam) {
            setActiveView("geopolitics");
          }
        } else {
          storeState.setActiveArcFocus?.(arcParam, null);
        }
      }

      if ("BroadcastChannel" in window) {
        const bc = new BroadcastChannel("nur_terminal_sync_v5");
        bc.onmessage = (ev) => {
          if (ev.data?.type === "SYMBOL_SYNC" && ev.data?.symbol) {
            setActiveSymbol(ev.data.symbol);
          } else if (ev.data?.type === "ARC_SYNC" && ev.data?.arcId) {
            const storeState = useIDEStore.getState();
            storeState.setActiveArcFocus?.(ev.data.arcId, ev.data.coords ?? null);
          } else if (ev.data?.type === "CHOREOGRAPHY_SYNC") {
            if (ev.data?.symbol) {
              setActiveSymbol(ev.data.symbol);
            }
            if (ev.data?.primaryView) {
              setActiveView(ev.data.primaryView as PanelView);
            }
          }
        };
        return () => bc.close();
      }
    }
  }, [setActiveView, setActiveSymbol, setSecondarySplitView, setUserTier]);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    if (consoleMessages.length === 0) {
      addConsoleMessage({ type: "info", text: "NUR Finance Sovereign Terminal OS v8.1" });
      addConsoleMessage({
        type: "success",
        text: "6-Layer Margin-Protected AI Mesh, 41 Canonical Omni-Commands, Triple-Sync 3D Globe & OPS Paper Sandbox Ready.",
      });
    }
  }, [addConsoleMessage, consoleMessages.length]);

  const onDragStart = useCallback(
    (e: React.MouseEvent) => {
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
    },
    [consoleHeight]
  );

  const showConsole = !FULLSCREEN_VIEWS.includes(activeView) && !secondarySplitView;

  const renderPanelContent = (view: PanelView) => {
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
      case "briefing":
        return <MorningBriefingPanel />;
      case "sovereign-desk":
        return <RegionalDeskPanel />;
      case "warroom-gainers":
        return <WarRoomImpactPanel mode="gainers" />;
      case "warroom-losers":
        return <WarRoomImpactPanel mode="losers" />;
      case "warroom-editorial":
        return <EditorialVideoInjectionPanel />;
      case "media-production":
        return <MediaProductionPanel />;
      case "media-library":
        return <MediaLibraryPanel />;
      case "terminal":
        return <NURTerminalPanel />;
      case "portfolio-attribution":
        return <PortfolioAttributionPanel />;
      case "supply-chain":
        return <SupplyChainPanel />;
      case "yield-curve":
        return <YieldCurvePanel />;
      case "sector-heatmap":
        return <SectorHeatmapPanel />;
      case "earnings-calendar":
        return <EarningsCalendarPanel />;
      case "congress-trading":
        return <CongressTradingPanel />;
      case "correlation-matrix":
        return <CorrelationMatrixPanel />;
      case "volatility-surface":
        return <VolatilitySurfacePanel />;
      case "backtest-results":
        return <BacktestResultsPanel />;
      case "insider-trading":
        return <InsiderTradingPanel />;
      case "esg-score":
        return <ESGScorePanel />;
      case "currency-matrix":
        return <CurrencyMatrixPanel />;
      case "social-sentiment":
        return <SocialSentimentPanel />;
      case "earnings-transcript":
        return <EarningsTranscriptPanel />;
      case "chart-replay":
        return <ChartReplayPanel />;
      case "company-comps":
        return <CompanyCompsPanel />;
      case "style-box":
        return <StyleBoxPanel />;
      case "dcf-calculator":
        return <DCFCalculatorPanel />;
      case "sovereign-verticals":
        return <SovereignVerticalsPanel />;
      case "fcds-command":
        return <NurFcdsCommandPanel />;
      case "social-distribution":
        return <OmnichannelDistributionPanel />;
      case "alpha-pulse":
        return <AlphaPulsePanel />;
      case "dd-dossier":
        return <ProvenanceDossierPanel />;
      case "research-matrix":
        return <ResearchMatrixPanel />;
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

  // §4.1 Strict Tier Entitlement Gate: NEVER mount or render paid modules for Observer/Free visitors
  const renderPanelByView = (view: PanelView) => {
    if (isPanelUnlockedForTier(view, userTier)) {
      return (
        <PanelErrorBoundary panelName={view}>
          {renderPanelContent(view)}
        </PanelErrorBoundary>
      );
    }

    const requiredTier = getRequiredTierForPanel(view);
    const tierDef = TIER_CATALOG[requiredTier];
    return (
      <div className="relative h-full w-full min-h-[380px] flex items-center justify-center p-6 bg-[#050811]">
        <div className="max-w-md w-full rounded-2xl border border-amber-500/40 bg-[#070b14]/95 p-7 text-center shadow-2xl space-y-4">
          <span className="inline-block px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
            🔒 {tierDef.name} Terminal Module
          </span>
          <h2 className="text-lg font-extrabold text-white">
            {view.toUpperCase()} — Paid Terminal Access Required
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your current public web session is limited to the{" "}
            <strong className="text-white">{TIER_CATALOG[userTier]?.name ?? "Observer (€0)"}</strong> tier.
            Paid institutional quant engines, 10 Sovereign Verticals, NUR-FCDS Cyber Defense, and AI Debate Council are exclusively available to{" "}
            <strong className="text-emerald-300">{tierDef.name}</strong> subscribers.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setActiveView("pricing")}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-colors cursor-pointer"
            >
              Upgrade to {tierDef.name}
            </button>
            <button
              type="button"
              onClick={() => setActiveView("dashboard")}
              className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              Return to Free Observer
            </button>
          </div>
        </div>
      </div>
    );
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
      {tickerVisible && !focusMode && <Quantum2126Ticker />}
      {!focusMode && <ComplianceBanner compact={true} defaultDismissed={true} />}
      {!focusMode && <TopBar />}
      {!focusMode && <WorkspaceSubNav />}
      {focusMode && (
        <button
          type="button"
          onClick={toggleFocusMode}
          className="fixed top-2 right-3 z-50 px-2.5 py-1 rounded border border-amber-500/60 bg-black/85 hover:bg-amber-500 hover:text-black text-amber-300 text-[10px] font-mono font-bold shadow-lg transition-colors cursor-pointer"
          title="Exit Zen Focus Mode (Alt+Z)"
        >
          ✕ EXIT FOCUS (Alt+Z)
        </button>
      )}

      {sov6DrawerOpen && isPanelUnlockedForTier("sovereign-v6", userTier) && (
        <div className="z-50 relative border-b border-amber-500/40 shadow-2xl bg-[#05080D]/98 backdrop-blur-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between px-3 py-1 bg-amber-950/40 border-b border-amber-500/20 text-[10px] font-mono">
            <span className="text-amber-400 font-bold">⚡ SOVEREIGN v6.5 QUANT TELEMETRY</span>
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

      <div className="flex flex-1 min-h-0 relative">
        {sidebarOpen && !focusMode && <Sidebar />}
        <div className="flex flex-col flex-1 min-w-0 relative z-10">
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
      <MobileBottomDock />
      <FloatingWindowManager />
      <FloatingPiPTV />
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />
    </div>
  );
}

