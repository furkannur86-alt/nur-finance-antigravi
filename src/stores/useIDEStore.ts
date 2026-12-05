import { create } from "zustand";
import {
  Tab,
  ConsoleMessage,
  FileNode,
  PanelView,
  SimulatedOrder,
  SimulatedPosition,
  ExecutionFillLog,
  HUDNotification,
  AlertRule,
  VIPVerificationStatus,
  FloatingWindowConfig,
} from "@/types";
import { sampleFiles } from "@/lib/sample-files";
import { postTerminalSyncMessage } from "@/lib/terminal/syncChannel";
import { getLayoutPreset, TerminalLayoutPresetName } from "@/lib/terminal/layoutPresets";
import {
  NurAiBrainId,
  WorkspaceChoreographyPlan,
  GenerativeWidgetDSL,
  parseAndChoreograph,
  synthesizeGenerativeWidget,
} from "@/lib/terminal/omni-engine";
import {
  normalizeSignalTicker,
  type AssetCategory,
  type GeoFinancialSignal,
} from "@/lib/geo/geoFinancialBridge";
import type { TierId } from "@/lib/config/tierCatalog";
import { type Locale, RTL_LOCALES } from "@/lib/i18n/translations";
import { detectInitialClientLocale, MANUAL_LOCALE_COOKIE } from "@/lib/i18n/geoLocale";

export interface FocusCoords {
  lat: number;
  lng: number;
  zoom?: number;
}


const INITIAL_ORDERS: SimulatedOrder[] = [
  {
    id: "ord-101",
    symbol: "NVDA",
    side: "BUY",
    type: "LIMIT",
    quantity: 100,
    filledQuantity: 100,
    price: 118.5,
    avgFillPrice: 118.48,
    timeInForce: "GTC",
    status: "FILLED",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3590000).toISOString(),
    slippageEstimated: 0.02,
    feeEstimated: 1.18,
  },
  {
    id: "ord-102",
    symbol: "AAPL",
    side: "BUY",
    type: "ICEBERG",
    quantity: 500,
    filledQuantity: 300,
    price: 224.0,
    avgFillPrice: 224.05,
    icebergDisplaySize: 100,
    timeInForce: "GTC",
    status: "WORKING",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString(),
    slippageEstimated: 0.05,
    feeEstimated: 3.36,
  },
  {
    id: "ord-103",
    symbol: "SPY",
    side: "SELL",
    type: "TRAILING_STOP",
    quantity: 50,
    filledQuantity: 0,
    stopPrice: 550.0,
    timeInForce: "DAY",
    status: "WORKING",
    createdAt: new Date(Date.now() - 900000).toISOString(),
    updatedAt: new Date(Date.now() - 900000).toISOString(),
    slippageEstimated: 0.01,
    feeEstimated: 0.55,
  },
];

const INITIAL_POSITIONS: SimulatedPosition[] = [
  {
    symbol: "NVDA",
    side: "LONG",
    quantity: 100,
    avgEntryPrice: 118.48,
    currentPrice: 122.35,
    unrealizedPnl: 387.0,
    unrealizedPnlPercent: 3.27,
    realizedPnl: 145.2,
    marginUsed: 4078.33,
    liquidationPrice: 88.5,
    kellySizeSuggested: 125,
    atrStopSuggested: 114.2,
  },
  {
    symbol: "AAPL",
    side: "LONG",
    quantity: 300,
    avgEntryPrice: 224.05,
    currentPrice: 226.8,
    unrealizedPnl: 825.0,
    unrealizedPnlPercent: 1.23,
    realizedPnl: 0,
    marginUsed: 22680.0,
    liquidationPrice: 168.0,
    kellySizeSuggested: 280,
    atrStopSuggested: 218.4,
  },
  {
    symbol: "QQQ",
    side: "SHORT",
    quantity: 60,
    avgEntryPrice: 482.5,
    currentPrice: 479.1,
    unrealizedPnl: 204.0,
    unrealizedPnlPercent: 0.7,
    realizedPnl: 310.5,
    marginUsed: 9582.0,
    liquidationPrice: 535.0,
    kellySizeSuggested: 50,
    atrStopSuggested: 491.0,
  },
];

