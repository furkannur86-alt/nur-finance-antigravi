"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useIDEStore } from "@/stores/useIDEStore";
import FloatingWindow from "./FloatingWindow";
import { PanelView } from "@/types";
import { TerminalLayoutPresetName, PRESETS } from "@/lib/terminal/layoutPresets";

const GeopoliticsPanel = dynamic(() => import("@/components/geopolitics/GeopoliticsPanel"), { ssr: false });
const PricingPanel = dynamic(() => import("@/components/pricing/PricingPanel"), { ssr: false });
const NewsFeedPanel = dynamic(() => import("@/components/news/NewsFeedPanel"), { ssr: false });
const MarketBriefsPanel = dynamic(() => import("@/components/nfs/MarketBriefsPanel"), { ssr: false });
const RiskAlertsPanel = dynamic(() => import("@/components/nfs/RiskAlertsPanel"), { ssr: false });
const ResearchPanel = dynamic(() => import("@/components/nfs/ResearchPanel"), { ssr: false });
const ChartsPanel = dynamic(() => import("@/components/dashboard/ChartsPanel"), { ssr: false });
const OMSEMSPanel = dynamic(() => import("@/components/trading/OMSEMSPanel"), { ssr: false });
const AIQuantCopilot = dynamic(() => import("@/components/ai/AIQuantCopilot"), { ssr: false });
const NURTerminalPanel = dynamic(() => import("@/components/terminal/NURTerminalPanel"), { ssr: false });
const GlobalMarketsPanel = dynamic(() => import("@/components/markets/GlobalMarketsPanel"), { ssr: false });
const EconomicDataPanel = dynamic(() => import("@/components/markets/EconomicDataPanel"), { ssr: false });
const FundamentalsPanel = dynamic(() => import("@/components/fundamentals/FundamentalsPanel"), { ssr: false });
const ScreenerPanel = dynamic(() => import("@/components/screener/ScreenerPanel"), { ssr: false });
const MacroRiskPanel = dynamic(() => import("@/components/macro/MacroRiskPanel"), { ssr: false });
const DashboardPanel = dynamic(() => import("@/components/dashboard/DashboardPanel"), { ssr: false });
const PortfolioManager = dynamic(() => import("@/components/portfolio/PortfolioManager"), { ssr: false });
const BacktestPanel = dynamic(() => import("@/components/backtest/BacktestPanel"), { ssr: false });
const OptionsPanel = dynamic(() => import("@/components/derivatives/OptionsPanel"), { ssr: false });
const AIToolsPanel = dynamic(() => import("@/components/ai/AIToolsPanel"), { ssr: false });
const DataIngestPanel = dynamic(() => import("@/components/ingest/DataIngestPanel"), { ssr: false });
const MorningBriefingPanel = dynamic(() => import("@/components/briefing/MorningBriefingPanel"), { ssr: false });
const RegionalDeskPanel = dynamic(() => import("@/components/markets/RegionalDeskPanel"), { ssr: false });
const WarRoomImpactPanel = dynamic(() => import("@/components/terminal/WarRoomImpactPanel"), { ssr: false });
const EditorialVideoInjectionPanel = dynamic(() => import("@/components/terminal/EditorialVideoInjectionPanel"), { ssr: false });
const CyberThreatRadarPanel = dynamic(() => import("@/components/geopolitics/CyberThreatRadarPanel"), { ssr: false });
const NuclearSeismicPanel = dynamic(() => import("@/components/geopolitics/NuclearSeismicPanel"), { ssr: false });
const AIDebateRoomPanel = dynamic(() => import("@/components/ai/AIDebateRoomPanel"), { ssr: false });
const GenerativeUIPanel = dynamic(() => import("@/components/ai/GenerativeUIPanel"), { ssr: false });
const ForensicSupplyReplayPanel = dynamic(() => import("@/components/fundamentals/ForensicSupplyReplayPanel"), { ssr: false });
const SwarmTelemetryPanel = dynamic(
  () => import("@/components/swarm/SwarmTelemetryPanel").then((m) => m.SwarmTelemetryPanel),
  { ssr: false }
);
const SovereignV6TelemetryPanel = dynamic(() => import("@/components/quant/SovereignV6TelemetryPanel"), { ssr: false });
const GraphifyKnowledgePanel = dynamic(() => import("@/components/graphify/GraphifyKnowledgePanel"), { ssr: false });
const MediaProductionPanel = dynamic(() => import("@/components/terminal/MediaProductionPanel"), { ssr: false });
const PortfolioAttributionPanel = dynamic(() => import("@/components/analysis/PortfolioAttributionPanel"), { ssr: false });
const SupplyChainPanel = dynamic(() => import("@/components/analysis/SupplyChainPanel"), { ssr: false });
const YieldCurvePanel = dynamic(() => import("@/components/analysis/YieldCurvePanel"), { ssr: false });
const SectorHeatmapPanel = dynamic(() => import("@/components/analysis/SectorHeatmapPanel"), { ssr: false });
const EarningsCalendarPanel = dynamic(() => import("@/components/analysis/EarningsCalendarPanel"), { ssr: false });
const CongressTradingPanel = dynamic(() => import("@/components/analysis/CongressTradingPanel"), { ssr: false });
const CorrelationMatrixPanel = dynamic(() => import("@/components/analysis/CorrelationMatrixPanel"), { ssr: false });
const VolatilitySurfacePanel = dynamic(() => import("@/components/analysis/VolatilitySurfacePanel"), { ssr: false });
const BacktestResultsPanel = dynamic(() => import("@/components/analysis/BacktestResultsPanel"), { ssr: false });
const InsiderTradingPanel = dynamic(() => import("@/components/analysis/InsiderTradingPanel"), { ssr: false });
const ESGScorePanel = dynamic(() => import("@/components/analysis/ESGScorePanel"), { ssr: false });
const CurrencyMatrixPanel = dynamic(() => import("@/components/analysis/CurrencyMatrixPanel"), { ssr: false });
const SocialSentimentPanel = dynamic(() => import("@/components/analysis/SocialSentimentPanel"), { ssr: false });
const EarningsTranscriptPanel = dynamic(() => import("@/components/analysis/EarningsTranscriptPanel"), { ssr: false });
const ChartReplayPanel = dynamic(() => import("@/components/analysis/ChartReplayPanel"), { ssr: false });
const CompanyCompsPanel = dynamic(() => import("@/components/analysis/CompanyCompsPanel"), { ssr: false });
const StyleBoxPanel = dynamic(() => import("@/components/analysis/StyleBoxPanel"), { ssr: false });
const DCFCalculatorPanel = dynamic(() => import("@/components/analysis/DCFCalculatorPanel"), { ssr: false });
const SovereignVerticalsPanel = dynamic(() => import("@/components/verticals/SovereignVerticalsPanel"), { ssr: false });
const NurFcdsCommandPanel = dynamic(() => import("@/components/security/NurFcdsCommandPanel"), { ssr: false });
const OmnichannelDistributionPanel = dynamic(() => import("@/components/media/OmnichannelDistributionPanel"), { ssr: false });
const EditorTabs = dynamic(() => import("@/components/editor/EditorTabs"), { ssr: false });
const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false });

