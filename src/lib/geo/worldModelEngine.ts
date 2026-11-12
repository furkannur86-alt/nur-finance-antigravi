import { createG29WorldSnapshot, createPhase1WorldSnapshot } from "./worldModelSeed";
import type {
  ShockImpactEntity,
  ShockPropagationResult,
  WorldModelSnapshot,
  WorldStateTick,
} from "./worldModelTypes";

const DEFAULT_MAX_DEPTH = 3;
const WORLD_STATE_ARCHIVE: WorldStateTick[] = [];
const MAX_IN_MEMORY_TICKS = 288; // 24h at 5-min cadence

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}

/**
 * Normalizes event/chokepoint IDs so UI names like "strait_of_hormuz" or "HORMUZ"
 * map cleanly onto canonical chokepoint IDs ("choke-hormuz").
 */
export function resolveCanonicalChokepointId(rawId: string): string {
  const s = rawId.toLowerCase();
  if (s.includes("hormuz")) return "choke-hormuz";
  if (s.includes("suez")) return "choke-suez";
  if (s.includes("mandeb") || s.includes("red-sea") || s.includes("red_sea")) return "choke-bab-el-mandeb";
  if (s.includes("malacca")) return "choke-malacca";
  if (s.includes("taiwan")) return "choke-taiwan";
  if (s.includes("bosphorus") || s.includes("istanbul") || s.includes("black-sea")) return "choke-bosphorus";
  if (s.includes("panama")) return "choke-panama";
  return rawId;
}

/**
 * Propagates a geopolitical or supply-chain shock across the Digital Twin graph
 * (SupplyChainEdge -> SectorObject -> CompanyObject -> CountryObject) up to depth 3,
 * returning split Tailwinds (▲) and Headwinds (▼) for War-Room modules.
 */
