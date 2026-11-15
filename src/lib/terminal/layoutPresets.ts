import { FloatingWindowConfig, PanelView } from "@/types";

export type TerminalLayoutPresetName =
  | "trading"
  | "research"
  | "media-tv"
  | "war-room"
  | "dual-globe"
  | "minimal";

export interface TerminalLayoutPreset {
  id: TerminalLayoutPresetName;
  name: string;
  description: string;
  windows: FloatingWindowConfig[];
}

export const PRESET_TRADING: FloatingWindowConfig[] = [
  {
    id: "preset-charts",
    view: "charts",
    title: "Candlestick & Orderflow — Multi-Asset",
    x: 40,
    y: 80,
    width: 780,
    height: 520,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 101,
    opacity: 0.98,
  },
  {
    id: "preset-oms",
    view: "oms-ems",
    title: "Institutional Execution & Smart Router",
    x: 840,
    y: 80,
    width: 480,
    height: 520,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 102,
    opacity: 0.98,
  },
  {
    id: "preset-portfolio",
    view: "portfolio",
    title: "Portfolio PnL & Margin Risk Guard",
    x: 40,
    y: 620,
    width: 1280,
    height: 320,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 103,
    opacity: 0.98,
  },
];

export const PRESET_RESEARCH: FloatingWindowConfig[] = [
  {
    id: "preset-ai-copilot",
    view: "quant-copilot",
    title: "NUR 4-Agent Adversarial AI Brain",
    x: 60,
    y: 80,
    width: 640,
    height: 600,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 101,
    opacity: 0.98,
  },
  {
    id: "preset-fundamentals",
    view: "fundamentals",
    title: "Forensic SEC EDGAR & KAP Supply Chains",
    x: 720,
    y: 80,
    width: 620,
    height: 600,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 102,
    opacity: 0.98,
  },
  {
    id: "preset-macro",
    view: "macro-risk",
    title: "Sovereign 10Y Yields & Central Bank Radar",
    x: 60,
    y: 700,
    width: 1280,
    height: 280,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 103,
    opacity: 0.98,
  },
];

export const PRESET_MEDIA_TV: FloatingWindowConfig[] = [
  {
    id: "preset-globe-tv",
    view: "geopolitics",
    title: "NUR Earth 3D — Chokepoints & Geopolitical Tension",
    x: 40,
    y: 70,
    width: 920,
    height: 680,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 101,
    opacity: 0.98,
  },
  {
    id: "preset-news-feed",
    view: "news-feed",
    title: "Live Reuters & Bloomberg Breaking Desks",
    x: 980,
    y: 70,
    width: 460,
    height: 680,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 102,
    opacity: 0.98,
  },
];

export const PRESET_WAR_ROOM: FloatingWindowConfig[] = [
  {
    id: "warroom-gainers",
    view: "warroom-gainers",
    title: "▲ Shock Impact: Tailwinds & Gainer Sectors",
    x: 50,
    y: 80,
    width: 480,
    height: 440,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 102,
    opacity: 0.98,
  },
  {
    id: "warroom-losers",
    view: "warroom-losers",
    title: "▼ Shock Impact: Headwinds & Vulnerable Assets",
    x: 550,
    y: 80,
    width: 480,
    height: 440,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 103,
    opacity: 0.98,
  },
  {
    id: "warroom-editorial",
    view: "warroom-editorial",
    title: "📺 Anchor Briefing & Broadcast Video Push",
    x: 1050,
    y: 80,
    width: 450,
    height: 600,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 104,
    opacity: 0.98,
  },
];

