"use client";

import React, { useMemo, useState } from "react";
import PanelShell from "@/components/ui/PanelShell";
import StatCard from "@/components/ui/StatCard";
import TabBar, { TabItem } from "@/components/ui/TabBar";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  SPRINT4_ESG_UNIVERSE,
  computeCompositeEsgScore,
  REGTECH_OBLIGATION_RADAR,
  GLOBAL_REAL_ESTATE_HEATMAP,
  buildRealEstateMetro,
  FALLBACK_MA_8K_SCANNER,
  classifySecEightKItem,
  MINERAL_COLOR_MAP,
  COMMODITY_RESERVE_DEPOSITS,
  buildSubsurfaceGeoJson,
  SQUAWK_EMERGENCY_CODES,
  SOVEREIGN_MARITIME_CHOKEPOINTS,
  computeSevenPillarSovereignRisk,
  type SevenPillarSovereignInput,
  type SubsurfaceMineralType,
} from "@/lib/verticals/sprint4Verticals";
import {
  PHASE2_SATELLITE_SITES,
  PHASE2_SUPPLY_CHAIN_RISKS,
  scoreSupplyChainBottleneck,
  PHASE2_CARBON_NDVI_PROJECTS,
  evaluateCarbonProjectIntegrity,
  PHASE2_INSURANCE_POLICIES,
  priceParametricRateOnLine,
} from "@/lib/verticals/phase2Verticals";

export type SovereignVerticalTabKey =
  | "esg-regtech"
  | "re-ma"
  | "subsurface-osint"
  | "phase2-intel";

export const SOVEREIGN_VERTICAL_TABS: TabItem[] = [
  { key: "esg-regtech", label: "ESG & RegTech", icon: "🌿", badge: "S4" },
  { key: "re-ma", label: "Real Estate & 8-K", icon: "🏢", badge: "M&A" },
  { key: "subsurface-osint", label: "Subsurface & OSINT", icon: "🛰️", badge: "6+6" },
  { key: "phase2-intel", label: "Satellite · Supply · Carbon · Ins", icon: "🌍", badge: "P2" },
];

const SOVEREIGN_PRESETS: Record<string, { label: string; pillars: SevenPillarSovereignInput }> = {
  de: {
    label: "Germany (Core EU)",
    pillars: {
      politicalStability: 82,
      debtToGdpHealth: 76,
      fxReserveAdequacy: 88,
      energyIndependence: 61,
      foodWaterResilience: 84,
      cyberResilience: 80,
      borderConflictSafety: 85,
    },
  },
  tr: {
    label: "Türkiye (EM Corridor)",
    pillars: {
      politicalStability: 60,
      debtToGdpHealth: 78,
      fxReserveAdequacy: 58,
      energyIndependence: 48,
      foodWaterResilience: 67,
      cyberResilience: 70,
      borderConflictSafety: 56,
    },
  },
  stress: {
    label: "Fragile Frontier Stress",
    pillars: {
      politicalStability: 34,
      debtToGdpHealth: 29,
      fxReserveAdequacy: 31,
      energyIndependence: 38,
      foodWaterResilience: 42,
      cyberResilience: 35,
      borderConflictSafety: 28,
    },
  },
};

