import { describe, it, expect } from "vitest";
import {
  GLOBAL_CONFLICT_THEATERS,
  GLOBAL_NUCLEAR_FACILITIES,
  COMPREHENSIVE_MARITIME_CHOKEPOINTS,
  STRATEGIC_MINERAL_CONCESSIONS,
  GLOBAL_EW_JAMMING_ZONES,
  calculateGlobalGeopoliticalShock,
} from "./globalConflictIntelligence";

describe("Global Conflict & Geofinancial Intelligence Matrix", () => {
  it("contains well-formed active conflict theaters with valid hedges", () => {
    expect(GLOBAL_CONFLICT_THEATERS.length).toBeGreaterThanOrEqual(5);
    GLOBAL_CONFLICT_THEATERS.forEach((c) => {
      expect(c.id).toBeDefined();
      expect(c.lat).toBeGreaterThanOrEqual(-90);
      expect(c.lat).toBeLessThanOrEqual(90);
      expect(c.lon).toBeGreaterThanOrEqual(-180);
      expect(c.lon).toBeLessThanOrEqual(180);
      expect(c.financialHedges.length).toBeGreaterThan(0);
      c.financialHedges.forEach((h) => {
        expect(h.assetTicker).toBeTruthy();
        expect(h.hedgeRatio).toBeGreaterThan(0);
        expect(h.hedgeRatio).toBeLessThanOrEqual(1);
      });
    });
  });

  it("contains nuclear facilities with valid IAEA ratings and financial assets", () => {
    expect(GLOBAL_NUCLEAR_FACILITIES.length).toBeGreaterThanOrEqual(6);
    GLOBAL_NUCLEAR_FACILITIES.forEach((nuc) => {
      expect(nuc.name).toBeTruthy();
      expect(nuc.riskScore).toBeGreaterThanOrEqual(0);
      expect(nuc.riskScore).toBeLessThanOrEqual(100);
      expect(nuc.financialHedges.length).toBeGreaterThan(0);
    });
  });

  it("contains maritime chokepoints with non-zero crude throughput and insurance surcharges", () => {
    expect(COMPREHENSIVE_MARITIME_CHOKEPOINTS.length).toBe(6);
    COMPREHENSIVE_MARITIME_CHOKEPOINTS.forEach((chk) => {
      expect(chk.dailyCrudeThroughputMbpd).toBeGreaterThan(0);
      expect(chk.activeTankersAIS).toBeGreaterThan(0);
      expect(chk.warRiskInsuranceSurchargeBps).toBeGreaterThanOrEqual(0);
      expect(chk.financialHedges.length).toBeGreaterThan(0);
    });
  });

  it("contains critical mineral deposits with positive global reserve shares", () => {
    expect(STRATEGIC_MINERAL_CONCESSIONS.length).toBeGreaterThanOrEqual(4);
    STRATEGIC_MINERAL_CONCESSIONS.forEach((min) => {
      expect(min.shareOfGlobalReservesPct).toBeGreaterThan(0);
      expect(min.financialHedges.length).toBeGreaterThan(0);
    });
  });

  it("contains electronic warfare and GPS jamming zones with valid radii", () => {
    expect(GLOBAL_EW_JAMMING_ZONES.length).toBeGreaterThanOrEqual(3);
    GLOBAL_EW_JAMMING_ZONES.forEach((ew) => {
      expect(ew.radiusKm).toBeGreaterThan(50);
      expect(ew.financialHedges.length).toBeGreaterThan(0);
    });
  });

  it("calculates systemic geopolitical shocks and portfolio hedge allocations deterministically", () => {
    const shock = calculateGlobalGeopoliticalShock();
    expect(shock.globalTensionIndex).toBeGreaterThan(0);
    expect(shock.globalTensionIndex).toBeLessThanOrEqual(100);
    expect(shock.activeHotspotsCount).toBeGreaterThan(15);
    expect(shock.crudeAtRiskMbpd).toBeGreaterThan(0);
    expect(shock.nuclearThreatLevel).toMatch(/^DEFCON_/);
    expect(shock.recommendedHedgePortfolio.length).toBe(5);

    const totalWeight = shock.recommendedHedgePortfolio.reduce((acc, h) => acc + h.weightPct, 0);
    expect(totalWeight).toBe(100);
  });
});

