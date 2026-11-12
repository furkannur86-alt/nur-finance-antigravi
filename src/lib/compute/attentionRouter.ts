/**
 * NUR Finance v8.3 — Attention-Driven Compute & Research Allocation Router.
 * Dynamically scales AI/OSINT/Quant depth based on real-time trader density,
 * routes low-trader-density events to lightweight social content, and ALWAYS
 * archives causal event metadata into the long-term Globe Map Neuro-Graph.
 */

export interface EventAttentionTelemetry {
  eventId: string;
  globeMode: "MEDIA_NEWSROOM" | "FINANCE_NEURAL";
  activeViewers: number;
  concurrentPopouts: number;
  avgDwellSeconds: number;
  watchlistAttachments: number;
  traderTierWeight: number; // Free=1, Pro=3, Institutional=8 aggregate sum
  socialEngagementScore: number;
  lastEscalatedAtUnix?: number;
}

export type ComputeAllocationTier =
  | "HIGH_TRADER_DEEP_RESEARCH"
  | "STANDARD_MONITOR"
  | "LOW_DENSITY_SOCIAL_ROUTE";

export interface NeuroGraphCausalNode {
  eventId: string;
  globeMode: "MEDIA_NEWSROOM" | "FINANCE_NEURAL";
  coords: { lat: number; lon: number };
  entities: string[];
  category: string;
  initialFefScore: number;
  traderDensityScore: number;
  loggedAtIso: string;
}

export interface ComputeRoutingDecision {
  eventId: string;
  traderDensityScore: number;
  tier: ComputeAllocationTier;
  aiResearchDepth: "MULTI_SOURCE_DEEP" | "STANDARD_SUMMARY" | "BATCH_LIGHTWEIGHT";
  refreshIntervalSec: number;
  routeToSocialEngine: boolean;
  neuroGraphLogged: boolean;
}

const HIGH_DENSITY_THRESHOLD = 50;
const LOW_DENSITY_THRESHOLD = 15;
const HYSTERESIS_COOLDOWN_SEC = 600; // 10 minutes
const NEURO_GRAPH_LOG: NeuroGraphCausalNode[] = [];
const MAX_NEURO_GRAPH_NODES = 1000;

/**
 * Computes weighted TraderDensityScore from aggregate event telemetry.
 */
export function computeTraderDensityScore(t: EventAttentionTelemetry): number {
  const score =
    Math.max(0, t.activeViewers) * 1 +
    Math.max(0, t.concurrentPopouts) * 4 +
    Math.max(0, t.watchlistAttachments) * 5 +
    Math.max(0, t.avgDwellSeconds) / 30 +
    Math.max(0, t.traderTierWeight) * 2;
  return +score.toFixed(2);
}

/**
 * Mandatory invariant: every processed event logs a lightweight causal node
 * into the long-term Globe Map Neuro-Graph regardless of compute throttling.
 */
export function logNeuroGraphEvent(node: Omit<NeuroGraphCausalNode, "loggedAtIso">): NeuroGraphCausalNode {
  const entry: NeuroGraphCausalNode = {
    ...node,
    loggedAtIso: new Date().toISOString(),
  };
  NEURO_GRAPH_LOG.push(entry);
  if (NEURO_GRAPH_LOG.length > MAX_NEURO_GRAPH_NODES) {
    NEURO_GRAPH_LOG.shift();
  }
  return entry;
}

export function getNeuroGraphCausalLog(): NeuroGraphCausalNode[] {
  return [...NEURO_GRAPH_LOG];
}

/**
 * Evaluates event attention telemetry, routes compute vs. social output,
 * and logs the event into the Globe Map Neuro-Graph.
 */
export function routeEventCompute(
  telemetry: EventAttentionTelemetry,
  metadata: {
    coords: { lat: number; lon: number };
    entities: string[];
    category: string;
    initialFefScore: number;
  },
  nowUnix: number = Math.floor(Date.now() / 1000),
): ComputeRoutingDecision {
  const density = computeTraderDensityScore(telemetry);
  const inCooldown =
    typeof telemetry.lastEscalatedAtUnix === "number" &&
    nowUnix - telemetry.lastEscalatedAtUnix < HYSTERESIS_COOLDOWN_SEC;

  let tier: ComputeAllocationTier;
  if (density >= HIGH_DENSITY_THRESHOLD || inCooldown) {
    tier = "HIGH_TRADER_DEEP_RESEARCH";
  } else if (density >= LOW_DENSITY_THRESHOLD) {
    tier = "STANDARD_MONITOR";
  } else {
    tier = "LOW_DENSITY_SOCIAL_ROUTE";
  }

  logNeuroGraphEvent({
    eventId: telemetry.eventId,
    globeMode: telemetry.globeMode,
    coords: metadata.coords,
    entities: metadata.entities,
    category: metadata.category,
    initialFefScore: metadata.initialFefScore,
    traderDensityScore: density,
  });

  if (tier === "HIGH_TRADER_DEEP_RESEARCH") {
    return {
      eventId: telemetry.eventId,
      traderDensityScore: density,
      tier,
      aiResearchDepth: "MULTI_SOURCE_DEEP",
      refreshIntervalSec: 15,
      routeToSocialEngine: telemetry.socialEngagementScore >= 40,
      neuroGraphLogged: true,
    };
  }

  if (tier === "STANDARD_MONITOR") {
    return {
      eventId: telemetry.eventId,
      traderDensityScore: density,
      tier,
      aiResearchDepth: "STANDARD_SUMMARY",
      refreshIntervalSec: 60,
      routeToSocialEngine: telemetry.socialEngagementScore >= 25,
      neuroGraphLogged: true,
    };
  }

  return {
    eventId: telemetry.eventId,
    traderDensityScore: density,
    tier,
    aiResearchDepth: "BATCH_LIGHTWEIGHT",
    refreshIntervalSec: 300,
    routeToSocialEngine: telemetry.socialEngagementScore >= 10 || telemetry.globeMode === "MEDIA_NEWSROOM",
    neuroGraphLogged: true,
  };
}

