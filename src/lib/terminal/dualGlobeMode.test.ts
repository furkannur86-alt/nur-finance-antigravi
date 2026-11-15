import { describe, it, expect } from "vitest";
import {
  getGlobeModeConfig,
  toggleGlobeMode,
  getVisibleLayers,
  getModeOverlays,
  FINANCE_MODE,
  MEDIA_GEOPOLITICS_MODE,
} from "./dualGlobeMode";
import type { GlobeMode } from "./dualGlobeMode";

describe("Dual Globe Mode", () => {
  it("returns correct finance mode config", () => {
    const config = getGlobeModeConfig("finance");
    expect(config.mode).toBe("finance");
    expect(config.label).toBe("Finance Terminal");
    expect(config.layers.length).toBe(5);
    expect(config.overlays).toContain("ticker-bar");
  });

  it("returns correct media-geopolitics mode config", () => {
    const config = getGlobeModeConfig("media-geopolitics");
    expect(config.mode).toBe("media-geopolitics");
    expect(config.label).toBe("Media & Geopolitics");
    expect(config.layers.length).toBe(5);
    expect(config.overlays).toContain("news-banner");
  });

  it("toggles between modes correctly", () => {
    expect(toggleGlobeMode("finance")).toBe("media-geopolitics");
    expect(toggleGlobeMode("media-geopolitics")).toBe("finance");
  });

  it("getVisibleLayers returns only visible layers", () => {
    const financeLayers = getVisibleLayers("finance");
    expect(financeLayers.length).toBeGreaterThan(0);
    expect(financeLayers.every((l) => l.visible)).toBe(true);

    const mediaLayers = getVisibleLayers("media-geopolitics");
    expect(mediaLayers.length).toBeGreaterThan(0);
    expect(mediaLayers.every((l) => l.visible)).toBe(true);
  });

  it("getModeOverlays returns distinct overlay sets per mode", () => {
    const financeOverlays = getModeOverlays("finance");
    const mediaOverlays = getModeOverlays("media-geopolitics");

    expect(financeOverlays).toContain("fx-rates");
    expect(financeOverlays).not.toContain("news-banner");

    expect(mediaOverlays).toContain("breaking-alert");
    expect(mediaOverlays).not.toContain("ticker-bar");
  });

  it("finance mode has market-focused layer types", () => {
    const layers = FINANCE_MODE.layers;
    const types = layers.map((l) => l.type);
    expect(types).toContain("markers");
    expect(types).toContain("arcs");
    expect(types).toContain("heatmap");
  });

  it("media mode has studio and chokepoint layer types", () => {
    const layers = MEDIA_GEOPOLITICS_MODE.layers;
    const types = layers.map((l) => l.type);
    expect(types).toContain("studio-pins");
    expect(types).toContain("chokepoints");
    expect(types).toContain("trade-routes");
  });

  it("all layers have non-empty dataSource", () => {
    const allLayers = [...FINANCE_MODE.layers, ...MEDIA_GEOPOLITICS_MODE.layers];
    for (const layer of allLayers) {
      expect(layer.dataSource.length).toBeGreaterThan(0);
      expect(layer.id.length).toBeGreaterThan(0);
    }
  });
});
