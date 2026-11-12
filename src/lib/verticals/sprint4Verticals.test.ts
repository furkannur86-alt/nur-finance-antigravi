import { describe, expect, it } from "vitest";
import {
  MINERAL_COLOR_MAP,
  SOVEREIGN_MARITIME_CHOKEPOINTS,
  SQUAWK_EMERGENCY_CODES,
  buildRealEstateMetro,
  buildSubsurfaceGeoJson,
  classifySecEightKItem,
  computeCompositeEsgScore,
  computeSevenPillarSovereignRisk,
} from "./sprint4Verticals";

describe("Sprint 4 Quick-Win Verticals, Subsurface Lite & Sovereign OSINT (§10.3-§10.4, §14)", () => {
  it("computes deterministic weighted ESG composite score clamped cleanly to 0..100", () => {
    expect(computeCompositeEsgScore(80, 70, 90)).toBe(80);
    expect(computeCompositeEsgScore(120, -10, 50)).toBe(55);
  });

  it("calculates real estate cap-rate spread in bps and assigns stress regime", () => {
    const attractive = buildRealEstateMetro("Frankfurt", "DE", "VNA.DE", 4.65, 2.38, 95.1);
    expect(attractive.spreadBps).toBe(227);
    expect(attractive.stressRegime).toBe("ATTRACTIVE_CARRY");

    const stressed = buildRealEstateMetro("Istanbul", "TR", "EKGYO.IS", 8.9, 27.5, 94.0);
    expect(stressed.spreadBps).toBe(-1860);
    expect(stressed.stressRegime).toBe("RATE_STRESSED");
  });

  it("classifies SEC Form 8-K event descriptions accurately for M&A radar", () => {
    expect(classifySecEightKItem("Item 2.01 Completion of Acquisition of Assets").itemCode).toBe("2.01");
    expect(classifySecEightKItem("Item 1.01 Entry into a Material Definitive Agreement").category).toBe(
      "M&A_DEFINITIVE"
    );
    expect(classifySecEightKItem("Item 5.02 Departure of Directors").category).toBe(
      "LEADERSHIP_CHANGE"
    );
  });

  it("builds Subsurface Commodities Lite GeoJSON with all 6 canonical mineral hex colors", () => {
    expect(MINERAL_COLOR_MAP.LITHIUM).toBe("#06B6D4");
    expect(MINERAL_COLOR_MAP.COBALT).toBe("#3B82F6");
    expect(MINERAL_COLOR_MAP.RARE_EARTHS).toBe("#A855F7");
    expect(MINERAL_COLOR_MAP.COPPER).toBe("#F97316");
    expect(MINERAL_COLOR_MAP.GOLD).toBe("#EAB308");
    expect(MINERAL_COLOR_MAP.OIL_LNG).toBe("#EF4444");

    const geojson = buildSubsurfaceGeoJson();
    expect(geojson.type).toBe("FeatureCollection");
    expect(geojson.features).toHaveLength(6);
    expect(geojson.features[0].geometry.type).toBe("Point");
  });

  it("covers all 6 maritime chokepoints, squawk codes, and 7-pillar sovereign risk score", () => {
    expect(SOVEREIGN_MARITIME_CHOKEPOINTS).toHaveLength(6);
    expect(Object.keys(SQUAWK_EMERGENCY_CODES)).toEqual(["7400", "7500", "7600", "7700"]);

    const safe = computeSevenPillarSovereignRisk({
      politicalStability: 80,
      debtToGdpHealth: 75,
      fxReserveAdequacy: 85,
      energyIndependence: 70,
      foodWaterResilience: 80,
      cyberResilience: 90,
      borderConflictSafety: 80,
    });
    expect(safe.resilienceScore).toBe(80);
    expect(safe.sovereignRiskScore).toBe(20);
    expect(safe.band).toBe("LOW");

    const highRisk = computeSevenPillarSovereignRisk({
      politicalStability: 30,
      debtToGdpHealth: 35,
      fxReserveAdequacy: 25,
      energyIndependence: 20,
      foodWaterResilience: 40,
      cyberResilience: 45,
      borderConflictSafety: 22,
    });
    expect(highRisk.band).toBe("HIGH");
  });
});

