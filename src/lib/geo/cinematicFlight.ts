/**
 * Cinematic Flight & Camera Trajectory Engine (v8.3)
 *
 * Implements:
 * 1. Great-circle / Haversine distance calculations
 * 2. Adaptive flight duration (2s - 7.5s based on distance)
 * 3. Parabolic arc flight trajectories (camera pulls up to view Earth curve, then dives into target)
 * 4. Cinematic FlightQueue (replaces fragile setInterval, ensures dwell time, prevents mid-flight interrupts)
 * 5. Smart Target Selection with category + continent diversity (no endless nuclear repetition)
 * 6. Satellite tile preloading for zero-latency arrivals
 */

export interface GeoCoords {
  lat: number;
  lon: number;
}

export interface FlightTarget {
  id: string;
  name: string;
  category: string;
  region?: string;
  lat: number;
  lon: number;
  zoom?: number;
  pitch?: number;
  bearing?: number;
  importanceScore?: number;
}

export interface ParabolicFlightState {
  startYaw: number;
  startPitch: number;
  startZoom: number;
  targetYaw: number;
  targetPitch: number;
  targetZoom: number;
  startTime: number;
  durationMs: number;
  apexZoomBoost: number;
}

const EARTH_RADIUS_KM = 6371;

/**
 * Calculates Great Circle / Haversine distance in kilometers between two lat/lon points.
 */
export function calculateGreatCircleDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Computes angular distance in radians between two spherical coordinates.
 */