export default function FloatingWindowManager() {
  const {
    floatingWindows,
    closeFloatingWindow,
    focusFloatingWindow,
    applyLayoutPreset,
    clearFloatingWindows,
  } = useIDEStore();

  const [showPresetMenu, setShowPresetMenu] = useState(false);

  if (floatingWindows.length === 0) return null;

  const renderModule = (view: PanelView) => {
    switch (view) {
      case "geopolitics":
        return <GeopoliticsPanel />;
      case "pricing":
        return <PricingPanel />;
      case "news-feed":
        return <NewsFeedPanel />;
      case "news":
        return <MarketBriefsPanel />;
      case "alerts":
        return <RiskAlertsPanel />;
      case "research":
        return <ResearchPanel />;
      case "charts":
        return <ChartsPanel />;
      case "oms-ems":
        return <OMSEMSPanel />;
      case "quant-copilot":
        return <AIQuantCopilot />;
      case "terminal":
        return <NURTerminalPanel />;
      case "global-markets":
        return <GlobalMarketsPanel />;
      case "economic-data":
        return <EconomicDataPanel />;
      case "fundamentals":
        return <FundamentalsPanel />;
      case "screener":
        return <ScreenerPanel />;
      case "macro-risk":
        return <MacroRiskPanel />;
      case "portfolio":
        return <PortfolioManager />;
      case "backtest":
        return <BacktestPanel />;
      case "options":
        return <OptionsPanel />;
      case "ai-tools":
        return <AIToolsPanel />;
      case "data-ingest":
        return <DataIngestPanel />;
      case "briefing":
        return <MorningBriefingPanel />;
      case "sovereign-desk":
        return <RegionalDeskPanel />;
      case "cyber-radar":
        return <CyberThreatRadarPanel />;
      case "sovereign-verticals":
        return <SovereignVerticalsPanel />;
      case "fcds-command":
        return <NurFcdsCommandPanel />;
      case "social-distribution":
        return <OmnichannelDistributionPanel />;
      case "nuclear-radar":
        return <NuclearSeismicPanel />;
      case "ai-debate":
        return <AIDebateRoomPanel />;
      case "gen-ui":
        return <GenerativeUIPanel />;
      case "forensic-quant":
        return <ForensicSupplyReplayPanel />;
      case "swarm":
        return <SwarmTelemetryPanel />;
      case "sovereign-v6":
        return <SovereignV6TelemetryPanel />;
      case "graphify":
        return <GraphifyKnowledgePanel />;
      case "editor":
        return (
          <div className="flex flex-col h-full min-h-0">
            <EditorTabs />
            <div className="flex-1 min-h-0">
              <CodeEditor />
            </div>
          </div>
        );
      case "warroom-gainers":
        return <WarRoomImpactPanel mode="gainers" />;
      case "warroom-losers":
        return <WarRoomImpactPanel mode="losers" />;
      case "warroom-editorial":
        return <EditorialVideoInjectionPanel />;
      case "media-production":
        return <MediaProductionPanel />;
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
      case "dashboard":
      default:
        return <DashboardPanel />;
    }
  };

  const minimizedWindows = floatingWindows.filter((w) => w.isMinimized);

  return (
    <>
      {floatingWindows.map((win) => (
        <FloatingWindow key={win.id} config={win}>
          {renderModule(win.view)}
        </FloatingWindow>
      ))}

      {/* Minimized Dock & Layout Switcher */}
      <div className="fixed bottom-3 right-4 z-50 flex items-center gap-2">
        <div className="relative">
          <button
            onClick={() => setShowPresetMenu((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-emerald-500/40 hover:border-emerald-400 text-emerald-400 hover:text-emerald-300 font-mono text-xs shadow-xl backdrop-blur-md transition"
            title="Switch Workspace Layout Preset"
          >
            <span>▤</span>
            <span className="font-bold">LAYOUTS</span>
            <span className="text-[10px]">▾</span>
          </button>

          {showPresetMenu && (
            <div className="absolute bottom-10 right-0 w-60 rounded-xl bg-slate-950/95 border border-slate-700/80 shadow-2xl backdrop-blur-2xl p-2 font-mono text-xs text-slate-200 z-50">
              <div className="text-[10px] text-slate-400 font-bold px-2 py-1 border-b border-slate-800 uppercase tracking-wider">
                Modular Presets
              </div>
              {(["trading", "research", "media-tv", "war-room"] as TerminalLayoutPresetName[]).map((pKey) => {
                const preset = PRESETS[pKey];
                return (
                  <button
                    key={pKey}
                    onClick={() => {
                      applyLayoutPreset(pKey);
                      setShowPresetMenu(false);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-800 hover:text-emerald-400 transition flex flex-col"
                  >
                    <span className="font-bold">{preset.name}</span>
                    <span className="text-[10px] text-slate-400 leading-tight">
                      {preset.windows.length} modules
                    </span>
                  </button>
                );
              })}
              <div className="border-t border-slate-800 mt-1 pt-1">
                <button
                  onClick={() => {
                    clearFloatingWindows();
                    setShowPresetMenu(false);
                  }}
                  className="w-full text-left px-2 py-1 rounded-lg hover:bg-red-950/50 hover:text-red-400 text-slate-400 text-[11px] transition"
                >
                  ✕ Close All Modules
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {minimizedWindows.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-1.5 rounded-2xl bg-black/90 backdrop-blur-2xl border border-cyan-500/50 shadow-2xl shadow-cyan-950 font-mono text-xs">
          <span className="text-[10px] text-cyan-400 font-bold px-2 flex items-center gap-1.5 border-r border-white/10">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>DOCK ({minimizedWindows.length})</span>
          </span>
          {minimizedWindows.map((w) => (
            <div
              key={w.id}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/90 hover:bg-cyan-950/60 border border-white/10 hover:border-cyan-400/50 transition-all cursor-pointer group"
              onClick={() => focusFloatingWindow(w.id)}
            >
              <span className="text-white font-bold text-[11px] group-hover:text-cyan-300">
                {w.title.split(" ")[0]} {w.title.split(" ")[1] || ""}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeFloatingWindow(w.id);
                }}
                className="text-slate-500 hover:text-red-400 text-[10px] font-bold ml-1"
                title="Close"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
