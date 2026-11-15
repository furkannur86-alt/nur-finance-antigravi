import type { PanelView } from "@/types";

export type LiteProMode = "lite" | "pro";

export interface LiteModeConfig {
  mode: LiteProMode;
  availableModules: PanelView[];
  maxFloatingWindows: number;
  maxChartOverlays: number;
  defaultLayout: string;
}

const LITE_MODULES: PanelView[] = [
  "dashboard",
  "portfolio",
  "charts",
  "news-feed",
  "screener",
  "global-markets",
  "economic-data",
  "pricing",
];

const PRO_MODULES: PanelView[] = [
  "dashboard", "portfolio", "charts", "news-feed", "screener",
  "global-markets", "economic-data", "pricing", "editor",
  "backtest", "news", "alerts", "research", "geopolitics",
  "fundamentals", "options", "ai-tools", "macro-risk",
  "oms-ems", "quant-copilot", "swarm", "cyber-radar",
  "nuclear-radar", "ai-debate", "gen-ui", "forensic-quant",
  "sovereign-v6", "briefing", "sovereign-desk", "graphify",
  "warroom-gainers", "warroom-losers", "warroom-editorial",
  "media-production", "data-ingest", "terminal",
  "portfolio-attribution", "supply-chain",
];

export const LITE_MODE: LiteModeConfig = {
  mode: "lite",
  availableModules: LITE_MODULES,
  maxFloatingWindows: 4,
  maxChartOverlays: 5,
  defaultLayout: "Trading",
};

export const PRO_MODE: LiteModeConfig = {
  mode: "pro",
  availableModules: PRO_MODULES,
  maxFloatingWindows: 24,
  maxChartOverlays: 50,
  defaultLayout: "Trading",
};

export function getModeConfig(mode: LiteProMode): LiteModeConfig {
  return mode === "lite" ? LITE_MODE : PRO_MODE;
}

export function isModuleAvailable(module: PanelView, mode: LiteProMode): boolean {
  const config = getModeConfig(mode);
  return config.availableModules.includes(module);
}

export function getAvailableModules(mode: LiteProMode): PanelView[] {
  return getModeConfig(mode).availableModules;
}

export function getLiteModeRestrictions(): string[] {
  return [
    "Max 4 floating windows",
    "Max 5 chart overlays",
    "No quant/AI modules",
    "No geopolitics modules",
    "No OMS/EMS",
    "No media production",
  ];
}
