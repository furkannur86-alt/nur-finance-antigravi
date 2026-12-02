import { describe, it, expect } from "vitest";
import SovereignVerticalsPanel, {
  SOVEREIGN_VERTICAL_TABS,
} from "./SovereignVerticalsPanel";
import {
  SPRINT4_ESG_UNIVERSE,
  REGTECH_OBLIGATION_RADAR,
  GLOBAL_REAL_ESTATE_HEATMAP,
  COMMODITY_RESERVE_DEPOSITS,
  SOVEREIGN_MARITIME_CHOKEPOINTS,
  buildSubsurfaceGeoJson,
} from "@/lib/verticals/sprint4Verticals";
import {
  PHASE2_SATELLITE_SITES,
  PHASE2_SUPPLY_CHAIN_RISKS,
  PHASE2_CARBON_NDVI_PROJECTS,
  PHASE2_INSURANCE_POLICIES,
} from "@/lib/verticals/phase2Verticals";
import { PANEL_ENTITLEMENT_MAP } from "@/lib/config/tierCatalog";

describe("SovereignVerticalsPanel Component & Engine Wiring", () => {
  it("exports SovereignVerticalsPanel as a default function component", () => {
    expect(SovereignVerticalsPanel).toBeDefined();
    expect(typeof SovereignVerticalsPanel).toBe("function");
  });

  it("exposes all 4 institutional vertical tabs covering Sprint 4 and Phase 2", () => {
    expect(SOVEREIGN_VERTICAL_TABS).toHaveLength(4);
    expect(SOVEREIGN_VERTICAL_TABS.map((t) => t.key)).toEqual([
      "esg-regtech",
      "re-ma",
      "subsurface-osint",
      "phase2-intel",
    ]);
  });

  it("wires complete Sprint 4 & Phase 2 canonical datasets without gaps", () => {
    expect(SPRINT4_ESG_UNIVERSE.length).toBeGreaterThanOrEqual(4);
    expect(REGTECH_OBLIGATION_RADAR.length).toBeGreaterThanOrEqual(4);
    expect(GLOBAL_REAL_ESTATE_HEATMAP.length).toBeGreaterThanOrEqual(6);
    expect(COMMODITY_RESERVE_DEPOSITS).toHaveLength(6);
    expect(buildSubsurfaceGeoJson().features).toHaveLength(6);
    expect(SOVEREIGN_MARITIME_CHOKEPOINTS).toHaveLength(6);
    expect(PHASE2_SATELLITE_SITES.length).toBeGreaterThanOrEqual(3);
    expect(PHASE2_SUPPLY_CHAIN_RISKS.length).toBeGreaterThanOrEqual(2);
    expect(PHASE2_CARBON_NDVI_PROJECTS.length).toBeGreaterThanOrEqual(3);
    expect(PHASE2_INSURANCE_POLICIES.length).toBeGreaterThanOrEqual(2);
  });

  it("registers sovereign-verticals entitlement in tierCatalog", () => {
    expect(PANEL_ENTITLEMENT_MAP["sovereign-verticals"]).toBe("quant_pro");
  });
});