export default function SovereignVerticalsPanel() {
  const { setActiveSymbol } = useIDEStore();
  const [activeTab, setActiveTab] = useState<SovereignVerticalTabKey>("esg-regtech");

  // Tab 1: ESG composite interactive simulator
  const [esgE, setEsgE] = useState(74);
  const [esgS, setEsgS] = useState(78);
  const [esgG, setEsgG] = useState(82);
  const customEsgScore = useMemo(() => computeCompositeEsgScore(esgE, esgS, esgG), [esgE, esgS, esgG]);

  // Tab 2: Real Estate custom metro cap-rate & SEC 8-K classifier
  const [reMetro, setReMetro] = useState("Munich (Prime Logistics)");
  const [reCapRate, setReCapRate] = useState(4.85);
  const [reYield10y, setReYield10y] = useState(2.38);
  const [reOccupancy, setReOccupancy] = useState(95.4);
  const customMetro = useMemo(
    () => buildRealEstateMetro(reMetro || "Custom Metro", "EU", "VNA.DE", reCapRate, reYield10y, reOccupancy),
    [reMetro, reCapRate, reYield10y, reOccupancy]
  );

  const [secInput, setSecInput] = useState(
    "Item 2.01 Completion of Acquisition or Disposition of Assets — Strategic Semiconductor Fab Merger"
  );
  const secClassification = useMemo(() => classifySecEightKItem(secInput), [secInput]);

  // Tab 3: Subsurface filter, GeoJSON copy & 7-pillar Sovereign Risk
  const [mineralFilter, setMineralFilter] = useState<SubsurfaceMineralType | "ALL">("ALL");
  const [geoJsonCopied, setGeoJsonCopied] = useState(false);
  const [pillars, setPillars] = useState<SevenPillarSovereignInput>(SOVEREIGN_PRESETS.tr.pillars);
  const sovereignRisk = useMemo(() => computeSevenPillarSovereignRisk(pillars), [pillars]);

  const filteredDeposits = useMemo(
    () =>
      mineralFilter === "ALL"
        ? COMMODITY_RESERVE_DEPOSITS
        : COMMODITY_RESERVE_DEPOSITS.filter((d) => d.mineral === mineralFilter),
    [mineralFilter]
  );

  const subsurfaceGeoJson = useMemo(() => buildSubsurfaceGeoJson(), []);

  // Tab 4: Phase 2 interactive calculators
  const [delayDays, setDelayDays] = useState(9.5);
  const [freightMult, setFreightMult] = useState(1.65);
  const customSupplyRisk = useMemo(
    () => scoreSupplyChainBottleneck(delayDays, freightMult),
    [delayDays, freightMult]
  );

  const [ndviMean, setNdviMean] = useState(0.56);
  const [ndviDelta, setNdviDelta] = useState(-0.01);
  const customCarbonBand = useMemo(
    () => evaluateCarbonProjectIntegrity(ndviMean, ndviDelta),
    [ndviMean, ndviDelta]
  );

  const [elPct, setElPct] = useState(2.4);
  const [riskMult, setRiskMult] = useState(1.45);
  const [expensePct, setExpensePct] = useState(0.75);
  const customRolPct = useMemo(
    () => priceParametricRateOnLine(elPct, riskMult, expensePct),
    [elPct, riskMult, expensePct]
  );

  const avgRegTechReadiness = useMemo(() => {
    const sum = REGTECH_OBLIGATION_RADAR.reduce((acc, r) => acc + r.readinessPct, 0);
    return (sum / REGTECH_OBLIGATION_RADAR.length).toFixed(1);
  }, []);

  const maxWarRiskBps = useMemo(
    () => Math.max(...SOVEREIGN_MARITIME_CHOKEPOINTS.map((c) => c.warRiskPremiumBps)),
    []
  );

  const handleCopyGeoJson = () => {
    const payload = JSON.stringify(subsurfaceGeoJson, null, 2);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(payload).catch(() => {});
    }
    setGeoJsonCopied(true);
    setTimeout(() => setGeoJsonCopied(false), 1800);
  };

  const selectTicker = (sym: string) => {
    setActiveSymbol(sym.replace(/\.[A-Z]+$/i, ""));
  };

  return (
    <PanelShell
      title="Sovereign Institutional Verticals (Sprint 4 + Phase 2)"
      icon="🌐"
      badge="10 VERTICALS · LIVE"
      badgeColor="bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
      subtitle="ESG/CSRD · RegTech · Global Real Estate · SEC 8-K · Subsurface Lite · 6 Straits OSINT · Sentinel-2 10m Satellite · Supply Chain · Carbon NDVI · Parametric Insurance"
      actions={
        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
          INFORMATIONAL · NON-ADVISORY
        </span>
      }
      contentClassName="space-y-4"
    >
      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <StatCard
          title="RegTech Avg Readiness"
          value={`${avgRegTechReadiness}%`}
          change="DORA · KWG · AI Act"
          changeType="positive"
          changePeriod="EU/DE"
          icon="⚖️"
          subtext="4 enforced & active controls"
        />
        <StatCard
          title="Subsurface Lite Deposits"
          value={COMMODITY_RESERVE_DEPOSITS.length}
          change={`${subsurfaceGeoJson.features.length} GeoJSON`}
          changeType="neutral"
          changePeriod="USGS/ESA"
          icon="⛏️"
          subtext="Li · Co · REE · Cu · Au · LNG"
        />
        <StatCard
          title="Peak Strait War Risk"
          value={`${maxWarRiskBps} bps`}
          change="Bab-el-Mendeb"
          changeType="negative"
          changePeriod="AIS"
          icon="🚢"
          subtext="6 global maritime chokepoints"
        />
        <StatCard
          title="7-Pillar Sovereign Risk"
          value={`${sovereignRisk.sovereignRiskScore}/100`}
          change={sovereignRisk.band}
          changeType={
            sovereignRisk.band === "LOW"
              ? "positive"
              : sovereignRisk.band === "HIGH"
                ? "negative"
                : "neutral"
          }
          changePeriod="MODEL"
          icon="🛡️"
          subtext={`Resilience ${sovereignRisk.resilienceScore}/100`}
        />
      </div>

      {/* Sub-navigation Tabs */}
      <TabBar
        tabs={SOVEREIGN_VERTICAL_TABS}
        activeTab={activeTab}
        onTabChange={(k) => setActiveTab(k as SovereignVerticalTabKey)}
      />

      {/* TAB 1: ESG & RegTech */}
      {activeTab === "esg-regtech" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-mono font-bold uppercase text-emerald-300">
                  #1 ESG & EU Taxonomy / CSRD Transition Radar
                </h3>
                <span className="text-[10px] font-mono text-slate-400">
                  Formula: 0.4E + 0.3S + 0.3G
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] font-mono">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800 text-left">
                      <th className="py-1.5 pr-2">Ticker</th>
                      <th className="py-1.5 pr-2">Company</th>
                      <th className="py-1.5 pr-2 text-right">E / S / G</th>
                      <th className="py-1.5 pr-2 text-right">Composite</th>
                      <th className="py-1.5 pr-2 text-right">EU Tax %</th>
                      <th className="py-1.5 pr-2 text-right">tCO2/$M</th>
                      <th className="py-1.5 text-right">CSRD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {SPRINT4_ESG_UNIVERSE.map((row) => (
                      <tr key={row.symbol} className="hover:bg-slate-900/60">
                        <td className="py-2 pr-2">
                          <button
                            type="button"
                            onClick={() => selectTicker(row.symbol)}
                            className="text-cyan-300 hover:text-cyan-200 font-bold underline decoration-dotted cursor-pointer"
                          >
                            {row.symbol}
                          </button>
                        </td>
                        <td className="py-2 pr-2 text-slate-200">
                          <div>{row.companyName}</div>
                          <div className="text-[9px] text-slate-500">{row.sector}</div>
                        </td>
                        <td className="py-2 pr-2 text-right text-slate-300 tabular-nums">
                          {row.environmentScore}/{row.socialScore}/{row.governanceScore}
                        </td>
                        <td className="py-2 pr-2 text-right font-bold text-white tabular-nums">
                          {row.compositeEsgScore}
                        </td>
                        <td className="py-2 pr-2 text-right text-emerald-300 tabular-nums">
                          {row.euTaxonomyAlignedPct}%
                        </td>
                        <td className="py-2 pr-2 text-right text-slate-300 tabular-nums">
                          {row.scope1Plus2IntensityTco2PerMUsd}
                        </td>
                        <td className="py-2 text-right">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                              row.csrdReadiness === "READY"
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : row.csrdReadiness === "PARTIAL"
                                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                  : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                            }`}
                          >
                            {row.csrdReadiness}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Interactive ESG Composite Calculator */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-cyan-300">
                  Live Composite ESG Score Simulator
                </span>
                <span className="text-sm font-mono font-extrabold text-emerald-300 tabular-nums">
                  {customEsgScore} / 100
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] font-mono">
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Environment (40%)</span>
                    <span className="text-emerald-300">{esgE}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={esgE}
                    onChange={(e) => setEsgE(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Social (30%)</span>
                    <span className="text-cyan-300">{esgS}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={esgS}
                    onChange={(e) => setEsgS(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Governance (30%)</span>
                    <span className="text-violet-300">{esgG}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={esgG}
                    onChange={(e) => setEsgG(Number(e.target.value))}
                    className="w-full accent-violet-400"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* #4 RegTech Radar */}
          <div className="xl:col-span-5 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
            <h3 className="text-xs font-mono font-bold uppercase text-amber-300">
              #4 RegTech Compliance Radar (EU / BaFin / MiCA / AI Act)
            </h3>
            <div className="space-y-2">
              {REGTECH_OBLIGATION_RADAR.map((ob) => (
                <div
                  key={ob.id}
                  className="p-2.5 rounded border border-slate-800/90 bg-slate-900/50 space-y-1.5 font-mono"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 text-[9px] rounded bg-slate-800 text-cyan-300 font-bold">
                        {ob.jurisdiction}
                      </span>
                      <span className="text-[10px] font-bold text-white">{ob.framework}</span>
                    </div>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                        ob.enforcementStatus === "ENFORCED"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      {ob.enforcementStatus}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-200 leading-snug">{ob.title}</div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 truncate">Control: {ob.nurArchitectureControl}</span>
                    <span className="text-emerald-300 font-bold shrink-0">{ob.readinessPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                      style={{ width: `${ob.readinessPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Global Real Estate & SEC 8-K Scanner */}
      {activeTab === "re-ma" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
              <h3 className="text-xs font-mono font-bold uppercase text-cyan-300 mb-2">
                #6 Global Real Estate Cap-Rate vs Sovereign 10Y Heatmap
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] font-mono">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800 text-left">
                      <th className="py-1.5 pr-2">Metro</th>
                      <th className="py-1.5 pr-2">Proxy</th>
                      <th className="py-1.5 pr-2 text-right">Cap %</th>
                      <th className="py-1.5 pr-2 text-right">10Y %</th>
                      <th className="py-1.5 pr-2 text-right">Spread</th>
                      <th className="py-1.5 pr-2 text-right">Occ %</th>
                      <th className="py-1.5 text-right">Regime</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {GLOBAL_REAL_ESTATE_HEATMAP.map((m) => (
                      <tr key={m.metro} className="hover:bg-slate-900/60">
                        <td className="py-2 pr-2 text-slate-200">
                          <span className="text-[9px] px-1 py-0.5 rounded bg-slate-800 text-slate-300 mr-1.5">
                            {m.countryCode}
                          </span>
                          {m.metro}
                        </td>
                        <td className="py-2 pr-2">
                          <button
                            type="button"
                            onClick={() => selectTicker(m.benchmarkTicker)}
                            className="text-cyan-300 font-bold underline decoration-dotted cursor-pointer"
                          >
                            {m.benchmarkTicker}
                          </button>
                        </td>
                        <td className="py-2 pr-2 text-right text-white tabular-nums">{m.primeCapRatePct.toFixed(2)}%</td>
                        <td className="py-2 pr-2 text-right text-slate-300 tabular-nums">{m.sovereign10yYieldPct.toFixed(2)}%</td>
                        <td
                          className={`py-2 pr-2 text-right font-bold tabular-nums ${
                            m.spreadBps >= 200
                              ? "text-emerald-300"
                              : m.spreadBps >= 100
                                ? "text-amber-300"
                                : "text-rose-400"
                          }`}
                        >
                          {m.spreadBps > 0 ? `+${m.spreadBps}` : m.spreadBps} bps
                        </td>
                        <td className="py-2 pr-2 text-right text-slate-300 tabular-nums">{m.occupancyPct.toFixed(1)}%</td>
                        <td className="py-2 text-right">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                              m.stressRegime === "ATTRACTIVE_CARRY"
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : m.stressRegime === "COMPRESSED"
                                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                  : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                            }`}
                          >
                            {m.stressRegime}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Custom Cap-Rate Stress Builder */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-amber-300">
                  Custom Metro Cap-Rate Spread Simulator
                </span>
                <span className="text-xs font-bold text-white">
                  {customMetro.spreadBps > 0 ? `+${customMetro.spreadBps}` : customMetro.spreadBps} bps ·{" "}
                  <span
                    className={
                      customMetro.stressRegime === "ATTRACTIVE_CARRY"
                        ? "text-emerald-300"
                        : customMetro.stressRegime === "COMPRESSED"
                          ? "text-amber-300"
                          : "text-rose-400"
                    }
                  >
                    {customMetro.stressRegime}
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px]">
                <input
                  type="text"
                  value={reMetro}
                  onChange={(e) => setReMetro(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                  aria-label="Metro name"
                />
                <label className="flex flex-col gap-0.5 text-slate-400">
                  <span>Prime Cap %: {reCapRate.toFixed(2)}</span>
                  <input
                    type="range"
                    min={1}
                    max={14}
                    step={0.05}
                    value={reCapRate}
                    onChange={(e) => setReCapRate(Number(e.target.value))}
                    className="accent-cyan-400"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-slate-400">
                  <span>10Y Yield %: {reYield10y.toFixed(2)}</span>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={0.05}
                    value={reYield10y}
                    onChange={(e) => setReYield10y(Number(e.target.value))}
                    className="accent-amber-400"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-slate-400">
                  <span>Occupancy %: {reOccupancy.toFixed(1)}</span>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={0.5}
                    value={reOccupancy}
                    onChange={(e) => setReOccupancy(Number(e.target.value))}
                    className="accent-emerald-400"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* #7 M&A & SEC Form 8-K Scanner */}
          <div className="xl:col-span-5 space-y-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5 font-mono">
              <h3 className="text-xs font-bold uppercase text-violet-300">
                #7 M&A & SEC Form 8-K Special-Situations Scanner
              </h3>
              <div className="space-y-2">
                {FALLBACK_MA_8K_SCANNER.map((sig) => (
                  <div
                    key={sig.accessionNumber}
                    className="p-2.5 rounded border border-slate-800 bg-slate-900/50 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => selectTicker(sig.ticker)}
                          className="text-xs font-bold text-cyan-300 underline decoration-dotted cursor-pointer"
                        >
                          {sig.ticker}
                        </button>
                        <span className="text-[10px] text-slate-300">{sig.companyName}</span>
                      </div>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                          sig.eventSeverity === "HIGH"
                            ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        }`}
                      >
                        Item {sig.itemCode} · {sig.eventSeverity}
                      </span>
                    </div>
                    <div className="text-[11px] text-white">{sig.headline}</div>
                    <div className="flex justify-between text-[9px] text-slate-400">
                      <span>{sig.category}</span>
                      <span>
                        {sig.filingDate} · Acc {sig.accessionNumber}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-cyan-300">
                  Live SEC 8-K Item Classifier
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-200 border border-violet-500/30 font-bold">
                  Item {secClassification.itemCode} · {secClassification.category} ({secClassification.eventSeverity})
                </span>
              </div>
              <textarea
                rows={3}
                value={secInput}
                onChange={(e) => setSecInput(e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 p-2 text-[11px] text-slate-100 focus:outline-none focus:border-cyan-400"
                placeholder="Paste SEC Form 8-K filing summary..."
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Item 2.01 Acquisition & Merger Closing of Cloud Infrastructure Provider",
                  "Item 1.01 Material Definitive Agreement with Tier-1 Sovereign Energy Supplier",
                  "Item 5.02 Appointment of Chief Financial Officer and Board Director",
                  "Item 7.01 Regulation FD Q4 Guidance Update and Capital Plan",
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setSecInput(sample)}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                  >
                    {sample.slice(0, 26)}…
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Subsurface Commodities Lite & Sovereign OSINT */}
      {activeTab === "subsurface-osint" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Subsurface Lite */}
            <div className="xl:col-span-7 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5 font-mono">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase text-amber-300">
                  Subsurface Commodities &quot;Lite&quot; (§10.3 — 6 Canonical Mineral Layers)
                </h3>
                <button
                  type="button"
                  onClick={handleCopyGeoJson}
                  className="text-[10px] px-2 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 font-bold cursor-pointer"
                >
                  {geoJsonCopied
                    ? "✓ GeoJSON Copied"
                    : `Copy GeoJSON (${subsurfaceGeoJson.features.length} features)`}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setMineralFilter("ALL")}
                  className={`text-[10px] px-2 py-0.5 rounded border cursor-pointer ${
                    mineralFilter === "ALL"
                      ? "bg-white/10 text-white border-white/30 font-bold"
                      : "bg-slate-900 text-slate-400 border-slate-800"
                  }`}
                >
                  ALL ({COMMODITY_RESERVE_DEPOSITS.length})
                </button>
                {(Object.keys(MINERAL_COLOR_MAP) as SubsurfaceMineralType[]).map((mineral) => (
                  <button
                    key={mineral}
                    type="button"
                    onClick={() => setMineralFilter(mineral)}
                    className={`text-[10px] px-2 py-0.5 rounded border flex items-center gap-1.5 cursor-pointer ${
                      mineralFilter === mineral
                        ? "bg-slate-800 text-white border-cyan-400 font-bold"
                        : "bg-slate-900 text-slate-300 border-slate-800"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full inline-block"
                      style={{ backgroundColor: MINERAL_COLOR_MAP[mineral] }}
                    />
                    <span>{mineral}</span>
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800 text-left">
                      <th className="py-1.5 pr-2">Deposit Site</th>
                      <th className="py-1.5 pr-2">Mineral</th>
                      <th className="py-1.5 pr-2">Coords</th>
                      <th className="py-1.5 pr-2">Agency</th>
                      <th className="py-1.5 text-right">Proxy Tickers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {filteredDeposits.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-900/60">
                        <td className="py-2 pr-2 text-slate-100">
                          <span className="text-[9px] px-1 rounded bg-slate-800 text-slate-300 mr-1.5">
                            {d.country}
                          </span>
                          {d.siteName}
                        </td>
                        <td className="py-2 pr-2">
                          <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: d.colorHex }}>
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.colorHex }} />
                            {d.mineral}
                          </span>
                        </td>
                        <td className="py-2 pr-2 text-slate-400 tabular-nums">
                          {d.lat.toFixed(2)}, {d.lon.toFixed(2)}
                        </td>
                        <td className="py-2 pr-2 text-[10px] text-slate-300">{d.sourceAgency}</td>
                        <td className="py-2 text-right space-x-1">
                          {d.proxyTickers.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => selectTicker(t)}
                              className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400 text-[10px] cursor-pointer"
                            >
                              {t}
                            </button>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 7-Pillar Sovereign Risk Calculator */}
            <div className="xl:col-span-5 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5 font-mono">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase text-rose-300">
                  7-Pillar Sovereign Risk Index (§10.4)
                </h3>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                    sovereignRisk.band === "LOW"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : sovereignRisk.band === "ELEVATED"
                        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                  }`}
                >
                  RISK {sovereignRisk.sovereignRiskScore} · {sovereignRisk.band}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Object.entries(SOVEREIGN_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPillars(preset.pillars)}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 text-[11px]">
                {(
                  [
                    ["politicalStability", "Political Stability"],
                    ["debtToGdpHealth", "Debt-to-GDP Health"],
                    ["fxReserveAdequacy", "FX Reserve Adequacy"],
                    ["energyIndependence", "Energy Independence"],
                    ["foodWaterResilience", "Food & Water Resilience"],
                    ["cyberResilience", "Cyber Resilience"],
                    ["borderConflictSafety", "Border Conflict Safety"],
                  ] as Array<[keyof SevenPillarSovereignInput, string]>
                ).map(([field, label]) => (
                  <label key={field} className="flex items-center gap-2">
                    <span className="w-40 text-slate-300 truncate">{label}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={pillars[field]}
                      onChange={(e) =>
                        setPillars((prev) => ({ ...prev, [field]: Number(e.target.value) }))
                      }
                      className="flex-1 accent-cyan-400"
                    />
                    <span className="w-8 text-right text-cyan-300 tabular-nums">{pillars[field]}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* 6 Maritime Chokepoints + ADS-B Squawk Reference */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 font-mono">
            <div className="xl:col-span-8 rounded-lg border border-slate-800 bg-slate-950/80 p-3">
              <h3 className="text-xs font-bold uppercase text-cyan-300 mb-2">
                6 Global Maritime Chokepoints — War-Risk Premium & AIS Congestion
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {SOVEREIGN_MARITIME_CHOKEPOINTS.map((cp) => (
                  <div
                    key={cp.id}
                    className="p-2.5 rounded border border-slate-800 bg-slate-900/50 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-white truncate">{cp.name}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          cp.warRiskPremiumBps >= 70
                            ? "bg-rose-500/20 text-rose-300"
                            : cp.warRiskPremiumBps >= 40
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {cp.warRiskPremiumBps} bps
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Congestion: <strong className="text-slate-200">{cp.congestionIndex}/100</strong> ·{" "}
                      {cp.lat.toFixed(2)}, {cp.lon.toFixed(2)}
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {cp.proxyAssets.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => selectTicker(a)}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 cursor-pointer"
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-4 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2">
              <h3 className="text-xs font-bold uppercase text-rose-300">
                ADS-B Emergency Squawk Codes
              </h3>
              <div className="space-y-1.5">
                {Object.entries(SQUAWK_EMERGENCY_CODES).map(([code, desc]) => (
                  <div
                    key={code}
                    className="flex items-center justify-between p-2 rounded border border-rose-900/50 bg-rose-950/20 text-[11px]"
                  >
                    <span className="font-extrabold text-rose-300 tracking-wider">{code}</span>
                    <span className="text-slate-200 text-right">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Phase 2 — Satellite, Supply Chain, Carbon NDVI, Parametric Insurance */}
      {activeTab === "phase2-intel" && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 font-mono">
          {/* #3 Satellite Economic Activity */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-cyan-300">
                #3 Satellite Economic Activity (Sentinel-2 10m & VIIRS)
              </h3>
              <span className="text-[9px] text-slate-400">100 = 12m baseline</span>
            </div>
            <div className="space-y-2">
              {PHASE2_SATELLITE_SITES.map((site) => (
                <div
                  key={site.siteId}
                  className="p-2.5 rounded border border-slate-800 bg-slate-900/50 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-white truncate">
                      {site.facilityName}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {site.region} · {site.sensorSource}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {site.linkedEquities.map((eq) => (
                        <button
                          key={eq}
                          type="button"
                          onClick={() => selectTicker(eq)}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 cursor-pointer"
                        >
                          {eq}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-white tabular-nums">
                      {site.activityIndex.toFixed(1)}
                    </div>
                    <div
                      className={`text-[10px] font-bold ${
                        site.baselineDeltaPct >= 0 ? "text-emerald-300" : "text-rose-400"
                      }`}
                    >
                      {site.baselineDeltaPct >= 0 ? "+" : ""}
                      {site.baselineDeltaPct.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* #8 Supply Chain Bottleneck Scorer */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase text-amber-300">
              #8 Supply Chain Bottleneck & Freight Delay Engine
            </h3>
            <div className="space-y-2">
              {PHASE2_SUPPLY_CHAIN_RISKS.map((cor) => (
                <div
                  key={cor.corridorId}
                  className="p-2.5 rounded border border-slate-800 bg-slate-900/50 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-white">{cor.corridorName}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                        cor.status === "CRITICAL_REROUTE"
                          ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          : cor.status === "ELEVATED_DELAY"
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      }`}
                    >
                      {cor.bottleneckScore}/100 · {cor.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Delay: +{cor.avgTransitDelayDays}d · Freight Spot: {cor.freightSpotMultiplier}x 5y median
                  </div>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded border border-slate-800 bg-slate-900/40 space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-cyan-300 font-bold">Bottleneck Simulator</span>
                <span className="text-white font-bold">
                  {customSupplyRisk.bottleneckScore}/100 · {customSupplyRisk.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>Delay Days: {delayDays}d</span>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={0.5}
                    value={delayDays}
                    onChange={(e) => setDelayDays(Number(e.target.value))}
                    className="accent-amber-400"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>Freight Spot: {freightMult.toFixed(2)}x</span>
                  <input
                    type="range"
                    min={0.8}
                    max={3.5}
                    step={0.05}
                    value={freightMult}
                    onChange={(e) => setFreightMult(Number(e.target.value))}
                    className="accent-rose-400"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* #9 Carbon Credits & Copernicus Sentinel-2 NDVI */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase text-emerald-300">
              #9 Carbon Credits & Copernicus Sentinel-2 NDVI Integrity
            </h3>
            <div className="space-y-1.5">
              {PHASE2_CARBON_NDVI_PROJECTS.map((proj) => (
                <div
                  key={proj.projectId}
                  className="p-2 rounded border border-slate-800 bg-slate-900/50 flex items-center justify-between text-[11px]"
                >
                  <div>
                    <div className="font-bold text-white">
                      {proj.projectId}{" "}
                      <span className="text-[9px] text-slate-400">
                        ({proj.country} · {proj.registry})
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Mean NDVI: {proj.meanNdvi.toFixed(2)} · YoY:{" "}
                      {proj.ndviYoYDelta >= 0 ? "+" : ""}
                      {proj.ndviYoYDelta.toFixed(2)} · {proj.verifiedTco2e.toLocaleString()} tCO2e
                    </div>
                  </div>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                      proj.integrityBand === "HIGH_INTEGRITY"
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : proj.integrityBand === "MONITOR"
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                    }`}
                  >
                    {proj.integrityBand}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded border border-slate-800 bg-slate-900/40 space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-emerald-300 font-bold">NDVI Integrity Tester</span>
                <span className="text-white font-bold">{customCarbonBand}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>Mean NDVI: {ndviMean.toFixed(2)}</span>
                  <input
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.01}
                    value={ndviMean}
                    onChange={(e) => setNdviMean(Number(e.target.value))}
                    className="accent-emerald-400"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>YoY Delta: {ndviDelta >= 0 ? "+" : ""}{ndviDelta.toFixed(2)}</span>
                  <input
                    type="range"
                    min={-0.2}
                    max={0.15}
                    step={0.01}
                    value={ndviDelta}
                    onChange={(e) => setNdviDelta(Number(e.target.value))}
                    className="accent-cyan-400"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* #10 Parametric Catastrophe Insurance Pricer */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase text-violet-300">
              #10 Parametric Catastrophe Insurance Rate-on-Line (RoL)
            </h3>
            <div className="space-y-1.5">
              {PHASE2_INSURANCE_POLICIES.map((pol) => (
                <div
                  key={pol.policyId}
                  className="p-2.5 rounded border border-slate-800 bg-slate-900/50 space-y-1 text-[11px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{pol.region}</span>
                    <span className="text-cyan-300 font-extrabold">
                      RoL {pol.fairTechnicalRateOnLinePct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300">
                    Trigger: {pol.triggerThreshold} · Current: {pol.currentObserved}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Limit ${(pol.notionalLimitUsd / 1_000_000).toFixed(0)}M · Modeled EL{" "}
                    {pol.modeledAnnualExpectedLossPct}% · {pol.peril}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded border border-slate-800 bg-slate-900/40 space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-violet-300 font-bold">Technical RoL Pricer</span>
                <span className="text-emerald-300 font-extrabold text-sm tabular-nums">
                  {customRolPct.toFixed(2)}% RoL
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>EL: {elPct.toFixed(1)}%</span>
                  <input
                    type="range"
                    min={0.2}
                    max={12}
                    step={0.1}
                    value={elPct}
                    onChange={(e) => setElPct(Number(e.target.value))}
                    className="accent-violet-400"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>Load: {riskMult.toFixed(2)}x</span>
                  <input
                    type="range"
                    min={1.0}
                    max={2.5}
                    step={0.05}
                    value={riskMult}
                    onChange={(e) => setRiskMult(Number(e.target.value))}
                    className="accent-cyan-400"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-slate-300">
                  <span>Exp: {expensePct.toFixed(2)}%</span>
                  <input
                    type="range"
                    min={0.25}
                    max={2.5}
                    step={0.05}
                    value={expensePct}
                    onChange={(e) => setExpensePct(Number(e.target.value))}
                    className="accent-amber-400"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </PanelShell>
  );
}

