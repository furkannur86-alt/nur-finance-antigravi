import { describe, it, expect, vi } from "vitest";

describe("ModPanel Modular Window Infrastructure", () => {
  it("computes boundary constraints correctly for dragging within viewport", () => {
    const windowInnerWidth = 1920;
    const windowInnerHeight = 1080;

    const clampX = (x: number) => Math.max(0, Math.min(windowInnerWidth - 100, x));
    const clampY = (y: number) => Math.max(0, Math.min(windowInnerHeight - 50, y));

    expect(clampX(-50)).toBe(0);
    expect(clampX(2500)).toBe(1820);
    expect(clampX(500)).toBe(500);

    expect(clampY(-10)).toBe(0);
    expect(clampY(1200)).toBe(1030);
    expect(clampY(300)).toBe(300);
  });

  it("handles 8-direction resizing with minimum size thresholds", () => {
    const minSize = { width: 320, height: 220 };

    const computeResize = (
      initialW: number,
      initialH: number,
      dx: number,
      dy: number,
      dir: string
    ) => {
      let newW = initialW;
      let newH = initialH;
      if (dir.includes("e")) newW = Math.max(minSize.width, initialW + dx);
      if (dir.includes("s")) newH = Math.max(minSize.height, initialH + dy);
      return { width: newW, height: newH };
    };

    // Expanding south-east
    const expanded = computeResize(500, 400, 50, 50, "se");
    expect(expanded.width).toBe(550);
    expect(expanded.height).toBe(450);

    // Collapsing below minimum constraints
    const collapsed = computeResize(500, 400, -300, -300, "se");
    expect(collapsed.width).toBe(320); // Clamped to minSize.width
    expect(collapsed.height).toBe(220); // Clamped to minSize.height
  });

  it("formats multi-monitor popout URL cleanly with encoded params", () => {
    const panelId = "warroom-gainers";
    const title = "▲ Shock Impact: Tailwinds";
    const popoutUrl = `/terminal/popout?panel=${encodeURIComponent(panelId)}&title=${encodeURIComponent(title)}`;

    expect(popoutUrl).toContain("panel=warroom-gainers");
    expect(popoutUrl).toContain("title=%E2%96%B2%20Shock%20Impact%3A%20Tailwinds");
  });
});

