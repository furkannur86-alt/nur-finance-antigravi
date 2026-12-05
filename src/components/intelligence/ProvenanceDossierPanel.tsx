"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PanelShell } from "@/components/terminal/PanelShell";
import { fetchResilientJson, clearResilientCache } from "@/lib/api/resilientClient";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  INSTITUTIONAL_STRESS_PRESETS,
  computeStressScenario,
  exportDossierMarkdown,
  type InstitutionalDossierPayload,
  type ProvenanceCitation,
} from "@/lib/research/provenanceDossier";

function statusColor(status: ProvenanceCitation["status"]): string {
  if (status === "POSITIVE") return "var(--ag-success)";
  if (status === "NEGATIVE") return "var(--ag-danger)";
  if (status === "WARNING") return "var(--ag-warning)";
  return "var(--ag-text)";
}

export default function ProvenanceDossierPanel() {
  const { activeSymbol, setActiveSymbol, addNotification } = useIDEStore();
  const [symbolInput, setSymbolInput] = useState(activeSymbol || "NVDA");
  const [dossier, setDossier] = useState<InstitutionalDossierPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCitationId, setSelectedCitationId] = useState<string>("sharpe-1y");

  // Interactive Stress-Test Lab State
  const [marketShockPct, setMarketShockPct] = useState(-12);
  const [rateShockBps, setRateShockBps] = useState(75);
  const [vixLevel, setVixLevel] = useState(34);
  const [notionalUsd, setNotionalUsd] = useState(100_000);
  const [activePresetId, setActivePresetId] = useState<string>("hormuz-oil");

  const loadDossier = useCallback(async (sym: string, force = false) => {
    const clean = (sym || "NVDA").trim().toUpperCase();
    setLoading(true);
    try {
      const url = `/api/research/dossier?symbol=${encodeURIComponent(clean)}`;
      if (force) clearResilientCache(`GET:${url}`);
      const data = await fetchResilientJson<InstitutionalDossierPayload>(url, {
        ttlMs: 60_000,
        bypassCache: force,
      });
      setDossier(data);
    } catch {
      // preserve prior snapshot
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const sym = (activeSymbol || "NVDA").toUpperCase();
    setSymbolInput(sym);
    loadDossier(sym);
  }, [activeSymbol, loadDossier]);

  const selectedCitation = useMemo(() => {
    if (!dossier) return null;
    return dossier.citations.find((c) => c.id === selectedCitationId) ?? dossier.citations[0] ?? null;
  }, [dossier, selectedCitationId]);

  const stressResult = useMemo(() => {
    return computeStressScenario({
      marketShockPct,
      rateShockBps,
      vixLevel,
      notionalUsd,
      beta: dossier?.estimatedBeta ?? 1.15,
      annualVolPct: dossier?.annualVolatilityPct ?? 30,
      expectedReturnPct: dossier?.expectedAnnualReturnPct ?? 12,
    });
  }, [marketShockPct, rateShockBps, vixLevel, notionalUsd, dossier]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = symbolInput.trim().toUpperCase();
    if (!clean) return;
    setActiveSymbol(clean.split(/\s+/)[0].replace(/\.(O|OQ|N|IS|DE)$/i, ""));
    loadDossier(clean, true);
  };

  const handleExportMarkdown = () => {
    if (!dossier) return;
    const md = exportDossierMarkdown(dossier);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NUR_DD_Dossier_${dossier.symbol}_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    addNotification({
      title: "DD Dossier Exported",
      message: `Auditable Markdown tear sheet for ${dossier.symbol} downloaded with full citation links.`,
      severity: "SUCCESS",
      category: "SYSTEM",
    });
  };

  const handleCopyJson = async () => {
    if (!dossier) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(dossier, null, 2));
      addNotification({
        title: "Audit JSON Copied",
        message: `${dossier.citations.length} verified data lineage records copied to clipboard.`,
        severity: "INFO",
        category: "SYSTEM",
      });
    } catch {}
  };

  return (
    <PanelShell
      title="INSTITUTIONAL DD DOSSIER · CLICK-TO-CITATION & STRESS LAB"
      badge="BEYOND BLOOMBERG"
      sourceLabel={
        dossier
          ? `${dossier.symbol} · ${dossier.citations.length} Verified Citations · ${dossier.latencyMs}ms · $0`
          : "Synthesizing auditable institutional dossier…"
      }
      subtitle="Click any metric to inspect its live source, formula & primary citation URL. Run interactive beta-adjusted macro stress tests & Half-Kelly sizing."
      loading={loading}
      onRefresh={() => loadDossier(symbolInput, true)}
      actions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={!dossier}
            className="px-2 py-1 rounded border text-[10px] font-mono font-bold hover:opacity-90 cursor-pointer disabled:opacity-40"
            style={{ background: "var(--ag-brand)", borderColor: "var(--ag-brand)", color: "#ffffff" }}
          >
            ⬇ EXPORT MD
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            disabled={!dossier}
            className="px-2 py-1 rounded border text-[10px] font-mono hover:opacity-90 cursor-pointer disabled:opacity-40"
            style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "var(--ag-text)" }}
          >
            📋 AUDIT JSON
          </button>
        </div>
      }
    >
      <div className="p-4 space-y-4">
        {/* Top Dossier Query Bar & Conviction Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <form
            onSubmit={handleSearch}
            className="lg:col-span-5 rounded-xl border p-3 flex flex-col justify-between gap-2"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
          >
            <div className="text-[10px] font-mono uppercase font-bold" style={{ color: "var(--ag-accent)" }}>
              Auditable Dossier Target (BBG Yellow-Key or Reuters RIC)
            </div>
            <div className="flex gap-1.5">
              <input
                value={symbolInput}
                onChange={(e) => setSymbolInput(e.target.value)}
                placeholder="NVDA | AAPL.O | THYAO TI Equity | MSFT"
                className="flex-1 px-2.5 py-1.5 rounded border text-xs font-mono outline-none"
                style={{
                  background: "var(--ag-bg)",
                  borderColor: "var(--ag-border)",
                  color: "var(--ag-text)",
                }}
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded font-mono font-black text-[11px] cursor-pointer"
                style={{ background: "var(--ag-accent)", color: "#05070b" }}
              >
                RUN DD &lt;GO&gt;
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {["NVDA", "AAPL", "MSFT", "TSLA", "THYAO.IS", "SPY"].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => {
                    setSymbolInput(quick);
                    setActiveSymbol(quick.replace(/\.IS$/, ""));
                    loadDossier(quick);
                  }}
                  className="px-1.5 py-0.5 rounded border text-[9px] font-mono hover:border-amber-400 cursor-pointer"
                  style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "var(--ag-muted)" }}
                >
                  {quick}
                </button>
              ))}
            </div>
          </form>

          {/* Auditable 0-100 Conviction Score Card */}
          <div
            className="lg:col-span-7 rounded-xl border p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-mono font-black" style={{ color: "var(--ag-text)" }}>
                  {dossier?.symbol ?? symbolInput}
                </span>
                <span className="text-xs truncate" style={{ color: "var(--ag-muted)" }}>
                  {dossier?.companyName ?? "Loading entity…"}
                </span>
                {dossier?.openFigi.figi && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-300 bg-amber-500/10">
                    FIGI: {dossier.openFigi.figi}
                  </span>
                )}
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {(dossier?.pillars ?? []).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedCitationId(p.citationId)}
                    className="text-left rounded border p-1.5 hover:border-amber-400 transition-colors cursor-pointer"
                    style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)" }}
                    title={p.rationale}
                  >
                    <div className="text-[8px] font-mono truncate" style={{ color: "var(--ag-muted)" }}>
                      {p.name.split(" ")[0]}
                    </div>
                    <div className="text-xs font-mono font-bold" style={{ color: p.score >= 14 ? "var(--ag-success)" : p.score >= 10 ? "var(--ag-accent)" : "var(--ag-danger)" }}>
                      {p.score}/{p.maxScore}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="shrink-0 text-right border-l pl-4" style={{ borderColor: "var(--ag-border)" }}>
              <div className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
                Auditable Conviction
              </div>
              <div
                className="text-3xl font-mono font-black leading-none mt-1"
                style={{
                  color:
                    (dossier?.convictionScore ?? 0) >= 75
                      ? "var(--ag-success)"
                      : (dossier?.convictionScore ?? 0) >= 55
                      ? "var(--ag-accent)"
                      : "var(--ag-danger)",
                }}
              >
                {dossier ? `${dossier.convictionScore}` : "—"}
                <span className="text-xs font-normal" style={{ color: "var(--ag-muted)" }}>
                  /100
                </span>
              </div>
              <div className="text-[9px] font-mono font-bold mt-1" style={{ color: "var(--ag-text)" }}>
                {dossier?.convictionVerdict ?? "COMPUTING…"}
              </div>
            </div>
          </div>
        </div>

        {/* Click-to-Citation Metrics Grid + Live Provenance Lineage Drawer */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-accent)" }}>
                Click Any Metric to Inspect Exact Source &amp; Formula Provenance
              </span>
              <span className="text-[9px] font-mono" style={{ color: "var(--ag-muted)" }}>
                ZERO UNATTRIBUTED NUMBERS
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(dossier?.citations ?? []).map((c) => {
                const isSelected = selectedCitation?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCitationId(c.id)}
                    className="text-left rounded-lg border p-2.5 transition-all cursor-pointer"
                    style={{
                      background: isSelected ? "var(--ag-surface2)" : "var(--ag-surface)",
                      borderColor: isSelected ? "var(--ag-accent)" : "var(--ag-border)",
                      boxShadow: isSelected ? "0 0 0 1px var(--ag-accent)" : "none",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9px] font-mono uppercase truncate" style={{ color: "var(--ag-muted)" }}>
                        {c.label}
                      </span>
                      <span className="text-[9px] font-mono" style={{ color: "var(--ag-accent)" }}>
                        [i]
                      </span>
                    </div>
                    <div className="text-sm font-mono font-bold mt-1 truncate" style={{ color: statusColor(c.status) }}>
                      {c.displayValue}
                    </div>
                    <div className="text-[8px] font-mono truncate mt-1" style={{ color: "var(--ag-muted)" }}>
                      {c.sourceName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Click-to-Citation Lineage Inspector */}
          <div
            className="xl:col-span-5 rounded-xl border p-3.5 flex flex-col justify-between"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-accent)" }}
          >
            <div>
              <div className="flex items-center justify-between border-b pb-2 mb-2.5" style={{ borderColor: "var(--ag-border)" }}>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-accent)" }}>
                  🔍 DATA PROVENANCE &amp; CITATION INSPECTOR
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                  VERIFIED LIVE
                </span>
              </div>
              {selectedCitation ? (
                <div className="space-y-2 text-[11px] font-mono">
                  <div className="flex items-center justify-between">
                    <span style={{ color: "var(--ag-muted)" }}>Metric:</span>
                    <span className="font-bold" style={{ color: "var(--ag-text)" }}>
                      {selectedCitation.label} = {selectedCitation.displayValue}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase block" style={{ color: "var(--ag-muted)" }}>
                      Primary Data Source
                    </span>
                    <span style={{ color: "var(--ag-text)" }}>{selectedCitation.sourceName}</span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase block" style={{ color: "var(--ag-muted)" }}>
                      Exact Formula / Audit Rule
                    </span>
                    <code
                      className="block mt-0.5 p-2 rounded text-[10px] break-words"
                      style={{ background: "var(--ag-bg)", color: "var(--ag-accent)" }}
                    >
                      {selectedCitation.formula}
                    </code>
                  </div>
                  <div className="flex items-center justify-between text-[9px]" style={{ color: "var(--ag-muted)" }}>
                    <span>API: {selectedCitation.endpoint}</span>
                    <span>{new Date(selectedCitation.fetchedAt).toLocaleTimeString("en-US", { hour12: false })} UTC</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs font-mono py-6 text-center" style={{ color: "var(--ag-muted)" }}>
                  Select any metric card to inspect its live lineage.
                </div>
              )}
            </div>

            {selectedCitation?.citationUrl && (
              <a
                href={selectedCitation.citationUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded border text-[10px] font-mono font-bold hover:opacity-90 transition-opacity"
                style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-accent)", color: "var(--ag-accent)" }}
              >
                OPEN PRIMARY CITATION SOURCE ↗
              </a>
            )}
          </div>
        </div>

        {/* Bottom Split: Interactive Macro Stress-Test & Half-Kelly Lab + SEC EDGAR Filings */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Interactive Stress-Test Simulator */}
          <div
            className="xl:col-span-7 rounded-xl border p-4 space-y-3"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-text)" }}>
                  ⚡ INTERACTIVE MACRO STRESS-TEST &amp; HALF-KELLY LAB
                </h3>
                <p className="text-[10px]" style={{ color: "var(--ag-muted)" }}>
                  Beta-adjusted ({(dossier?.estimatedBeta ?? 1.1).toFixed(2)}β) shock propagation &amp; institutional 10-day 99% Stress VaR
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {INSTITUTIONAL_STRESS_PRESETS.map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => {
                      setActivePresetId(pr.id);
                      setMarketShockPct(pr.marketShockPct);
                      setRateShockBps(pr.rateShockBps);
                      setVixLevel(pr.vixLevel);
                    }}
                    className="px-2 py-1 rounded border text-[9px] font-mono transition-colors cursor-pointer"
                    style={{
                      background: activePresetId === pr.id ? "var(--ag-brand-soft)" : "var(--ag-surface2)",
                      borderColor: activePresetId === pr.id ? "var(--ag-brand)" : "var(--ag-border)",
                      color: activePresetId === pr.id ? "#ffffff" : "var(--ag-muted)",
                    }}
                    title={pr.description}
                  >
                    {pr.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-[10px]">
              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: "var(--ag-muted)" }}>Equity Shock</span>
                  <span style={{ color: marketShockPct >= 0 ? "var(--ag-success)" : "var(--ag-danger)" }}>
                    {marketShockPct >= 0 ? "+" : ""}{marketShockPct}%
                  </span>
                </span>
                <input
                  type="range"
                  min={-35}
                  max={25}
                  step={1}
                  value={marketShockPct}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setMarketShockPct(Number(e.target.value));
                  }}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: "var(--ag-muted)" }}>Rates Shock</span>
                  <span style={{ color: "var(--ag-accent)" }}>
                    {rateShockBps >= 0 ? "+" : ""}{rateShockBps} bps
                  </span>
                </span>
                <input
                  type="range"
                  min={-150}
                  max={200}
                  step={25}
                  value={rateShockBps}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setRateShockBps(Number(e.target.value));
                  }}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: "var(--ag-muted)" }}>VIX Regime</span>
                  <span style={{ color: vixLevel > 30 ? "var(--ag-danger)" : "var(--ag-success)" }}>
                    {vixLevel}
                  </span>
                </span>
                <input
                  type="range"
                  min={12}
                  max={65}
                  step={1}
                  value={vixLevel}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setVixLevel(Number(e.target.value));
                  }}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: "var(--ag-muted)" }}>Notional</span>
                  <span style={{ color: "var(--ag-text)" }}>${(notionalUsd / 1000).toFixed(0)}K</span>
                </span>
                <input
                  type="range"
                  min={10_000}
                  max={1_000_000}
                  step={10_000}
                  value={notionalUsd}
                  onChange={(e) => setNotionalUsd(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>
            </div>

            {/* Live Stress Outputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="rounded-lg border p-2.5" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}>
                <div className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
                  Projected Return
                </div>
                <div
                  className="text-base font-mono font-bold mt-0.5"
                  style={{ color: stressResult.projectedReturnPct >= 0 ? "var(--ag-success)" : "var(--ag-danger)" }}
                >
                  {stressResult.projectedReturnPct >= 0 ? "+" : ""}
                  {stressResult.projectedReturnPct.toFixed(2)}%
                </div>
              </div>
              <div className="rounded-lg border p-2.5" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}>
                <div className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
                  Stress P&amp;L Impact
                </div>
                <div
                  className="text-base font-mono font-bold mt-0.5"
                  style={{ color: stressResult.projectedPnlUsd >= 0 ? "var(--ag-success)" : "var(--ag-danger)" }}
                >
                  {stressResult.projectedPnlUsd >= 0 ? "+" : "-"}$
                  {Math.abs(stressResult.projectedPnlUsd).toLocaleString("en-US")}
                </div>
              </div>
              <div className="rounded-lg border p-2.5" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}>
                <div className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
                  10D 99% Stress VaR
                </div>
                <div className="text-base font-mono font-bold mt-0.5" style={{ color: "var(--ag-warning)" }}>
                  -${stressResult.stressVar99Usd.toLocaleString("en-US")}
                </div>
              </div>
              <div className="rounded-lg border p-2.5" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}>
                <div className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
                  Half-Kelly Limit
                </div>
                <div className="text-base font-mono font-bold mt-0.5" style={{ color: "var(--ag-accent)" }}>
                  {stressResult.halfKellyFractionPct}% (${stressResult.suggestedPositionUsd.toLocaleString("en-US")})
                </div>
              </div>
            </div>

            <div className="text-[9px] font-mono p-2 rounded border" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)", color: "var(--ag-muted)" }}>
              AUDIT FORMULA: {stressResult.formulaAudit}
            </div>
          </div>

          {/* Official SEC EDGAR Citations + Live Macro Polymarket Signal */}
          <div
            className="xl:col-span-5 rounded-xl border p-4 flex flex-col justify-between gap-3"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
          >
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider mb-2" style={{ color: "var(--ag-text)" }}>
                📄 OFFICIAL PRIMARY FILINGS (SEC.GOV)
              </h3>
              {(dossier?.secFilings ?? []).length > 0 ? (
                <div className="space-y-1.5">
                  {dossier!.secFilings.map((f) => (
                    <a
                      key={`${f.form}-${f.filingDate}-${f.url}`}
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-[10px] font-mono hover:border-amber-400 transition-colors"
                      style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)" }}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded font-bold text-[9px] bg-amber-500/15 text-amber-300 shrink-0">
                          {f.form}
                        </span>
                        <span className="truncate" style={{ color: "var(--ag-text)" }}>
                          {f.description}
                        </span>
                      </span>
                      <span className="shrink-0" style={{ color: "var(--ag-muted)" }}>
                        {f.filingDate} ↗
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="text-[10px] font-mono py-4" style={{ color: "var(--ag-muted)" }}>
                  No US SEC EDGAR filings for {dossier?.symbol ?? symbolInput} (non-US / index ticker). Try NVDA, AAPL, MSFT, TSLA.
                </div>
              )}
            </div>

            {dossier?.macroContext.topPredictionEvent && (
              <a
                href={dossier.macroContext.topPredictionEvent.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border p-2.5 block hover:border-emerald-400 transition-colors"
                style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}
              >
                <div className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-accent)" }}>
                  LIVE CROWD MACRO CONSENSUS (POLYMARKET)
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-[11px] font-medium truncate" style={{ color: "var(--ag-text)" }}>
                    {dossier.macroContext.topPredictionEvent.title}
                  </span>
                  <span className="text-xs font-mono font-bold shrink-0" style={{ color: "var(--ag-success)" }}>
                    {dossier.macroContext.topPredictionEvent.outcome}:{" "}
                    {dossier.macroContext.topPredictionEvent.probabilityPct ?? "—"}%
                  </span>
                </div>
              </a>
            )}
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
