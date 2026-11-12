import { describe, it, expect } from "vitest";
import { createG29WorldSnapshot, createPhase1WorldSnapshot } from "./worldModelSeed";
import {
  getArchivedWorldStateTicks,
  getG29WorldSnapshot,
  getPhase1WorldSnapshot,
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

  it("hydrates complete G29 ontology with 29 sovereign nations, systemic central banks, and trade agreements", () => {
    const g29Snap = createG29WorldSnapshot();
    expect(g29Snap.version).toBe("v8.3-g29");
    const countryKeys = Object.keys(g29Snap.countries);
    expect(countryKeys.length).toBe(29);
    expect(countryKeys).toEqual(
      expect.arrayContaining([
        "USA", "CHN", "DEU", "FRA", "ITA", "GBR", "JPN", "CAN", "TUR",
        "KOR", "IND", "BRA", "AUS", "SAU", "MEX", "SGP", "ZAF", "CHE",
        "TWN", "ARE", "IDN", "NLD", "NOR", "SWE", "ESP", "ARG", "POL",
        "MYS", "ISR",
      ]),
    );

    // G29 Central Banks
    expect(g29Snap.centralBanks["CB:BOK"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:RBI"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:BCB"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:RBA"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:SAMA"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:MAS"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:SNB"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:CBC"]).toBeDefined();
    expect(g29Snap.centralBanks["CB:CBUAE"]).toBeDefined();

    // G29 Currency Zones
    expect(g29Snap.currencyZones["FX:KRW"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:INR"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:BRL"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:SAR"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:SGD"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:CHF"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:TWD"]).toBeDefined();
    expect(g29Snap.currencyZones["FX:AED"]).toBeDefined();

    // Critical Sector Objects
    expect(g29Snap.sectors["TWN:ADVANCED_FOUNDRY"]).toBeDefined();
    expect(g29Snap.sectors["KOR:SEMICONDUCTORS"]).toBeDefined();
    expect(g29Snap.sectors["SAU:CRUDE_OIL"]).toBeDefined();
    expect(g29Snap.sectors["AUS:MINING_METALS"]).toBeDefined();
    expect(g29Snap.sectors["NLD:LITHOGRAPHY_EQUIP"]).toBeDefined();
    expect(g29Snap.sectors["CHE:PRIVATE_BANKING"]).toBeDefined();

    // Multilateral Trade Agreements
    expect(g29Snap.tradeAgreements.some((t) => t.id === "USMCA" && t.memberIso3s.includes("MEX"))).toBe(true);
    expect(g29Snap.tradeAgreements.some((t) => t.id === "CPTPP" && t.memberIso3s.includes("AUS"))).toBe(true);
    expect(g29Snap.tradeAgreements.some((t) => t.id === "GCC" && t.memberIso3s.includes("SAU"))).toBe(true);
    expect(g29Snap.tradeAgreements.some((t) => t.id === "MERCOSUR" && t.memberIso3s.includes("BRA"))).toBe(true);
  });

  it("resolves canonical chokepoint IDs cleanly", () => {
    expect(resolveCanonicalChokepointId("strait_of_hormuz")).toBe("choke-hormuz");
    expect(resolveCanonicalChokepointId("suez_canal_disruption")).toBe("choke-suez");
    expect(resolveCanonicalChokepointId("bab_el_mandeb")).toBe("choke-bab-el-mandeb");
    expect(resolveCanonicalChokepointId("taiwan_strait")).toBe("choke-taiwan");
    expect(resolveCanonicalChokepointId("malacca_strait")).toBe("choke-malacca");
    expect(resolveCanonicalChokepointId("panama_canal")).toBe("choke-panama");
  });

  it("propagates a Hormuz shock into split Tailwinds (Energy/Tankers) and Headwinds (Airlines/Importers)", () => {
    const snap = createPhase1WorldSnapshot();
    const res = propagateShockBFS(snap, "strait_of_hormuz", 85, 1762900500);

    expect(res.chokepointId).toBe("choke-hormuz");
    expect(res.affectedEdgeIds.length).toBeGreaterThanOrEqual(4);
    expect(res.tailwinds.some((t) => t.ticker === "XOM" || t.ticker === "FRO" || t.ticker === "CNQ" || t.ticker === "2222.SR")).toBe(true);
    expect(res.headwinds.some((h) => h.ticker === "DAL" || h.ticker === "THYAO.IS" || h.ticker === "BAS.DE")).toBe(true);
    expect(res.mutatedSnapshot.supplyEdges.some((e) => e.disruptionStatus === "SEVERED")).toBe(true);

    // Multi-asset validation: Commodities & FX included
    expect(res.tailwinds.some((t) => t.entityType === "COMMODITY" && t.ticker === "BRENT")).toBe(true);
    expect(res.tailwinds.some((t) => t.entityType === "COMMODITY" && t.ticker === "XAU/USD")).toBe(true);
    expect(res.tailwinds.some((t) => t.entityType === "FX" && t.id === "FX:USD")).toBe(true);
  });

  it("propagates a Taiwan Strait shock: disrupts TSMC/NVDA, spikes Gold & safe-haven CHF/USD", () => {
    const snap = getG29WorldSnapshot();
    const res = propagateShockBFS(snap, "taiwan_strait", 90, 1762900600);

    expect(res.chokepointId).toBe("choke-taiwan");
    expect(res.affectedEdgeIds.length).toBeGreaterThanOrEqual(3);

    // Semiconductor supply chain shock: TSMC, NVDA, Korea Memory suffer severe headwinds
    expect(res.headwinds.some((h) => h.ticker === "TSM" || h.id === "2330.TW")).toBe(true);
    expect(res.headwinds.some((h) => h.ticker === "NVDA")).toBe(true);
    expect(res.headwinds.some((h) => h.id === "TWN:ADVANCED_FOUNDRY" || h.id === "USA:SEMICONDUCTORS")).toBe(true);
    expect(res.headwinds.some((h) => h.entityType === "FX" && h.id === "FX:TWD")).toBe(true);

    // Safe haven & digital reserve tailwinds
    expect(res.tailwinds.some((t) => t.ticker === "XAU/USD")).toBe(true);
    expect(res.tailwinds.some((t) => t.ticker === "BTC/USD")).toBe(true);
    expect(res.tailwinds.some((t) => t.entityType === "FX" && t.id === "FX:CHF")).toBe(true);
  });

  it("propagates a Suez / Bab el-Mandeb shock: reroutes EU container trade and surges LNG/Crude", () => {
    const snap = getPhase1WorldSnapshot();
    const res = propagateShockBFS(snap, "suez_canal", 80, 1762900700);

    expect(res.chokepointId).toBe("choke-suez");
    expect(res.affectedEdgeIds.length).toBeGreaterThanOrEqual(3);
    expect(res.tailwinds.some((t) => t.ticker === "TTF_GAS" || t.ticker === "BRENT")).toBe(true);
    expect(res.headwinds.some((h) => h.ticker === "BAS.DE" || h.id === "DEU:CHEMICALS")).toBe(true);
  });

  it("propagates a Malacca Strait choke: stresses East Asian energy & EV nickel supply", () => {
    const snap = getG29WorldSnapshot();
    const res = propagateShockBFS(snap, "malacca_strait", 78, 1762900800);

    expect(res.chokepointId).toBe("choke-malacca");
    expect(res.affectedEdgeIds.length).toBeGreaterThanOrEqual(4);
    expect(res.headwinds.some((h) => h.id === "SGP:MARITIME_HUB" || h.id === "MYS:SEMICONDUCTOR_ATP")).toBe(true);
    expect(res.tailwinds.some((t) => t.ticker === "LITHIUM" || t.ticker === "XAU/USD")).toBe(true);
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