export function propagateShockBFS(
  baseSnapshot: WorldModelSnapshot,
  eventId: string,
  shockIntensity: number, // 0-100
  nowUnix: number = Math.floor(Date.now() / 1000),
): ShockPropagationResult {
  const snapshot = structuredClone(baseSnapshot);
  const intensity = clamp(shockIntensity, 0, 100);
  const chokepointId = resolveCanonicalChokepointId(eventId);
  const tailwinds: ShockImpactEntity[] = [];
  const headwinds: ShockImpactEntity[] = [];
  const affectedEdgeIds: string[] = [];
  const visitedSectors = new Set<string>();

  // Hop 1: Mutate matching SupplyChainEdges & queue connected sectors
  const queue: Array<{ sectorId: string; depth: 1 | 2 | 3; edgeWeight: number; viaCommodity: string }> = [];

  for (const edge of snapshot.supplyEdges) {
    const hitsChokepoint = edge.chokepointIds.includes(chokepointId);
    if (!hitsChokepoint) continue;

    affectedEdgeIds.push(edge.id);
    edge.disruptionStatus = intensity >= 80 ? "SEVERED" : intensity >= 45 ? "CONGESTED" : "REROUTED";
    edge.latencyDaysDelta = Math.round((intensity / 100) * 14);

    if (snapshot.sectors[edge.sourceNodeId]) {
      queue.push({
        sectorId: edge.sourceNodeId,
        depth: 1,
        edgeWeight: edge.dependencyWeight,
        viaCommodity: edge.commodityOrInput,
      });
    }
    if (snapshot.sectors[edge.targetNodeId]) {
      queue.push({
        sectorId: edge.targetNodeId,
        depth: 1,
        edgeWeight: edge.dependencyWeight,
        viaCommodity: edge.commodityOrInput,
      });
    }
  }

  // BFS across sectors (max depth = 3)
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visitedSectors.has(current.sectorId) || current.depth > DEFAULT_MAX_DEPTH) continue;
    visitedSectors.add(current.sectorId);

    const sector = snapshot.sectors[current.sectorId];
    if (!sector) continue;

    const attenuation = current.depth === 1 ? 1.0 : current.depth === 2 ? 0.65 : 0.4;
    const rawImpact = (intensity / 100) * current.edgeWeight * attenuation * sector.supplyShockBeta;
    const causalWeight = Math.round(clamp(Math.abs(rawImpact) * 100, 15, 99));
    const projectedDeltaPct = +(rawImpact * 4.5).toFixed(2);

    sector.dailyReturnPct = +(sector.dailyReturnPct + projectedDeltaPct).toFixed(2);
    sector.updatedAtUnix = nowUnix;

    const sectorEntry: ShockImpactEntity = {
      entityType: "SECTOR",
      id: sector.id,
      label: sector.name,
      ticker: sector.benchmarkTicker,
      countryIso3: sector.countryIso3,
      causalWeight,
      projectedDeltaPct,
      hopDepth: current.depth,
      mechanism: `${current.viaCommodity} supply shock (${chokepointId})`,
    };

    if (projectedDeltaPct >= 0) {
      tailwinds.push(sectorEntry);
    } else {
      headwinds.push(sectorEntry);
    }

    // Mutate member companies
    for (const companyId of sector.companyIds) {
      const company = snapshot.companies[companyId];
      if (!company) continue;
      const stockDelta = +(projectedDeltaPct * 1.15).toFixed(2);
      company.change24hPct = +(company.change24hPct + stockDelta).toFixed(2);
      company.updatedAtUnix = nowUnix;

      const stockEntry: ShockImpactEntity = {
        entityType: "STOCK",
        id: company.id,
        label: company.name,
        ticker: company.ticker,
        countryIso3: company.countryIso3,
        causalWeight: Math.min(99, causalWeight + 4),
        projectedDeltaPct: stockDelta,
        hopDepth: current.depth,
        mechanism: `${sector.name} pass-through`,
      };
      if (stockDelta >= 0) {
        tailwinds.push(stockEntry);
      } else {
        headwinds.push(stockEntry);
      }
    }

    // Propagate country risk score
    const country = snapshot.countries[sector.countryIso3];
    if (country) {
      const riskDelta = projectedDeltaPct < 0 ? Math.round(Math.abs(projectedDeltaPct) * 3.5) : 1;
      country.geopoliticalState.compositeRiskScore = Math.round(
        clamp(country.geopoliticalState.compositeRiskScore + riskDelta, 0, 100),
      );
      country.updatedAtUnix = nowUnix;
    }

    // Enqueue 2nd/3rd hop neighbor sectors via supply edges
    if (current.depth < DEFAULT_MAX_DEPTH) {
      const nextDepth = (current.depth + 1) as 2 | 3;
      for (const neighborEdge of snapshot.supplyEdges) {
        if (neighborEdge.sourceNodeId === sector.id && !visitedSectors.has(neighborEdge.targetNodeId)) {
          queue.push({
            sectorId: neighborEdge.targetNodeId,
            depth: nextDepth,
            edgeWeight: current.edgeWeight * neighborEdge.dependencyWeight,
            viaCommodity: neighborEdge.commodityOrInput,
          });
        }
      }
    }
  }

  // Add Country-level summary impacts
  for (const country of Object.values(snapshot.countries)) {
    if (!country.geopoliticalState.chokepointDependencyIds.includes(chokepointId)) continue;
    const countrySectors = country.sectorIds.map((id) => snapshot.sectors[id]).filter(Boolean);
    const avgBeta =
      countrySectors.length > 0
        ? countrySectors.reduce((acc, s) => acc + s.supplyShockBeta, 0) / countrySectors.length
        : -0.25;
    const delta = +(avgBeta * (intensity / 100) * 2.1).toFixed(2);
    const entry: ShockImpactEntity = {
      entityType: "COUNTRY",
      id: country.iso3,
      label: country.name,
      countryIso3: country.iso3,
      causalWeight: Math.round(clamp(country.geopoliticalState.compositeRiskScore, 20, 95)),
      projectedDeltaPct: delta,
      hopDepth: 2,
      mechanism: `Sovereign exposure to ${chokepointId}`,
    };
    if (delta >= 0) tailwinds.push(entry);
    else headwinds.push(entry);
  }

  // Hop 2: Foreign Exchange & Currency Zone Macro-Transmission
  for (const zone of Object.values(snapshot.currencyZones)) {
    let fxBeta = 0;
    let rationale = "";

    if (zone.currencyCode === "USD") {
      fxBeta = 0.35;
      rationale = "Global safe-haven reserve asset flight";
    } else if (zone.currencyCode === "CHF") {
      fxBeta = 0.40;
      rationale = "Swiss Franc neutral safe-haven sovereign flow";
    } else if (zone.currencyCode === "NOK" || zone.currencyCode === "SAR") {
      fxBeta = chokepointId === "choke-hormuz" || chokepointId === "choke-suez" ? 0.38 : 0.05;
      rationale = "Petro-currency terms-of-trade windfall";
    } else if (zone.currencyCode === "TWD" && chokepointId === "choke-taiwan") {
      fxBeta = -0.75;
      rationale = "Cross-strait blockade capital flight pressure";
    } else if (zone.currencyCode === "KRW") {
      fxBeta = -0.42;
      rationale = "Energy import cost inflation & trade balance drag";
    } else if (zone.currencyCode === "TRY") {
      fxBeta = -0.48;
      rationale = "Energy import bill widening & FX reserve pressure";
    } else if (zone.currencyCode === "JPY") {
      fxBeta = -0.32;
      rationale = "Resource import bill terms-of-trade deterioration";
    } else if (zone.currencyCode === "EUR") {
      fxBeta = -0.25;
      rationale = "Energy-intensive industrial margin contraction";
    }

    if (fxBeta !== 0) {
      const delta = +(fxBeta * (intensity / 100) * 3.2).toFixed(2);
      const causalWeight = Math.round(clamp(Math.abs(fxBeta) * 100, 25, 95));
      const entry: ShockImpactEntity = {
        entityType: "FX",
        id: zone.id,
        label: `${zone.currencyCode} (${zone.anchorPair})`,
        ticker: zone.anchorPair,
        countryIso3: zone.memberCountryIso3s[0] || "GLOBAL",
        causalWeight,
        projectedDeltaPct: delta,
        hopDepth: 2,
        mechanism: rationale,
      };
      if (delta >= 0) tailwinds.push(entry);
      else headwinds.push(entry);
    }
  }

  // Hop 1: Strategic Commodities & Crypto Sovereign Flight
  const COMMODITY_SHOCKS_CATALOG = [
    {
      symbol: "BRENT",
      name: "Brent Crude Oil",
      chokes: ["choke-hormuz", "choke-suez", "choke-bab-el-mandeb"],
      beta: 1.15,
      country: "GLOBAL",
      mech: "Interdiction of maritime crude tanker corridor",
    },
    {
      symbol: "TTF_GAS",
      name: "Dutch TTF Natural Gas",
      chokes: ["choke-hormuz", "choke-suez"],
      beta: 1.05,
      country: "NLD",
      mech: "Qatari/Gulf LNG cargo rerouting around Cape of Good Hope",
    },
    {
      symbol: "XAU/USD",
      name: "Gold Spot Bullion",
      chokes: ["choke-hormuz", "choke-taiwan", "choke-suez", "choke-malacca", "choke-bosphorus"],
      beta: 0.65,
      country: "CHE",
      mech: "Global central bank & sovereign safe-haven bullion accumulation",
    },
    {
      symbol: "BTC/USD",
      name: "Bitcoin Sovereign Flight",
      chokes: ["choke-hormuz", "choke-taiwan", "choke-malacca"],
      beta: 0.85,
      country: "USA",
      mech: "Non-sovereign digital liquidity hedge against fiat debasement",
    },
    {
      symbol: "LITHIUM",
      name: "Battery-Grade Lithium Carbonate",
      chokes: ["choke-malacca", "choke-panama"],
      beta: 0.92,
      country: "AUS",
      mech: "Trans-Pacific EV battery supply-chain disruption",
    },
    {
      symbol: "COPPER",
      name: "COMEX Physical Copper",
      chokes: ["choke-taiwan", "choke-malacca"],
      beta: -0.45,
      country: "GLOBAL",
      mech: "Global manufacturing & electronic assembly deceleration",
    },
  ];

  for (const item of COMMODITY_SHOCKS_CATALOG) {
    if (!item.chokes.includes(chokepointId)) continue;
    const delta = +(item.beta * (intensity / 100) * 4.2).toFixed(2);
    const causalWeight = Math.round(clamp(Math.abs(item.beta) * 85, 30, 99));
    const entry: ShockImpactEntity = {
      entityType: "COMMODITY",
      id: `COMMODITY:${item.symbol}`,
      label: item.name,
      ticker: item.symbol,
      countryIso3: item.country,
      causalWeight,
      projectedDeltaPct: delta,
      hopDepth: 1,
      mechanism: item.mech,
    };
    if (delta >= 0) tailwinds.push(entry);
    else headwinds.push(entry);
  }

  tailwinds.sort((a, b) => b.causalWeight - a.causalWeight);
  headwinds.sort((a, b) => b.causalWeight - a.causalWeight);
  snapshot.capturedAtUnix = nowUnix;

  return {
    eventId,
    chokepointId,
    shockIntensity: intensity,
    propagatedAtUnix: nowUnix,
    tailwinds,
    headwinds,
    affectedEdgeIds,
    mutatedSnapshot: snapshot,
  };
}