export const PRESET_DUAL_GLOBE: FloatingWindowConfig[] = [
  {
    id: "dual-finance-globe",
    view: "geopolitics",
    title: "Finance Globe — Markets & Capital Flows",
    x: 40,
    y: 70,
    width: 640,
    height: 640,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 101,
    opacity: 0.98,
  },
  {
    id: "dual-media-globe",
    view: "geopolitics",
    title: "Media Globe — Studios & Geopolitics",
    x: 700,
    y: 70,
    width: 640,
    height: 640,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 102,
    opacity: 0.98,
  },
  {
    id: "dual-globe-news",
    view: "news-feed",
    title: "Breaking News & Event Feed",
    x: 40,
    y: 730,
    width: 1300,
    height: 240,
    snapMode: "free",
    isMaximized: false,
    isMinimized: false,
    zIndex: 103,
    opacity: 0.98,
  },
];

export const PRESETS: Record<TerminalLayoutPresetName, TerminalLayoutPreset> = {
  trading: {
    id: "trading",
    name: "Trading Desk",
    description: "Multi-timeframe charts, institutional OMS-EMS execution and portfolio pnl monitor.",
    windows: PRESET_TRADING,
  },
  research: {
    id: "research",
    name: "Macro & Quant Research",
    description: "4-Agent AI adversarial copilot, fundamental balance sheets, and sovereign rates.",
    windows: PRESET_RESEARCH,
  },
  "media-tv": {
    id: "media-tv",
    name: "Broadcast & 3D Earth TV",
    description: "Fullscreen interactive 3D Earth, chokepoint telemetry, and real-time news stream.",
    windows: PRESET_MEDIA_TV,
  },
  "war-room": {
    id: "war-room",
    name: "G29 Event War-Room",
    description: "Immediate crisis triangulation: gainers, losers, and live desk broadcast script push.",
    windows: PRESET_WAR_ROOM,
  },
  "dual-globe": {
    id: "dual-globe",
    name: "Dual Globe — Finance & Media",
    description: "Side-by-side 3D Earth views: Finance (markets, flows) and Media (studios, geopolitics).",
    windows: PRESET_DUAL_GLOBE,
  },
  minimal: {
    id: "minimal",
    name: "Minimalist Focus",
    description: "Clean workspace with single focused window.",
    windows: [],
  },
};

const STORAGE_KEY_PREFIX = "nur_layout_preset_";
const STORAGE_LIST_KEY = "nur_layout_saved_list";

// Memory storage fallback for Node.js / unit tests / SSR
const memoryStore = new Map<string, string>();

function getStorageItem(key: string): string | null {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      return localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) || null;
    }
  }
  return memoryStore.get(key) || null;
}

function setStorageItem(key: string, val: string): boolean {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch {
      memoryStore.set(key, val);
      return true;
    }
  }
  memoryStore.set(key, val);
  return true;
}

/**
 * Retrieves a predefined layout preset by name.
 */
export function getLayoutPreset(presetName: TerminalLayoutPresetName): FloatingWindowConfig[] {
  const preset = PRESETS[presetName];
  if (!preset) return [];
  // Return deep copies so modifying one doesn't mutate preset definition
  return JSON.parse(JSON.stringify(preset.windows));
}

/**
 * Saves a custom layout to browser storage (or fallback memory).
 */
export function saveCustomLayout(name: string, windows: FloatingWindowConfig[]): boolean {
  if (!name || !windows) return false;
  try {
    const key = `${STORAGE_KEY_PREFIX}${name.toLowerCase().trim()}`;
    setStorageItem(key, JSON.stringify(windows));

    const list = listSavedLayouts();
    if (!list.includes(name)) {
      list.push(name);
      setStorageItem(STORAGE_LIST_KEY, JSON.stringify(list));
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads a saved custom layout by name.
 */
export function loadCustomLayout(name: string): FloatingWindowConfig[] | null {
  if (!name) return null;
  try {
    const key = `${STORAGE_KEY_PREFIX}${name.toLowerCase().trim()}`;
    const raw = getStorageItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Lists all names of custom saved layouts.
 */
export function listSavedLayouts(): string[] {
  try {
    const raw = getStorageItem(STORAGE_LIST_KEY);
    if (!raw) return [];
    return JSON.parse(raw) || [];
  } catch {
    return [];
  }
}