const INITIAL_NOTIFICATIONS: HUDNotification[] = [
  {
    id: "hud-1",
    title: "VIX Regime Gatekeeper",
    message: "VIX currently at 17.82 (<30). Normal quantitative trading & sector rotation regime is active.",
    severity: "SUCCESS",
    category: "REGIME",
    timestamp: new Date(Date.now() - 120000).toLocaleTimeString(),
    read: false,
  },
  {
    id: "hud-2",
    title: "ISM Composite Signal",
    message: "Services Business Activity composite +1.4 std dev. Tech & Industrials basket rotation triggered.",
    severity: "INFO",
    category: "QUANT_SIGNAL",
    timestamp: new Date(Date.now() - 600000).toLocaleTimeString(),
    read: false,
  },
  {
    id: "hud-3",
    title: "ACLED Geo-Risk Warning",
    message: "Heightened conflict index in Red Sea maritime corridor. Energy & Shipping transport volatility elevated.",
    severity: "WARNING",
    category: "GEOPOLITICS",
    timestamp: new Date(Date.now() - 1800000).toLocaleTimeString(),
    read: true,
  },
];

interface IDEState {
  files: FileNode[];
  tabs: Tab[];
  activeTabId: string | null;
  consoleMessages: ConsoleMessage[];
  isRunning: boolean;
  activeView: PanelView;
  sidebarOpen: boolean;
  hudDrawerOpen: boolean;
  sov6DrawerOpen: boolean;
  tickerVisible: boolean;
  focusMode: boolean;
  breakingNewsTicker: string;
  orders: SimulatedOrder[];
  positions: SimulatedPosition[];
  fillLogs: ExecutionFillLog[];
  notifications: HUDNotification[];
  alertRules: AlertRule[];
  verification: VIPVerificationStatus;
  soundMuted: boolean;
  focusedCoordinates: [number, number] | null;
  expandedPanel: string | null;

  // Doctoral v5.0 Omni-Command & Multi-Brain State
  activeSymbol: string;
  linkGroup: "A" | "B" | "C" | "D";
  groupSymbols: Record<"A" | "B" | "C" | "D", string>;
  selectedBrain: NurAiBrainId;
  secondarySplitView: PanelView | null;
  forensicSubTab: string;
  lastChoreographyPlan: WorkspaceChoreographyPlan | null;
  savedCustomWidgets: GenerativeWidgetDSL[];

  // Geo-Financial 3D Globe & Chart Sync State
  globeAssetFilter: AssetCategory;
  autopilotPaused: boolean;
  activeGeoEvent: GeoFinancialSignal | null;
  pauseThreeRender: boolean;

  // Tier & 3D Arc Focus State
  userTier: TierId;
  activeArcId: string | null;
  focusCoords: FocusCoords | null;