export function calculateAngularDistanceRad(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;
  const cosAngle =
    Math.sin(phi1) * Math.sin(phi2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  return Math.acos(Math.max(-1, Math.min(1, cosAngle)));
}

/**
 * Calculates adaptive flight duration (in ms) based on Haversine distance.
 * Short distances (~200 km) -> 2000ms - 2500ms
 * Medium distances (~2500 km) -> 3500ms - 4500ms
 * Intercontinental distances (> 10000 km) -> 6000ms - 7500ms
 */
export function calculateAdaptiveFlightDuration(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
  options?: { minDurationMs?: number; maxDurationMs?: number }
): number {
  const minMs = options?.minDurationMs ?? 2000;
  const maxMs = options?.maxDurationMs ?? 7500;
  const distKm = calculateGreatCircleDistanceKm(fromLat, fromLon, toLat, toLon);

  // Non-linear sqrt scaling: fast regional hops, graceful orbital intercontinental sweeps
  const fraction = Math.min(1, Math.max(0, distKm / 12500));
  const t = Math.sqrt(fraction);
  return Math.round(minMs + (maxMs - minMs) * t);
}

/**
 * Computes the parabolic apex altitude boost for orbital arc flight.
 * Greater distance = higher camera altitude during mid-flight.
 */
export function calculateApexAltitudeBoost(distanceKm: number): number {
  // Max boost of ~1.65 zoom units at ~15,000 km, minimal boost for local moves
  const norm = Math.min(1, distanceKm / 12000);
  return 0.15 + 1.5 * norm;
}

/**
 * Evaluates the parabolic camera arc at normalized time t in [0, 1].
 */
export function evaluateParabolicFlight(
  state: ParabolicFlightState,
  nowMs: number
): {
  yaw: number;
  pitch: number;
  zoom: number;
  isComplete: boolean;
  progress: number;
} {
  const elapsed = nowMs - state.startTime;
  const rawProgress = Math.min(1, Math.max(0, elapsed / state.durationMs));

  // Smoothstep easing for pitch/yaw
  const s = rawProgress * rawProgress * (3 - 2 * rawProgress);

  const yaw = state.startYaw + (state.targetYaw - state.startYaw) * s;
  const pitch = state.startPitch + (state.targetPitch - state.startPitch) * s;

  // Base interpolated zoom
  const baseZoom = state.startZoom + (state.targetZoom - state.startZoom) * s;

  // Parabolic arch: sin(pi * t) reaches 1.0 at midpoint t=0.5
  const arcCurve = Math.sin(Math.PI * rawProgress);
  const zoom = baseZoom + state.apexZoomBoost * arcCurve;

  return {
    yaw,
    pitch,
    zoom,
    isComplete: rawProgress >= 1,
    progress: rawProgress,
  };
}

/**
 * Smart Target Selection:
 * Avoids repetition by enforcing:
 * 1. Category rotation (e.g. BOURSE -> STUDIO -> CHOKEPOINT -> CONFLICT -> NUCLEAR)
 * 2. Region / Continent diversity
 * 3. Weighted randomness from top-K candidates
 */
export function selectNextCinematicTarget<T extends FlightTarget>(
  candidates: T[],
  lastSelected: T | null,
  recentHistory: string[] = []
): T | null {
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  // Exclude last 4 visited targets if candidates pool is large enough
  const historySet = new Set(recentHistory.slice(-4));
  const validCandidates =
    candidates.filter((c) => !historySet.has(c.id));
  const pool = validCandidates.length > 0 ? validCandidates : candidates;

  // Score candidate diversity against lastSelected
  const scored = pool.map((c) => {
    let score = c.importanceScore ?? 50;

    // Bonus for different category
    if (lastSelected && c.category !== lastSelected.category) {
      score += 35;
    }

    // Bonus for different region/continent
    if (lastSelected && c.region && lastSelected.region && c.region !== lastSelected.region) {
      score += 25;
    }

    // Random jitter so identical scores don't lock order
    score += Math.random() * 15;

    return { item: c, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick randomly from the top 3 items
  const topK = scored.slice(0, Math.min(3, scored.length));
  const chosenIndex = Math.floor(Math.random() * topK.length);
  return topK[chosenIndex].item;
}

/**
 * FlightQueue:
 * Robust queue manager that replaces naive setInterval.
 * Coordinates arrival, dwell period (e.g. 10-15s), and smooth transitions.
 */
export class CinematicFlightQueue<T extends FlightTarget> {
  private queue: T[] = [];
  private currentTarget: T | null = null;
  private isFlying = false;
  private dwellTimeout: ReturnType<typeof setTimeout> | null = null;
  private history: string[] = [];

  constructor(
    private options: {
      dwellTimeMs?: number;
      onFlightStart: (target: T, durationMs: number) => void;
      onFlightArrived?: (target: T) => void;
    }
  ) {}

  public get current(): T | null {
    return this.currentTarget;
  }

  public get active(): boolean {
    return this.isFlying;
  }

  public enqueue(target: T) {
    this.queue.push(target);
    this.processNext();
  }

  public setQueue(targets: T[]) {
    this.queue = [...targets];
    this.processNext();
  }

  public interruptAndFlyTo(target: T, fromCoords?: GeoCoords) {
    if (this.dwellTimeout) {
      clearTimeout(this.dwellTimeout);
      this.dwellTimeout = null;
    }
    this.queue = [];
    this.executeFlight(target, fromCoords);
  }

  public stop() {
    if (this.dwellTimeout) {
      clearTimeout(this.dwellTimeout);
      this.dwellTimeout = null;
    }
    this.queue = [];
    this.isFlying = false;
  }

  private processNext() {
    if (this.isFlying || this.dwellTimeout !== null || this.queue.length === 0) {
      return;
    }
    const next = this.queue.shift();
    if (next) {
      this.executeFlight(next);
    }
  }

  private executeFlight(target: T, fromCoords?: GeoCoords) {
    this.isFlying = true;
    const startLat = fromCoords?.lat ?? (this.currentTarget?.lat ?? 30.0);
    const startLon = fromCoords?.lon ?? (this.currentTarget?.lon ?? 35.0);

    const durationMs = calculateAdaptiveFlightDuration(
      startLat,
      startLon,
      target.lat,
      target.lon
    );

    this.currentTarget = target;
    this.history.push(target.id);
    if (this.history.length > 20) this.history.shift();

    this.options.onFlightStart(target, durationMs);

    // Schedule arrival and subsequent dwell period
    setTimeout(() => {
      this.isFlying = false;
      this.options.onFlightArrived?.(target);

      const dwellMs = this.options.dwellTimeMs ?? 10000;
      this.dwellTimeout = setTimeout(() => {
        this.dwellTimeout = null;
        this.processNext();
      }, dwellMs);
    }, durationMs + 100);
  }
}

/**
 * Preloads satellite / map imagery tiles into browser cache ahead of arrival.
 */
export function preloadSatelliteTiles(
  lat: number,
  lon: number,
  zoom: number = 14
): void {
  if (typeof window === "undefined") return;

  // Convert lat/lon to tile numbers
  const n = Math.pow(2, Math.floor(zoom));
  const x = Math.floor(((lon + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );

  // Preload a 2x2 cluster around target
  const offsets = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, 1],
  ];

  offsets.forEach(([dx, dy]) => {
    const tileX = x + dx;
    const tileY = y + dy;
    if (tileX >= 0 && tileY >= 0) {
      const img = new Image();
      img.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Math.floor(
        zoom
      )}/${tileY}/${tileX}`;
    }
  });
}
