/**
 * NUR Finance — Dual Globe Mode Configuration
 * Switches the 3D Earth between Finance Terminal and Media/Geopolitics views.
 */

export type GlobeMode = "finance" | "media-geopolitics";

export interface GlobeLayerConfig {
  id: string;
  type: "markers" | "arcs" | "heatmap" | "choropleth" | "studio-pins" | "chokepoints" | "trade-routes";
  visible: boolean;
  dataSource: string;
  color?: string;
  opacity?: number;
}

export interface GlobeModeConfig {
  mode: GlobeMode;
  label: string;
  description: string;
  layers: GlobeLayerConfig[];
  overlays: string[];
}

export const FINANCE_MODE: GlobeModeConfig = {
  mode: "finance",
  label: "Finance Terminal",
  description: "Borsa endeksleri, faiz oranları, merkez bankaları, para akışları",
  layers: [
    { id: "stock-exchanges", type: "markers", visible: true, dataSource: "globalBourseData", color: "#00d4ff", opacity: 0.9 },
    { id: "central-banks", type: "markers", visible: true, dataSource: "centralBankData", color: "#f5a623", opacity: 0.85 },
    { id: "fx-corridors", type: "arcs", visible: true, dataSource: "fxCorridorData", color: "#00c896", opacity: 0.6 },
    { id: "capital-flows", type: "arcs", visible: true, dataSource: "capitalFlowData", color: "#0055ff", opacity: 0.5 },
    { id: "market-heatmap", type: "heatmap", visible: true, dataSource: "marketPerformance", opacity: 0.4 },
  ],
  overlays: ["ticker-bar", "market-indices", "fx-rates"],
};

export const MEDIA_GEOPOLITICS_MODE: GlobeModeConfig = {
  mode: "media-geopolitics",
  label: "Media & Geopolitics",
  description: "17 Sanal stüdyo, aktif haber hikayeleri, enerji koridorları",
  layers: [
    { id: "studio-locations", type: "studio-pins", visible: true, dataSource: "nurStudioLocations", color: "#00C853", opacity: 1.0 },
    { id: "chokepoints", type: "chokepoints", visible: true, dataSource: "chokepointData", color: "#ff4d6a", opacity: 0.9 },
    { id: "trade-routes", type: "trade-routes", visible: true, dataSource: "globalTradeRoutes", color: "#f5a623", opacity: 0.6 },
    { id: "conflict-zones", type: "heatmap", visible: true, dataSource: "conflictData", color: "#ff4d6a", opacity: 0.5 },
    { id: "news-hotspots", type: "markers", visible: true, dataSource: "breakingNews", color: "#ff4d6a", opacity: 0.8 },
  ],
  overlays: ["news-banner", "studio-status", "breaking-alert"],
};

const MODE_MAP: Record<GlobeMode, GlobeModeConfig> = {
  finance: FINANCE_MODE,
  "media-geopolitics": MEDIA_GEOPOLITICS_MODE,
};

export function getGlobeModeConfig(mode: GlobeMode): GlobeModeConfig {
  return MODE_MAP[mode];
}

export function toggleGlobeMode(current: GlobeMode): GlobeMode {
  return current === "finance" ? "media-geopolitics" : "finance";
}

export function getVisibleLayers(mode: GlobeMode): GlobeLayerConfig[] {
  return getGlobeModeConfig(mode).layers.filter((l) => l.visible);
}

export function getModeOverlays(mode: GlobeMode): string[] {
  return getGlobeModeConfig(mode).overlays;
}
