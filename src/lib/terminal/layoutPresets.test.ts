import { describe, it, expect, beforeEach } from "vitest";
import {
  getLayoutPreset,
  saveCustomLayout,
  loadCustomLayout,
  listSavedLayouts,
  PRESETS,
} from "./layoutPresets";

describe("Terminal Layout Presets", () => {
  beforeEach(() => {
    if (typeof window !== "undefined") {
      localStorage.clear();
    }
  });

  it("loads predefined presets correctly", () => {
    const trading = getLayoutPreset("trading");
    expect(trading.length).toBe(3);
    expect(trading.map((w) => w.view)).toEqual(["charts", "oms-ems", "portfolio"]);

    const research = getLayoutPreset("research");
    expect(research.length).toBe(3);
    expect(research.map((w) => w.view)).toEqual(["quant-copilot", "fundamentals", "macro-risk"]);

    const mediaTv = getLayoutPreset("media-tv");
    expect(mediaTv.length).toBe(2);

    const warRoom = getLayoutPreset("war-room");
    expect(warRoom.length).toBe(3);
    expect(warRoom.map((w) => w.view)).toEqual(["warroom-gainers", "warroom-losers", "warroom-editorial"]);
  });

  it("returns deep cloned instances so mutating one doesn't affect presets", () => {
    const p1 = getLayoutPreset("trading");
    p1[0].x = 9999;
    const p2 = getLayoutPreset("trading");
    expect(p2[0].x).not.toBe(9999);
  });

  it("handles unknown preset gracefully by returning empty array", () => {
    // @ts-expect-error testing invalid input
    const unknown = getLayoutPreset("non-existent");
    expect(unknown).toEqual([]);
  });

  it("saves and loads custom layouts in localStorage", () => {
    const mockWindows = getLayoutPreset("trading");
    const saved = saveCustomLayout("QuantSpecial", mockWindows);
    expect(saved).toBe(true);

    const loaded = loadCustomLayout("QuantSpecial");
    expect(loaded).toBeDefined();
    expect(loaded?.length).toBe(3);

    const list = listSavedLayouts();
    expect(list).toContain("QuantSpecial");
  });

  it("returns null when loading non-existent custom layout", () => {
    const result = loadCustomLayout("GhostLayout");
    expect(result).toBeNull();
  });
});

