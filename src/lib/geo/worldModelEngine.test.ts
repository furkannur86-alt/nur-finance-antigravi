import { describe, it, expect } from "vitest";
import { createPhase1WorldSnapshot } from "./worldModelSeed";
import {
  getArchivedWorldStateTicks,
  propagateShockBFS,
  recordWorldStateTick,
  resolveCanonicalChokepointId,
} from "./worldModelEngine";

describe("v8.3 Digital Twin World Model & BFS Shock Propagation", () => {
  it("hydrates Phase 1 G7 + CN + EU + TR countries, central banks, and FX zones", () => {
    const snap = createPhase1WorldSnapshot();
    expect(Object.keys(snap.countries)).toEqual(
      expect.arrayContaining(["USA", "CHN", "DEU", "FRA", "ITA", "GBR", "JPN", "CAN", "TUR"]),
    );
    expect(snap.centralBanks["CB:FED"]).toBeDefined();
    expect(snap.centralBanks["CB:ECB"]).toBeDefined();
    expect(snap.centralBanks["CB:TCMB"]).toBeDefined();
    expect(snap.currencyZones["FX:USD"]).toBeDefined();
    expect(snap.supplyEdges.length).toBeGreaterThanOrEqual(5);
  });

  it("resolves canonical chokepoint IDs cleanly", () => {
    expect(resolveCanonicalChokepointId("strait_of_hormuz")).toBe("choke-hormuz");
    expect(resolveCanonicalChokepointId("suez_canal_disruption")).toBe("choke-suez");
    expect(resolveCanonicalChokepointId("bab_el_mandeb")).toBe("choke-bab-el-mandeb");
  });

  it("propagates a Hormuz shock into split Tailwinds (Energy/Tankers) and Headwinds (Airlines/Importers)", () => {
    const snap = createPhase1WorldSnapshot();
    const res = propagateShockBFS(snap, "strait_of_hormuz", 85, 1762900500);

    expect(res.chokepointId).toBe("choke-hormuz");
    expect(res.affectedEdgeIds.length).toBeGreaterThanOrEqual(4);
    expect(res.tailwinds.some((t) => t.ticker === "XOM" || t.ticker === "FRO" || t.ticker === "CNQ")).toBe(true);
    expect(res.headwinds.some((h) => h.ticker === "DAL" || h.ticker === "THYAO.IS" || h.ticker === "BAS.DE")).toBe(true);
    expect(res.mutatedSnapshot.supplyEdges.some((e) => e.disruptionStatus === "SEVERED")).toBe(true);
  });

  it("archives WorldStateTick snapshots for historical replay and Neuro-Graph memory", () => {
    const snap = createPhase1WorldSnapshot(1762901000);
    const res = propagateShockBFS(snap, "strait_of_hormuz", 70, 1762901000);
    const tick = recordWorldStateTick(res.mutatedSnapshot, "EVENT_SHOCK", "strait_of_hormuz");

    expect(tick.reason).toBe("EVENT_SHOCK");
    expect(tick.eventId).toBe("strait_of_hormuz");
    expect(tick.activeEdgeShocks.length).toBeGreaterThan(0);
    expect(getArchivedWorldStateTicks().length).toBeGreaterThanOrEqual(1);
  });
});

