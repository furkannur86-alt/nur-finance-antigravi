/**
 * NUR FINANCE — V3 STORY ARC LIFECYCLE STORE & TRIPLE-SYNC BRIDGE (§7.4)
 *
 * Tracks persistent geo-financial storylines across:
 *   ACTIVE -> COOLING -> CLOSED
 * Deep-links directly into `/terminal?arc={arcId}` to synchronize the 3D Globe
 * focus coordinates, primary NurChart ticker, and Intelligence news history.
 */

export type StoryArcState = "ACTIVE" | "COOLING" | "CLOSED";

export interface StoryArcRecord {
  arcId: string;
  signalId: string;
  title: string;
  regionLabel: string;
  state: StoryArcState;
  lat: number;
  lon: number;
  primaryTicker: string;
  relatedTickers: string[];
  priorityScore: number;
  summary: string;
  updatedAtIso: string;
  sourceCount: number;
}

const VALID_TRANSITIONS: Record<StoryArcState, readonly StoryArcState[]> = {
  ACTIVE: ["ACTIVE", "COOLING", "CLOSED"],
  COOLING: ["ACTIVE", "COOLING", "CLOSED"],
  CLOSED: ["CLOSED"],
};

export const INITIAL_STORY_ARCS: StoryArcRecord[] = [
  {
    arcId: "hormuz-shipping-corridor",
    signalId: "choke-hormuz",
    title: "Hormuz & Red Sea Freight Insurance Repricing",
    regionLabel: "Persian Gulf / Strait of Hormuz",
    state: "ACTIVE",
    lat: 26.5667,
    lon: 56.25,
    primaryTicker: "CL=F",
    relatedTickers: ["CL=F", "BZ=F", "ZIM", "EUR/USD"],
    priorityScore: 0.91,
    summary:
      "Elevated war-risk insurance spreads across Hormuz transit corridors lifting front-month crude volatility and container spot indices.",
    updatedAtIso: "2026-11-11T09:30:00Z",
    sourceCount: 4,
  },
  {
    arcId: "ecb-bund-yield-shift",
    signalId: "fx-bourse-fra-frankfurt",
    title: "ECB Policy Path & Eurozone 10Y Bund Term Premium",
    regionLabel: "Frankfurt / Eurozone",
    state: "ACTIVE",
    lat: 50.1109,
    lon: 8.6821,
    primaryTicker: "^GDAXI",
    relatedTickers: ["^GDAXI", "EUR/USD", "SAP.DE", "EWG"],
    priorityScore: 0.84,
    summary:
      "Cross-asset rate repricing ahead of the 12:15 UTC ECB window affecting Eurozone sovereign duration and DAX exporters.",
    updatedAtIso: "2026-11-11T08:45:00Z",
    sourceCount: 3,
  },
  {
    arcId: "bist-tcmb-disinflation",
    signalId: "fx-bourse-bist-istanbul",
    title: "CBRT Policy Stance, BIST 100 Flows & USD/TRY Carry",
    regionLabel: "Istanbul / Ankara",
    state: "ACTIVE",
    lat: 41.0082,
    lon: 28.9784,
    primaryTicker: "XU100.IS",
    relatedTickers: ["XU100.IS", "THYAO.IS", "GARAN.IS", "USD/TRY"],
    priorityScore: 0.82,
    summary:
      "Institutional bank and aviation flows on Borsa Istanbul tracked alongside 11:00 UTC CBRT rate telemetry.",
    updatedAtIso: "2026-11-11T08:00:00Z",
    sourceCount: 3,
  },
  {
    arcId: "taiwan-semi-supply-chain",
    signalId: "geo-osint-sigint-taiwan-04",
    title: "Foundry Lead-Times & Trans-Pacific Wafer Export Flows",
    regionLabel: "Taipei / East Asia",
    state: "COOLING",
    lat: 25.033,
    lon: 121.5654,
    primaryTicker: "TSM",
    relatedTickers: ["TSM", "NVDA", "SOXX", "USD/TWD"],
    priorityScore: 0.74,
    summary:
      "CoWoS packaging capacity expansion normalizing spot semiconductor freight surcharges.",
    updatedAtIso: "2026-11-10T18:15:00Z",
    sourceCount: 2,
  },
];

const memoryStoryMap = new Map<string, StoryArcRecord>(
  INITIAL_STORY_ARCS.map((arc) => [arc.arcId, arc])
);

export function listStoryArcs(stateFilter?: StoryArcState): StoryArcRecord[] {
  const all = Array.from(memoryStoryMap.values()).sort(
    (a, b) => b.priorityScore - a.priorityScore
  );
  return stateFilter ? all.filter((a) => a.state === stateFilter) : all;
}

export function getStoryArc(arcId: string): StoryArcRecord | null {
  return memoryStoryMap.get(arcId) ?? null;
}

/**
 * Resolves a StoryArcRecord from either an `?arc=` query parameter (`arcId`),
 * a `geoFinancialBridge` `signalId`, or a partial region/title slug.
 */
export function resolveStoryArc(arcOrSignalId: string | null | undefined): StoryArcRecord | null {
  if (!arcOrSignalId) return null;
  const trimmed = arcOrSignalId.trim();
  if (!trimmed) return null;

  const direct = memoryStoryMap.get(trimmed);
  if (direct) return direct;

  const normalized = trimmed.toLowerCase();
  const all = listStoryArcs();

  return (
    all.find((arc) => arc.signalId.toLowerCase() === normalized) ??
    all.find(
      (arc) =>
        arc.arcId.toLowerCase().includes(normalized) ||
        arc.signalId.toLowerCase().includes(normalized) ||
        normalized.includes(arc.arcId.toLowerCase()) ||
        arc.regionLabel.toLowerCase().includes(normalized)
    ) ??
    null
  );
}

export function buildTerminalArcUrl(arcId: string): string {
  return `/terminal?arc=${encodeURIComponent(arcId)}`;
}

export function transitionStoryArcState(
  arcId: string,
  nextState: StoryArcState
): { ok: boolean; arc?: StoryArcRecord; error?: string } {
  const existing = memoryStoryMap.get(arcId);
  if (!existing) {
    return { ok: false, error: `Story arc '${arcId}' not found` };
  }

  const allowed = VALID_TRANSITIONS[existing.state];
  if (!allowed.includes(nextState)) {
    return {
      ok: false,
      error: `Invalid lifecycle transition ${existing.state} -> ${nextState}`,
    };
  }

  const updated: StoryArcRecord = {
    ...existing,
    state: nextState,
    updatedAtIso: new Date().toISOString(),
  };
  memoryStoryMap.set(arcId, updated);
  return { ok: true, arc: updated };
}

