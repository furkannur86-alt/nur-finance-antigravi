import { describe, it, expect } from "vitest";
import BroadcastStudioView from "./BroadcastStudioView";
import { NUR_BROADCAST_STUDIOS } from "@/lib/geo/nurStudioLocations";

describe("BroadcastStudioView Component Architecture & Studio Telemetry", () => {
  it("exports BroadcastStudioView as default export function", () => {
    expect(BroadcastStudioView).toBeDefined();
    expect(typeof BroadcastStudioView).toBe("function");
  });

  it("has exactly 17 global broadcast studios declared in telemetry", () => {
    expect(NUR_BROADCAST_STUDIOS).toBeDefined();
    expect(NUR_BROADCAST_STUDIOS.length).toBe(17);
  });

  it("verifies Global HQ is New York with Umay Nur as the Lead Face", () => {
    const nyStudio = NUR_BROADCAST_STUDIOS.find((s) => s.id === "studio-nyc");
    expect(nyStudio).toBeDefined();
    expect(nyStudio?.city).toBe("New York");
    expect(nyStudio?.currentAnchor).toContain("Umay Nur");
    expect(nyStudio?.studioType).toBe("GLOBAL_HQ");
  });

  it("verifies Istanbul studio has Defne Aras as Regional Moderator", () => {
    const istStudio = NUR_BROADCAST_STUDIOS.find((s) => s.id === "studio-istanbul");
    expect(istStudio).toBeDefined();
    expect(istStudio?.city).toBe("Istanbul");
    expect(istStudio?.currentAnchor).toContain("Defne Aras");
    expect(istStudio?.studioType).toBe("MEDIA_BROADCAST_HUB");
  });

  it("verifies London studio has Victoria Ashworth for LSE Desk", () => {
    const lonStudio = NUR_BROADCAST_STUDIOS.find((s) => s.id === "studio-london");
    expect(lonStudio).toBeDefined();
    expect(lonStudio?.city).toBe("London");
    expect(lonStudio?.currentAnchor).toContain("Victoria Ashworth");
  });

  it("verifies Mumbai studio has Ananya Sharma for Dalal Street / Nifty 50", () => {
    const bomStudio = NUR_BROADCAST_STUDIOS.find((s) => s.id === "studio-mumbai");
    expect(bomStudio).toBeDefined();
    expect(bomStudio?.city).toBe("Mumbai");
    expect(bomStudio?.currentAnchor).toContain("Ananya Sharma");
  });

  it("ensures all 17 studios have valid geographic coordinates and badge colors", () => {
    for (const studio of NUR_BROADCAST_STUDIOS) {
      expect(studio.lat).toBeGreaterThanOrEqual(-90);
      expect(studio.lat).toBeLessThanOrEqual(90);
      expect(studio.lon).toBeGreaterThanOrEqual(-180);
      expect(studio.lon).toBeLessThanOrEqual(180);
      expect(studio.badgeColor).toMatch(/^#/);
      expect(studio.language).toBeDefined();
    }
  });
});