  // Actions
  setUserTier: (tier: TierId) => void;
  setActiveArcFocus: (arcId: string | null, coords?: FocusCoords | null) => void;
  setActiveSymbol: (symbol: string) => void;
  setLinkGroup: (group: "A" | "B" | "C" | "D") => void;
  setGlobeAssetFilter: (cat: AssetCategory) => void;
  setAutopilotPaused: (paused: boolean) => void;
  setActiveGeoEvent: (event: GeoFinancialSignal | null) => void;
  setPauseThreeRender: (paused: boolean) => void;
  setSelectedBrain: (brain: NurAiBrainId) => void;
  setSecondarySplitView: (view: PanelView | null) => void;
  setForensicSubTab: (tab: string) => void;
  executeOmniCommand: (rawInput: string) => WorkspaceChoreographyPlan;
  saveCustomWidget: (widget: GenerativeWidgetDSL) => void;
  setExpandedPanel: (panel: string | null) => void;
  setFocusedCoordinates: (coords: [number, number] | null) => void;
  setTripleSyncTarget: (arcId: string, coords: [number, number], tickers: string[]) => void;
  openFile: (node: FileNode) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTabContent: (id: string, content: string) => void;
  addConsoleMessage: (msg: Omit<ConsoleMessage, "id" | "timestamp">) => void;
  clearConsole: () => void;
  setRunning: (running: boolean) => void;
  setActiveView: (view: PanelView) => void;
  toggleSidebar: () => void;
  toggleHUDDrawer: () => void;
  toggleSov6Drawer: () => void;
  toggleTickerVisible: () => void;
  toggleFocusMode: () => void;
  setFocusMode: (focus: boolean) => void;
  setBreakingNewsTicker: (headline: string) => void;
  runActiveFile: () => void;
  toggleSoundMuted: () => void;

  // OMS / Trading Actions
  placeOrder: (order: Omit<SimulatedOrder, "id" | "filledQuantity" | "status" | "createdAt" | "updatedAt" | "slippageEstimated" | "feeEstimated">) => void;
  cancelOrder: (id: string) => void;
  liquidateAllPositions: () => void;
  addPosition: (pos: SimulatedPosition) => void;

  // Notification & Alert Actions
  addNotification: (notif: Omit<HUDNotification, "id" | "timestamp" | "read">) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  toggleAlertRule: (id: string) => void;

  // Verification Actions
  updateVerification: (updates: Partial<VIPVerificationStatus>) => void;

  // Floating Window & Detach Actions
  liveVixLevel: number;
  setLiveVixLevel: (vix: number) => void;
  enterEventWarRoom: (eventId: string, title?: string, coords?: [number, number]) => void;
  floatingWindows: FloatingWindowConfig[];
  openFloatingWindow: (view: PanelView, title?: string) => void;
  closeFloatingWindow: (id: string) => void;
  updateFloatingWindow: (id: string, updates: Partial<FloatingWindowConfig>) => void;
  toggleMaximizeFloatingWindow: (id: string) => void;
  toggleMinimizeFloatingWindow: (id: string) => void;
  focusFloatingWindow: (id: string) => void;
  clearFloatingWindows: () => void;
  applyLayoutPreset: (presetName: TerminalLayoutPresetName) => void;
  popoutToNativeWindow: (view: PanelView) => void;