/**
 * Records a lightweight WorldStateTick for historical replay and Neuro-Graph archiving.
 */
export function recordWorldStateTick(
  snapshot: WorldModelSnapshot,
  reason: WorldStateTick["reason"] = "PERIODIC_5M",
  eventId?: string,
): WorldStateTick {
  const countryRisks: Record<string, number> = {};
  for (const [iso3, c] of Object.entries(snapshot.countries)) {
    countryRisks[iso3] = c.geopoliticalState.compositeRiskScore;
  }
  const fxRates: Record<string, number> = {};
  for (const fx of Object.values(snapshot.currencyZones)) {
    fxRates[fx.currencyCode] = fx.spotRateVsUsd;
  }
  const activeEdgeShocks = snapshot.supplyEdges
    .filter((e) => e.disruptionStatus !== "FLOWING")
    .map((e) => ({
      edgeId: e.id,
      status: e.disruptionStatus,
      latencyDaysDelta: e.latencyDaysDelta,
    }));

  const tick: WorldStateTick = {
    tsBucketIso: new Date(snapshot.capturedAtUnix * 1000).toISOString(),
    reason,
    eventId,
    countryRisks,
    fxRates,
    activeEdgeShocks,
  };

  WORLD_STATE_ARCHIVE.push(tick);
  if (WORLD_STATE_ARCHIVE.length > MAX_IN_MEMORY_TICKS) {
    WORLD_STATE_ARCHIVE.shift();
  }
  return tick;
}

export function getArchivedWorldStateTicks(): WorldStateTick[] {
  return [...WORLD_STATE_ARCHIVE];
}

let cachedPhase1Snapshot: WorldModelSnapshot | null = null;
export function getPhase1WorldSnapshot(): WorldModelSnapshot {
  if (!cachedPhase1Snapshot) {
    cachedPhase1Snapshot = createPhase1WorldSnapshot();
  }
  return cachedPhase1Snapshot;
}

let cachedG29Snapshot: WorldModelSnapshot | null = null;
export function getG29WorldSnapshot(): WorldModelSnapshot {
  if (!cachedG29Snapshot) {
    cachedG29Snapshot = createG29WorldSnapshot();
  }
  return cachedG29Snapshot;
}

