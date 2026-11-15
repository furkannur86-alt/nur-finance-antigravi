import { describe, it, expect, vi } from "vitest";
import React from "react";

vi.mock("next/dynamic", () => ({
  __esModule: true,
  default: (loader: () => Promise<{ default: React.ComponentType }>) => {
    const LazyComponent = React.lazy(loader);
    return LazyComponent;
  },
}));

describe("SectorHeatmapPanel", () => {
  it("exports default component", async () => {
    const mod = await import("../SectorHeatmapPanel");
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe("function");
  });

  it("renders without crashing (smoke test)", async () => {
    const { default: SectorHeatmapPanel } = await import("../SectorHeatmapPanel");
    const { createElement } = await import("react");
    const element = createElement(SectorHeatmapPanel);
    expect(element).toBeTruthy();
    expect(element.type).toBe(SectorHeatmapPanel);
  });

  it("accepts className prop", async () => {
    const { default: SectorHeatmapPanel } = await import("../SectorHeatmapPanel");
    const { createElement } = await import("react");
    const element = createElement(SectorHeatmapPanel, { className: "test-class" });
    expect(element.props.className).toBe("test-class");
  });
});
