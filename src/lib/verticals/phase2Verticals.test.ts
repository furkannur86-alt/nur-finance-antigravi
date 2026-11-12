import { describe, expect, it } from "vitest";
import {
  PHASE2_CARBON_NDVI_PROJECTS,
  PHASE2_INSURANCE_POLICIES,
  PHASE2_SATELLITE_SITES,
  PHASE2_SUPPLY_CHAIN_RISKS,
  evaluateCarbonProjectIntegrity,
  priceParametricRateOnLine,
  scoreSupplyChainBottleneck,
} from "./phase2Verticals";

describe("Sprint 5 Phase 2 Verticals (#3 Satellite, #8 Supply Chain, #9 Carbon NDVI, #10 Insurance)", () => {
  it("uses realistic ESA Sentinel-2 10m / NASA VIIRS sensors with zero 0.15m SAR claims", () => {
    expect(PHASE2_SATELLITE_SITES.length).toBeGreaterThanOrEqual(3);
    for (const site of PHASE2_SATELLITE_SITES) {
      expect(["ESA_SENTINEL_2_10M", "NASA_VIIRS_DNB", "USGS_PORT_AIS"]).toContain(
        site.sensorSource
      );
    }
  });

  it("scores supply chain bottleneck severity deterministically", () => {
    const critical = scoreSupplyChainBottleneck(11.5, 1.72);
    expect(critical.status).toBe("CRITICAL_REROUTE");
    expect(critical.bottleneckScore).toBeGreaterThanOrEqual(65);

    const normal = scoreSupplyChainBottleneck(1.0, 1.05);
    expect(normal.status).toBe("NORMAL");
    expect(PHASE2_SUPPLY_CHAIN_RISKS).toHaveLength(2);
  });

  it("classifies Copernicus Sentinel-2 NDVI carbon project integrity bands", () => {
    expect(evaluateCarbonProjectIntegrity(0.64, 0.03)).toBe("HIGH_INTEGRITY");
    expect(evaluateCarbonProjectIntegrity(0.37, -0.05)).toBe("MONITOR");
    expect(evaluateCarbonProjectIntegrity(0.21, -0.14)).toBe("BUFFER_HOLD");
    expect(PHASE2_CARBON_NDVI_PROJECTS).toHaveLength(3);
  });

  it("prices parametric insurance rate-on-line cleanly above expected loss", () => {
    expect(priceParametricRateOnLine(2.1)).toBe(3.8);
    expect(priceParametricRateOnLine(3.4)).toBe(5.68);
    expect(PHASE2_INSURANCE_POLICIES).toHaveLength(2);
  });
});

