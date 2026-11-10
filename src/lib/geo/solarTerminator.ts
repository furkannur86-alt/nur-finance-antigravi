/**
 * NUR EARTH 3D - Solar Day/Night Terminator Calculator
 * 
 * Computes exact sub-solar point, great-circle terminator curve,
 * and night hemisphere GeoJSON polygon for MapLibre/Mapbox 3D globes.
 */

export interface SolarTerminatorResult {
  nightPolygon: {
    type: "Feature";
    properties: { name: string; fill: string; opacity: number };
    geometry: {
      type: "Polygon";
      coordinates: [number, number][][];
    };
  };
  twilightLine: {
    type: "Feature";
    properties: { name: string; stroke: string; width: number };
    geometry: {
      type: "LineString";
      coordinates: [number, number][];
    };
  };
  subSolarPoint: { lat: number; lon: number };
}

/**
 * Returns sub-solar latitude (declination) and longitude in degrees.
 */
export function getSubSolarCoordinates(date: Date = new Date()): { lat: number; lon: number } {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);

  // UTC time in fractional hours
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  // Greenwich Hour Angle (GHA)
  // At 12:00 UTC, Sun is on the Prime Meridian (0 deg).
  // Earth rotates 15 deg per hour eastward, so subsolar lon is -((utcHours - 12) * 15)
  let lon = -((utcHours - 12) * 15);
  // Normalize lon to [-180, 180]
  lon = ((((lon + 180) % 360) + 360) % 360) - 180;

  // Solar declination (Cooper's approximation)
  const declination = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));

  return { lat: declination, lon };
}

/**
 * Checks whether a given geographic coordinate is currently in daylight.
 */
export function isCoordinateDaylight(lat: number, lon: number, date: Date = new Date()): boolean {
  const { lat: sunLat, lon: sunLon } = getSubSolarCoordinates(date);
  const phi1 = (lat * Math.PI) / 180;
  const phi2 = (sunLat * Math.PI) / 180;
  const deltaLambda = ((lon - sunLon) * Math.PI) / 180;

  // Cosine of solar zenith angle
  const cosZenith = Math.sin(phi1) * Math.sin(phi2) + Math.cos(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  return cosZenith > 0;
}

/**
 * Generates the Solar Terminator GeoJSON polygon (Night shadow) and twilight LineString.
 */
export function getSolarTerminatorGeoJson(date: Date = new Date()): SolarTerminatorResult {
  const { lat: sunLat, lon: sunLon } = getSubSolarCoordinates(date);
  const decRad = (sunLat * Math.PI) / 180;
  const tanDec = Math.tan(decRad);

  const coords: [number, number][] = [];
  // Sample longitude from -180 to 180 with 2 degree resolution for smooth spherical rendering
  for (let lon = -180; lon <= 180; lon += 2) {
    const lonDiffRad = ((lon - sunLon) * Math.PI) / 180;
    let latRad: number;
    if (Math.abs(tanDec) < 1e-6) {
      latRad = 0;
    } else {
      latRad = Math.atan(-Math.cos(lonDiffRad) / tanDec);
    }
    const lat = (latRad * 180) / Math.PI;
    // Clamp to avoid globe seam singularities
    coords.push([lon, Math.max(-85, Math.min(85, lat))]);
  }

  // The dark side extends to the pole currently receiving no direct sunlight
  // When sunLat > 0 (Northern summer), South pole is in darkness (-90)
  // When sunLat < 0 (Northern winter), North pole is in darkness (+90)
  const nightSidePoleLat = sunLat >= 0 ? -90 : 90;

  const polygonCoords: [number, number][] = [
    ...coords,
    [180, nightSidePoleLat],
    [-180, nightSidePoleLat],
    coords[0],
  ];

  return {
    nightPolygon: {
      type: "Feature",
      properties: { name: "Night Hemisphere", fill: "#020617", opacity: 0.42 },
      geometry: {
        type: "Polygon",
        coordinates: [polygonCoords],
      },
    },
    twilightLine: {
      type: "Feature",
      properties: { name: "Twilight Line", stroke: "#f59e0b", width: 2 },
      geometry: {
        type: "LineString",
        coordinates: coords,
      },
    },
    subSolarPoint: { lat: sunLat, lon: sunLon },
  };
}