  // Sovereign Multi-Language Locale State (Default: English)
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useIDEStore = create<IDEState>((set, get) => ({
  locale: detectInitialClientLocale(),
  setLocale: (newLocale: Locale) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nur-finance-locale", newLocale);
      localStorage.setItem("nur-finance-locale-manual", "1");
      document.cookie = `${MANUAL_LOCALE_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.dir = RTL_LOCALES.includes(newLocale) ? "rtl" : "ltr";
      document.documentElement.lang = newLocale;
      window.dispatchEvent(new CustomEvent("nur-locale-change", { detail: { locale: newLocale } }));
    }
    set({ locale: newLocale });
  },
  liveVixLevel: 18.5,
  setLiveVixLevel: (vix: number) => {
    set({ liveVixLevel: vix });
    postTerminalSyncMessage({ type: "VIX_REGIME_SYNC", vix, regimeShift: vix >= 30 });
  },
  files: sampleFiles,
  tabs: [],
  activeTabId: null,
  consoleMessages: [],
  isRunning: false,
  activeView: "dashboard",
  sidebarOpen: false,
  hudDrawerOpen: false,
  sov6DrawerOpen: false,
  tickerVisible: false,
  focusMode: false,
  soundMuted: false,
  focusedCoordinates: null,
  breakingNewsTicker: "NUR TV GLOBAL: U.S. ISM Services PMI reaches 54.8; Quant Rotation active across Tech and Financials.",
  orders: INITIAL_ORDERS,
  positions: INITIAL_POSITIONS,
  fillLogs: [],
  notifications: INITIAL_NOTIFICATIONS,
  floatingWindows: [],
  alertRules: [

    { id: "rule-1", name: "S&P 500 Spike > 5,700", category: "PRICE", targetSymbol: "SPY", condition: "GREATER_THAN", threshold: 570, enabled: true, soundEnabled: true },
    { id: "rule-2", name: "VIX Fear Shock > 30", category: "VIX_REGIME", condition: "CROSS_ABOVE", threshold: 30, enabled: true, soundEnabled: true },
    { id: "rule-3", name: "ACLED Conflict Severity > 75", category: "ACLED_CONFLICT", condition: "GREATER_THAN", threshold: 75, enabled: true, soundEnabled: false },
    { id: "rule-4", name: "Fed Rate Decision Countdown", category: "MACRO_SURPRISE", condition: "LESS_THAN", threshold: 24, enabled: true, soundEnabled: true },
  ],
  verification: {
    tier: "NUR_FINANCE_R",
    reutersUsageMonths: 14,
    bloombergUsageMonths: 0,
    invitationCode: "",
    invitationVerified: false,
    emailConfirmed: false,
    documentUploaded: false,
    overallStatus: "NOT_STARTED",
  },
  expandedPanel: null,
  activeSymbol: "THYAO",
  linkGroup: "B",
  groupSymbols: { A: "NVDA", B: "THYAO", C: "EURUSD", D: "BTC" },
  selectedBrain: "NUR-Flash",
  secondarySplitView: null,
  forensicSubTab: "forensic",
  lastChoreographyPlan: null,
  savedCustomWidgets: [
    synthesizeGenerativeWidget(
      "BIST 30 & Küresel Liderler Dolar Zirvesi Uzaklığı, Yabancı Takas ve RSI 3D Baloncuk Matrisi",
      "THYAO"
    ),
  ],
  globeAssetFilter: "ALL",
  autopilotPaused: false,
  activeGeoEvent: null,
  pauseThreeRender: false,
  userTier: "observer", // Strictly default to Free Observer (€0) on public web — paid modules require subscription
  activeArcId: null,
  focusCoords: null,

  setUserTier: (userTier) => set({ userTier }),
  setActiveArcFocus: (activeArcId, coords = null) =>
    set({
      activeArcId,
      focusCoords: activeArcId === null ? null : coords,
    }),
  setGlobeAssetFilter: (globeAssetFilter) => set({ globeAssetFilter }),
  setAutopilotPaused: (autopilotPaused) => set({ autopilotPaused }),
  setPauseThreeRender: (pauseThreeRender) => set({ pauseThreeRender }),
  setActiveGeoEvent: (activeGeoEvent) => {
    if (!activeGeoEvent) {
      set({ activeGeoEvent: null });
      return;
    }
    const clean = normalizeSignalTicker(activeGeoEvent.primaryTicker);
    set({
      activeGeoEvent,
      activeSymbol: clean,
      focusedCoordinates: [activeGeoEvent.lat, activeGeoEvent.lon],
    });
  },

  setActiveSymbol: (activeSymbol) => {
    const clean = activeSymbol.toUpperCase().trim() || "THYAO";
    set((s) => ({
      activeSymbol: clean,
      groupSymbols: { ...s.groupSymbols, [s.linkGroup]: clean },
    }));
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        const bc = new BroadcastChannel("nur_terminal_sync_v5");
        bc.postMessage({ type: "SYMBOL_SYNC", symbol: clean });
        bc.close();
      } catch {}
    }
  },
  setLinkGroup: (group) => {
    const nextSym = get().groupSymbols[group] || get().activeSymbol || "AAPL";
    set({ linkGroup: group, activeSymbol: nextSym });
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        const bc = new BroadcastChannel("nur_terminal_sync_v5");
        bc.postMessage({ type: "SYMBOL_SYNC", symbol: nextSym });
        bc.close();
      } catch {}
    }
  },
  setSelectedBrain: (selectedBrain) => set({ selectedBrain }),
  setSecondarySplitView: (secondarySplitView) => set({ secondarySplitView }),
  setForensicSubTab: (forensicSubTab) => set({ forensicSubTab }),
  saveCustomWidget: (widget) =>
    set((s) => ({
      savedCustomWidgets: [
        widget,
        ...s.savedCustomWidgets.filter((w) => w.widgetId !== widget.widgetId),
      ],
    })),
  executeOmniCommand: (rawInput) => {
    const state = get();
    // Check if user typed a saved custom widget alias
    const customMatch = state.savedCustomWidgets.find(
      (w) => w.customCommandAlias.toUpperCase() === rawInput.trim().toUpperCase()
    );
    if (customMatch) {
      const plan: WorkspaceChoreographyPlan = {
        rawInput,
        resolvedBrain: "NUR-QuantCoder",
        executionLatencyMs: 0.6,
        activeSymbol: state.activeSymbol,
        primaryView: "gen-ui",
        secondarySplitView: null,
        summaryResponse: `Kayıtlı Özel Ekranınız ("${customMatch.title}") [${customMatch.customCommandAlias}] komutuyla açıldı.`,
        taughtShortcutCode: customMatch.customCommandAlias,
        proactiveSuggestions: [],
        generatedWidget: customMatch,
      };
      set({
        activeView: "gen-ui",
        secondarySplitView: null,
        lastChoreographyPlan: plan,
      });
      return plan;
    }

    const plan = parseAndChoreograph(
      rawInput,
      state.selectedBrain,
      state.activeSymbol,
      state.activeView
    );

    set((s) => ({
      activeSymbol: plan.activeSymbol,
      activeView: plan.primaryView,
      secondarySplitView: plan.secondarySplitView ?? null,
      forensicSubTab: plan.subTabHint || s.forensicSubTab,
      lastChoreographyPlan: plan,
      savedCustomWidgets: plan.generatedWidget
        ? [plan.generatedWidget, ...s.savedCustomWidgets]
        : s.savedCustomWidgets,
    }));

    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        const bc = new BroadcastChannel("nur_terminal_sync_v5");
        bc.postMessage({
          type: "CHOREOGRAPHY_SYNC",
          symbol: plan.activeSymbol,
          primaryView: plan.primaryView,
        });
        bc.close();
      } catch {}
    }

    return plan;
  },

  setExpandedPanel: (expandedPanel) => set({ expandedPanel }),
  setFocusedCoordinates: (focusedCoordinates) => set({ focusedCoordinates }),
  setTripleSyncTarget: (arcId, coords, tickers) => {
    set({
      activeArcId: arcId,
      focusedCoordinates: coords,
      activeSymbol: tickers[0] || get().activeSymbol,
      activeView: "geopolitics",
    });
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        const bc = new BroadcastChannel("nur_terminal_sync_v5");
        bc.postMessage({ type: "TRIPLE_SYNC", arcId, coords, tickers });
        bc.close();
      } catch {}
    }
  },
  toggleSoundMuted: () => set((s) => ({ soundMuted: !s.soundMuted })),

  openFile: (node) => {
    if (node.type !== "file") return;
    const existing = get().tabs.find((t) => t.path === node.path);
    if (existing) {
      set({ activeTabId: existing.id });
      return;
    }
    const tab: Tab = {
      id: node.path,
      name: node.name,
      path: node.path,
      content: node.content || "",
      language: node.language || "plaintext",
      modified: false,
    };
    set((s) => ({ tabs: [...s.tabs, tab], activeTabId: tab.id }));
  },

  closeTab: (id) => {
    set((s) => {
      const newTabs = s.tabs.filter((t) => t.id !== id);
      let newActive = s.activeTabId;
      if (s.activeTabId === id) {
        const idx = s.tabs.findIndex((t) => t.id === id);
        newActive = newTabs[Math.min(idx, newTabs.length - 1)]?.id || null;
      }
      return { tabs: newTabs, activeTabId: newActive };
    });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  updateTabContent: (id, content) => {
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, content, modified: true } : t)),
    }));
  },

  addConsoleMessage: (msg) => {
    const message: ConsoleMessage = {
      ...msg,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    set((s) => ({ consoleMessages: [...s.consoleMessages, message] }));
  },

  clearConsole: () => set({ consoleMessages: [] }),
  setRunning: (isRunning) => set({ isRunning }),
  setActiveView: (activeView) => set({ activeView }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleHUDDrawer: () => set((s) => ({ hudDrawerOpen: !s.hudDrawerOpen })),
  toggleSov6Drawer: () => set((s) => ({ sov6DrawerOpen: !s.sov6DrawerOpen })),
  toggleTickerVisible: () => set((s) => ({ tickerVisible: !s.tickerVisible })),
  toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
  setFocusMode: (focusMode) => set({ focusMode }),
  setBreakingNewsTicker: (breakingNewsTicker) => set({ breakingNewsTicker }),

  placeOrder: (orderData) => {
    const id = `ord-${Date.now().toString().slice(-4)}`;
    const price = orderData.price || 150.0;
    const slippageEstimated = Number((Math.random() * 0.04 + 0.01).toFixed(2));
    const feeEstimated = Number(((orderData.quantity * price) * 0.0001).toFixed(2));

    const newOrder: SimulatedOrder = {
      ...orderData,
      id,
      filledQuantity: orderData.type === "MARKET" ? orderData.quantity : 0,
      avgFillPrice: orderData.type === "MARKET" ? price + (orderData.side === "BUY" ? slippageEstimated : -slippageEstimated) : undefined,
      status: orderData.type === "MARKET" ? "FILLED" : "WORKING",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      slippageEstimated,
      feeEstimated,
    };

    set((state) => {
      const updatedOrders = [newOrder, ...state.orders];
      const updatedNotifications: HUDNotification[] = [
        {
          id: `hud-${Date.now()}`,
          title: `Order Submitted: ${newOrder.side} ${newOrder.quantity} ${newOrder.symbol}`,
          message: `${newOrder.type} order placed at ${price ? `$${price}` : "MKT"}. Status: ${newOrder.status}.`,
          severity: "INFO",
          category: "OMS",
          timestamp: new Date().toLocaleTimeString(),
          read: false,
        },
        ...state.notifications,
      ];

      // If market order, immediately update positions
      let updatedPositions = [...state.positions];
      if (newOrder.status === "FILLED") {
        const fillPrice = newOrder.avgFillPrice || price;
        const existingIdx = updatedPositions.findIndex((p) => p.symbol === newOrder.symbol);
        if (existingIdx >= 0) {
          const existing = updatedPositions[existingIdx];
          const newQty = newOrder.side === "BUY" ? existing.quantity + newOrder.quantity : existing.quantity - newOrder.quantity;
          if (newQty <= 0) {
            updatedPositions = updatedPositions.filter((_, idx) => idx !== existingIdx);
          } else {
            updatedPositions[existingIdx] = {
              ...existing,
              quantity: newQty,
              currentPrice: fillPrice,
              unrealizedPnl: (fillPrice - existing.avgEntryPrice) * newQty,
            };
          }
        } else {
          updatedPositions.push({
            symbol: newOrder.symbol,
            side: newOrder.side === "BUY" ? "LONG" : "SHORT",
            quantity: newOrder.quantity,
            avgEntryPrice: fillPrice,
            currentPrice: fillPrice,
            unrealizedPnl: 0,
            unrealizedPnlPercent: 0,
            realizedPnl: 0,
            marginUsed: (newOrder.quantity * fillPrice) / 3,
            liquidationPrice: fillPrice * 0.7,
            kellySizeSuggested: Math.round(newOrder.quantity * 1.1),
            atrStopSuggested: fillPrice * 0.96,
          });
        }
      }

      return { orders: updatedOrders, notifications: updatedNotifications, positions: updatedPositions };
    });
  },

  cancelOrder: (id) => {
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, status: "CANCELLED", updatedAt: new Date().toISOString() } : o)),
      notifications: [
        {
          id: `hud-${Date.now()}`,
          title: `Order Cancelled: #${id}`,
          message: `Order #${id} has been cancelled by operator.`,
          severity: "WARNING",
          category: "OMS",
          timestamp: new Date().toLocaleTimeString(),
          read: false,
        },
        ...state.notifications,
      ],
    }));
  },

  liquidateAllPositions: () => {
    set((state) => ({
      positions: [],
      orders: state.orders.map((o) => (o.status === "WORKING" ? { ...o, status: "CANCELLED" } : o)),
      notifications: [
        {
          id: `hud-${Date.now()}`,
          title: "EMERGENCY LIQUIDATION EXECUTED",
          message: "All positions liquidated to cash. Working orders cancelled. Margin freed.",
          severity: "CRITICAL",
          category: "KILL_SWITCH",
          timestamp: new Date().toLocaleTimeString(),
          read: false,
        },
        ...state.notifications,
      ],
    }));
  },

  addPosition: (pos) => set((s) => ({ positions: [...s.positions, pos] })),

  addNotification: (notif) => {
    const newNotif: HUDNotification = {
      ...notif,
      id: `hud-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      read: false,
    };
    set((s) => ({ notifications: [newNotif, ...s.notifications] }));
  },

  markNotificationRead: (id) => {
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  },

  clearAllNotifications: () => set({ notifications: [] }),

  toggleAlertRule: (id) => {
    set((s) => ({
      alertRules: s.alertRules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  },

  updateVerification: (updates) => {
    set((s) => ({
      verification: { ...s.verification, ...updates },
    }));
  },

  // Floating Window Management
  openFloatingWindow: (view: PanelView, title?: string) => {

    const existing = get().floatingWindows.find((w) => w.view === view);
    if (existing) {
      // Focus existing window
      get().focusFloatingWindow(existing.id);
      return;
    }

    const defaultTitles: Record<string, string> = {
      geopolitics: "Geopolitics & Risk Monitor",
      charts: "Charts",
      "oms-ems": "OMS / EMS Trading Desk",
      "quant-copilot": "AI Quant Copilot",
      terminal: "Terminal",
      dashboard: "Dashboard",
      portfolio: "Portfolio Manager",
      "global-markets": "Global Markets",
      screener: "Stock Screener",
      briefing: "🎙️ NUR Audio Briefing (7 Sovereign Desks)",
      "sovereign-desk": "🏛️ Sovereign Market Desks",
      "warroom-gainers": "▲ War-Room Tailwinds (Artanlar)",
      "warroom-losers": "▼ War-Room Headwinds (Düşenler)",
      "warroom-editorial": "📺 NUR Desk Editorial & Video",
      "media-production": "🎙️ Broadcast Production Console",
    };

    const count = get().floatingWindows.length;
    const offsetX = (count % 6) * 35 + 80;
    const offsetY = (count % 6) * 30 + 80;

    const newWin: FloatingWindowConfig = {
      id: `win-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      view,
      title: title || defaultTitles[view] || `Module: ${view.toUpperCase()}`,
      x: offsetX,
      y: offsetY,
      width: Math.min(1050, typeof window !== "undefined" ? window.innerWidth * 0.75 : 900),
      height: Math.min(680, typeof window !== "undefined" ? window.innerHeight * 0.75 : 600),
      isMaximized: false,
      isMinimized: false,
      zIndex: 100 + count,
      opacity: 1.0,
    };

    set((s) => ({ floatingWindows: [...s.floatingWindows, newWin] }));
  },

  closeFloatingWindow: (id: string) => {
    set((s) => ({ floatingWindows: s.floatingWindows.filter((w) => w.id !== id) }));
  },

  updateFloatingWindow: (id: string, updates: Partial<FloatingWindowConfig>) => {
    set((s) => ({
      floatingWindows: s.floatingWindows.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    }));
  },

  toggleMaximizeFloatingWindow: (id: string) => {
    set((s) => ({
      floatingWindows: s.floatingWindows.map((w) =>
        w.id === id ? { ...w, isMaximized: !w.isMaximized, isMinimized: false } : w
      ),
    }));
  },

  toggleMinimizeFloatingWindow: (id: string) => {
    set((s) => ({
      floatingWindows: s.floatingWindows.map((w) =>
        w.id === id ? { ...w, isMinimized: !w.isMinimized } : w
      ),
    }));
  },

  focusFloatingWindow: (id: string) => {
    set((s) => {
      const maxZ = s.floatingWindows.reduce((max, w) => Math.max(max, w.zIndex), 100);
      return {
        floatingWindows: s.floatingWindows.map((w) =>
          w.id === id ? { ...w, zIndex: maxZ + 1, isMinimized: false } : w
        ),
      };
    });
  },

  clearFloatingWindows: () => {
    set({ floatingWindows: [] });
  },

  applyLayoutPreset: (presetName: TerminalLayoutPresetName) => {
    const windows = getLayoutPreset(presetName);
    set({ floatingWindows: windows });
  },

  enterEventWarRoom: (eventId: string, title?: string, coords?: [number, number]) => {
    set({
      activeArcId: eventId,
      ...(coords ? { focusedCoordinates: coords } : {}),
    });
    get().openFloatingWindow("warroom-gainers", `▲ ${title || eventId} — Tailwinds`);
    get().openFloatingWindow("warroom-losers", `▼ ${title || eventId} — Headwinds`);
    get().openFloatingWindow("warroom-editorial", `📺 ${title || eventId} — Desk Brief`);
    postTerminalSyncMessage({
      type: "WAR_ROOM_ENTER",
      preset: {
        eventId,
        title: title || eventId,
        primaryCoords: coords || [26.5667, 56.25],
        linkedTheaters: [],
        shockIntensity: 80,
      },
    });
  },

  popoutToNativeWindow: (view: PanelView) => {
    if (typeof window === "undefined") return;
    const url = `/terminal?popout=${view}`;
    window.open(
      url,
      `NurFinance_${view}`,
      "width=1280,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes,noopener,noreferrer"
    );
    postTerminalSyncMessage({ type: "POPOUT_OPENED", windowKey: view, view });
  },

  runActiveFile: () => {
    const { tabs, activeTabId, isRunning } = get();
    if (isRunning) return;
    const activeTab = tabs.find((t) => t.id === activeTabId);
    if (!activeTab) return;

    set({ isRunning: true });
    const addMsg = (msg: Omit<ConsoleMessage, "id" | "timestamp">) => {
      const message: ConsoleMessage = { ...msg, id: crypto.randomUUID(), timestamp: new Date() };
      set((s) => ({ consoleMessages: [...s.consoleMessages, message] }));
    };

    addMsg({ type: "info", text: `>>> Running ${activeTab.name}...` });

    setTimeout(() => {
      const lines = activeTab.content.split("\n").filter((l) => {
        const trimmed = l.trim();
        return trimmed.startsWith("print(") || trimmed.startsWith("print (");
      });

      for (const line of lines) {
        const match = line.match(/print\s*\(\s*(?:f?["'](.+?)["']|(.+?))\s*\)/);
        if (match) {
          addMsg({ type: "output", text: match[1] || match[2] || line });
        }
      }

      addMsg({ type: "success", text: `[AntiGravi] ${activeTab.name} executed successfully.` });
      addMsg({ type: "info", text: `[Engine] Processed in ${(Math.random() * 200 + 50).toFixed(1)}ms` });
      set({ isRunning: false });
    }, 800);
  },
}));

