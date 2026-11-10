import { describe, it, expect } from "vitest";
import {
  getSubSolarCoordinates,
  isCoordinateDaylight,
  getSolarTerminatorGeoJson,
} from "./solarTerminator";

describe("Solar Terminator & Day/Night Geometry", () => {
  it("calculates reasonable subsolar point for noon UTC", () => {
    // 2026-06-21 at 12:00:00 UTC (Summer Solstice, noon at Greenwich)
    const solsticeNoon = new Date(Date.UTC(2026, 5, 21, 12, 0, 0));
    const coords = getSubSolarCoordinates(solsticeNoon);

    // Longitude at 12:00 UTC should be close to 0°
    expect(Math.abs(coords.lon)).toBeLessThan(1.0);
    // Declination in late June should be close to +23.4°
    expect(coords.lat).toBeGreaterThan(20);
    expect(coords.lat).toBeLessThan(24.5);
  });

  it("determines daylight correctly for known daytime locations", () => {
    // 2026-06-21 at 12:00 UTC: London (51.5°N, 0°W) should be in full daylight
    const solsticeNoon = new Date(Date.UTC(2026, 5, 21, 12, 0, 0));
    expect(isCoordinateDaylight(51.5, 0, solsticeNoon)).toBe(true);

    // Opposite side of Earth: Pacific (0°N, 180°W) at 12:00 UTC is midnight -> night
    expect(isCoordinateDaylight(0, 180, solsticeNoon)).toBe(false);
  });

  it("generates valid GeoJSON polygon and linestring for MapLibre", () => {
    const geo = getSolarTerminatorGeoJson();
    expect(geo.nightPolygon.type).toBe("Feature");
    expect(geo.nightPolygon.geometry.type).toBe("Polygon");
    expect(geo.nightPolygon.geometry.coordinates[0].length).toBeGreaterThan(50);

    expect(geo.twilightLine.type).toBe("Feature");
    expect(geo.twilightLine.geometry.type).toBe("LineString");
    expect(geo.twilightLine.geometry.coordinates.length).toBeGreaterThan(50);
  });
});

