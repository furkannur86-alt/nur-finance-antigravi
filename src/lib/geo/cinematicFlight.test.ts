import { describe, it, expect } from "vitest";
import {
  calculateGreatCircleDistanceKm,
  calculateAdaptiveFlightDuration,
  calculateApexAltitudeBoost,
  evaluateParabolicFlight,
  selectNextCinematicTarget,
  FlightTarget,
} from "./cinematicFlight";

describe("cinematicFlight", () => {
  it("calculates great circle distances accurately", () => {
    // Istanbul (41.0082, 28.9784) to London (51.5074, -0.1278) ~ 2500 km
    const distIstLon = calculateGreatCircleDistanceKm(41.0082, 28.9784, 51.5074, -0.1278);
    expect(distIstLon).toBeGreaterThan(2400);
    expect(distIstLon).toBeLessThan(2600);

    // Istanbul to Tokyo (35.6762, 139.6503) ~ 8950 km
    const distIstTyo = calculateGreatCircleDistanceKm(41.0082, 28.9784, 35.6762, 139.6503);
    expect(distIstTyo).toBeGreaterThan(8800);
    expect(distIstTyo).toBeLessThan(9100);
  });

  it("calculates adaptive flight duration scaling with distance", () => {
    // Very close (~10 km) should be near minDuration (2000ms)
    const shortDur = calculateAdaptiveFlightDuration(41.0, 29.0, 41.05, 29.05);
    expect(shortDur).toBeGreaterThanOrEqual(2000);
    expect(shortDur).toBeLessThan(2600);

    // Istanbul to London (~2500 km) should be medium (~4000ms - 5000ms)
    const medDur = calculateAdaptiveFlightDuration(41.0082, 28.9784, 51.5074, -0.1278);
    expect(medDur).toBeGreaterThan(3800);
    expect(medDur).toBeLessThan(5200);

    // Istanbul to Tokyo (~8950 km) should be cinematic (~6000ms - 7500ms)
    const longDur = calculateAdaptiveFlightDuration(41.0082, 28.9784, 35.6762, 139.6503);
    expect(longDur).toBeGreaterThan(6000);
    expect(longDur).toBeLessThanOrEqual(7500);
  });

  it("calculates parabolic altitude apex boost", () => {
    const lowBoost = calculateApexAltitudeBoost(200);
    const highBoost = calculateApexAltitudeBoost(10000);
    expect(highBoost).toBeGreaterThan(lowBoost);
  });

  it("evaluates parabolic arc correctly through progression", () => {
    const flight = {
      startYaw: 0,
      startPitch: 0,
      startZoom: 2.0,
      targetYaw: 1.5,
      targetPitch: 0.5,
      targetZoom: 1.0,
      startTime: 1000,
      durationMs: 4000,
      apexZoomBoost: 1.2,
    };

    // At t = 0 (start)
    const atStart = evaluateParabolicFlight(flight, 1000);
    expect(atStart.yaw).toBeCloseTo(0);
    expect(atStart.zoom).toBeCloseTo(2.0);
    expect(atStart.isComplete).toBe(false);

    // At t = 0.5 (mid-flight, apex altitude)
    const atMid = evaluateParabolicFlight(flight, 3000);
    // Base zoom is 1.5, apex adds 1.2 * sin(pi/2) = 1.2 -> zoom ~ 2.7
    expect(atMid.zoom).toBeGreaterThan(2.0);
    expect(atMid.isComplete).toBe(false);

    // At t = 1.0 (arrival)
    const atEnd = evaluateParabolicFlight(flight, 5000);
    expect(atEnd.yaw).toBeCloseTo(1.5);
    expect(atEnd.pitch).toBeCloseTo(0.5);
    expect(atEnd.zoom).toBeCloseTo(1.0);
    expect(atEnd.isComplete).toBe(true);
  });

  it("selects next target emphasizing category and regional diversity", () => {
    const targets: FlightTarget[] = [
      { id: "1", name: "Zaporizhzhia NPP", category: "NUCLEAR", region: "EUROPE", lat: 47.5, lon: 34.5 },
      { id: "2", name: "Natanz", category: "NUCLEAR", region: "MIDDLE_EAST", lat: 33.7, lon: 51.7 },
      { id: "3", name: "NYSE Wall Street", category: "BOURSE", region: "AMERICAS", lat: 40.7, lon: -74.0 },
      { id: "4", name: "NUR Tokyo Studio", category: "STUDIO", region: "ASIA", lat: 35.6, lon: 139.7 },
      { id: "5", name: "Hormuz Chokepoint", category: "CHOKEPOINT", region: "MIDDLE_EAST", lat: 26.5, lon: 56.2 },
    ];

    const lastSelected = targets[0]; // NUCLEAR / EUROPE
    // Next selection should favor non-NUCLEAR, non-EUROPE (e.g. BOURSE in AMERICAS, STUDIO in ASIA, etc.)
    const next = selectNextCinematicTarget(targets, lastSelected, ["1"]);
    expect(next).not.toBeNull();
    expect(next?.id).not.toBe("1");
  });
});
