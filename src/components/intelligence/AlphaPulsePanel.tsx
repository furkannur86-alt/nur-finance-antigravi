"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PanelShell } from "@/components/terminal/PanelShell";
import { fetchResilientJson, clearResilientCache } from "@/lib/api/resilientClient";
import { useIDEStore } from "@/stores/useIDEStore";

interface PredictionMarketItem {
  id: string;
  title: string;
  probabilityPct: number | null;
  outcomeLabel: string;
  volume24hUsd: number;
  url: string;
}

interface TreasuryFiscalSnapshot {
  debtDate: string | null;
  totalPublicDebtUsd: number | null;
  debtChangeDailyUsd: number | null;
  tgaDate: string | null;
  tgaBalanceBillionsUsd: number | null;
  live: boolean;
}

interface CftcCotRow {
  market: string;
  reportDate: string;
  assetMgrNet: number;
  levMoneyNet: number;
  openInterest: number;
}

interface GdeltArticle {
  title: string;
  url: string;
  domain: string;
  country: string;
}

interface AlphaPulsePayload {
  timestamp: string;
  latencyMs: number;
  feeds: {
    polymarket: boolean;
    treasuryFiscal: boolean;
    cftcCot: boolean;
    gdelt: boolean;
  };
  predictionMarkets: PredictionMarketItem[];
  treasuryFiscal: TreasuryFiscalSnapshot;
  cftcCot: CftcCotRow[];
  gdelt: GdeltArticle[];
}

interface SecFiling {
  form: string;
  filingDate: string;
  reportDate: string;
  description: string;
  url: string;
}

interface SecEdgarPayload {
  symbol: string;
  cik?: string;
  companyName?: string;
  sicDescription?: string;
  found: boolean;
  filings: SecFiling[];
  message?: string;
}

interface OpenFigiMatch {
  figi: string;
  compositeFIGI?: string;
  ticker?: string;
  name?: string;
  exchCode?: string;
  marketSector?: string;
  securityType?: string;
}

interface OpenFigiPayload {
  query: string;
  idType: string;
  count: number;
  matches: OpenFigiMatch[];
}

function fmtUsdCompact(v: number | null | undefined): string {
  if (v == null || !Number.isFinite(v)) return "—";
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(0)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function fmtSignedInt(v: number): string {
  const sign = v > 0 ? "+" : "";
  return `${sign}${Math.round(v).toLocaleString("en-US")}`;
}

export default function AlphaPulsePanel() {
  const { activeSymbol, setActiveSymbol } = useIDEStore();
  const [pulse, setPulse] = useState<AlphaPulsePayload | null>(null);
  const [pulseLoading, setPulseLoading] = useState(true);

  const [lookupInput, setLookupInput] = useState(activeSymbol || "AAPL");
  const [edgar, setEdgar] = useState<SecEdgarPayload | null>(null);
  const [figi, setFigi] = useState<OpenFigiPayload | null>(null);
  const [symLoading, setSymLoading] = useState(false);

  const loadAlphaPulse = useCallback(async (force = false) => {
    setPulseLoading(true);
    try {
      if (force) clearResilientCache("GET:/api/intelligence/alpha-pulse");
      const data = await fetchResilientJson<AlphaPulsePayload>("/api/intelligence/alpha-pulse", {
        ttlMs: 60_000,
        bypassCache: force,
      });
      setPulse(data);
    } catch {
      // keep previous snapshot if transient network glitch
    } finally {
      setPulseLoading(false);
    }
  }, []);

  const loadSymbolIntel = useCallback(async (sym: string, force = false) => {
    const clean = (sym || "AAPL").trim().toUpperCase();
    setSymLoading(true);
    try {
      const [edgarData, figiData] = await Promise.all([
        fetchResilientJson<SecEdgarPayload>(
          `/api/sec/edgar?symbol=${encodeURIComponent(clean)}&limit=10`,
          { ttlMs: 120_000, bypassCache: force }
        ),
        fetchResilientJson<OpenFigiPayload>(
          `/api/symbology/openfigi?q=${encodeURIComponent(clean)}`,
          { ttlMs: 300_000, bypassCache: force }
        ),
      ]);
      setEdgar(edgarData);
      setFigi(figiData);
    } catch {
      // graceful degrade
    } finally {
      setSymLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlphaPulse();
  }, [loadAlphaPulse]);

  useEffect(() => {
    const sym = (activeSymbol || "AAPL").toUpperCase();
    setLookupInput(sym);
    loadSymbolIntel(sym);
  }, [activeSymbol, loadSymbolIntel]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = lookupInput.trim().toUpperCase();
    if (!clean) return;
    if (!/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(clean)) {
      setActiveSymbol(clean);
    }
    loadSymbolIntel(clean, true);
  };

  const tga = pulse?.treasuryFiscal;

  return (
    <PanelShell
      title="FUTURE DESK · ALPHA PULSE"
      badge="$0 LIVE INSTITUTIONAL"
      sourceLabel={
        pulse
          ? `Polymarket · US Treasury · CFTC COT · SEC EDGAR · OpenFIGI · GDELT (${pulse.latencyMs}ms)`
          : "Connecting official keyless feeds…"
      }
      subtitle="Next-generation intelligence beyond Bloomberg & Reuters: crowd-priced event odds, TGA liquidity, CFTC smart money, official SEC filings & OpenFIGI symbology."
      loading={pulseLoading || symLoading}
      onRefresh={() => {
        loadAlphaPulse(true);
        loadSymbolIntel(lookupInput, true);
      }}
    >
      <div className="p-4 space-y-4">
        {/* Top Macro Liquidity Strip (US Treasury Fiscal Data API) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg border p-3" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
              US Public Debt (Fiscal Data)
            </div>
            <div className="text-lg font-mono font-bold mt-0.5" style={{ color: "var(--ag-text)" }}>
              {fmtUsdCompact(tga?.totalPublicDebtUsd)}
            </div>
            <div className="text-[10px] font-mono mt-0.5" style={{ color: "var(--ag-warning)" }}>
              {tga?.debtChangeDailyUsd != null
                ? `Daily Δ: ${tga.debtChangeDailyUsd >= 0 ? "+" : ""}${fmtUsdCompact(tga.debtChangeDailyUsd)}`
                : "Syncing…"}
              {tga?.debtDate ? ` · ${tga.debtDate}` : ""}
            </div>
          </div>

          <div className="rounded-lg border p-3" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
              Treasury General Account (TGA)
            </div>
            <div className="text-lg font-mono font-bold mt-0.5" style={{ color: "var(--ag-accent)" }}>
              {tga?.tgaBalanceBillionsUsd != null ? `$${tga.tgaBalanceBillionsUsd.toFixed(1)}B` : "—"}
            </div>
            <div className="text-[10px] font-mono mt-0.5" style={{ color: "var(--ag-muted)" }}>
              USD Macro Liquidity · {tga?.tgaDate ?? "Live"}
            </div>
          </div>

          <div className="rounded-lg border p-3" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
              Prediction Markets (Polymarket)
            </div>
            <div className="text-lg font-mono font-bold mt-0.5" style={{ color: "var(--ag-text)" }}>
              {pulse?.predictionMarkets.length ?? 0} Live Events
            </div>
            <div className="text-[10px] font-mono mt-0.5" style={{ color: pulse?.feeds.polymarket ? "var(--ag-success)" : "var(--ag-muted)" }}>
              {pulse?.feeds.polymarket ? "● Crowd Odds Stream Live" : "Connecting Gamma API…"}
            </div>
          </div>

          <div className="rounded-lg border p-3" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
              CFTC COT Institutional Feed
            </div>
            <div className="text-lg font-mono font-bold mt-0.5" style={{ color: "var(--ag-text)" }}>
              {pulse?.cftcCot.length ?? 0} Futures Benchmarks
            </div>
            <div className="text-[10px] font-mono mt-0.5" style={{ color: pulse?.feeds.cftcCot ? "var(--ag-success)" : "var(--ag-muted)" }}>
              {pulse?.feeds.cftcCot ? "● Asset Mgr vs Hedge Funds" : "Connecting CFTC SODA…"}
            </div>
          </div>
        </div>

        {/* Main 3-Column Institutional Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Column 1: Live Prediction Markets (Polymarket Gamma API) */}
          <div className="rounded-xl border flex flex-col overflow-hidden" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
            <div className="px-3.5 py-2.5 border-b flex items-center justify-between" style={{ borderColor: "var(--ag-border)" }}>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-accent)" }}>
                1. Crowd-Priced Event Odds (Polymarket)
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                24H VOL RANK
              </span>
            </div>
            <div className="p-3 space-y-2.5 max-h-[430px] overflow-y-auto">
              {(pulse?.predictionMarkets ?? []).length === 0 ? (
                <div className="text-xs font-mono py-8 text-center" style={{ color: "var(--ag-muted)" }}>
                  {pulseLoading ? "Loading live Polymarket odds…" : "No active prediction markets returned."}
                </div>
              ) : (
                pulse!.predictionMarkets.map((ev) => {
                  const pct = ev.probabilityPct ?? 0;
                  return (
                    <a
                      key={ev.id}
                      href={ev.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg border p-2.5 hover:border-emerald-500/50 transition-colors"
                      style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)" }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-medium leading-snug" style={{ color: "var(--ag-text)" }}>
                          {ev.title}
                        </span>
                        <span className="text-xs font-mono font-bold shrink-0" style={{ color: pct >= 50 ? "var(--ag-success)" : "var(--ag-warning)" }}>
                          {ev.probabilityPct != null ? `${ev.probabilityPct.toFixed(1)}%` : "—"}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full overflow-hidden mt-2" style={{ background: "var(--ag-bg)" }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(2, pct))}%`,
                            background: pct >= 50 ? "var(--ag-success)" : "var(--ag-warning)",
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[9px] font-mono mt-1.5" style={{ color: "var(--ag-muted)" }}>
                        <span className="truncate max-w-[170px]">{ev.outcomeLabel}</span>
                        <span>24h Vol: {fmtUsdCompact(ev.volume24hUsd)}</span>
                      </div>
                    </a>
                  );
                })
              )}
            </div>
          </div>

          {/* Column 2: CFTC Commitments of Traders (Smart Money Positioning) + GDELT Wire */}
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border flex flex-col overflow-hidden" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
              <div className="px-3.5 py-2.5 border-b flex items-center justify-between" style={{ borderColor: "var(--ag-border)" }}>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-accent)" }}>
                  2. CFTC Smart Money (COT Futures)
                </span>
                <span className="text-[9px] font-mono" style={{ color: "var(--ag-muted)" }}>
                  {pulse?.cftcCot[0]?.reportDate ?? "Weekly"}
                </span>
              </div>
              <div className="p-3 overflow-x-auto">
                {(pulse?.cftcCot ?? []).length === 0 ? (
                  <div className="text-xs font-mono py-6 text-center" style={{ color: "var(--ag-muted)" }}>
                    {pulseLoading ? "Querying CFTC SODA API…" : "No COT rows available."}
                  </div>
                ) : (
                  <table className="w-full text-[10px] font-mono">
                    <thead>
                      <tr className="border-b" style={{ borderColor: "var(--ag-border)", color: "var(--ag-muted)" }}>
                        <th className="text-left py-1.5">CONTRACT</th>
                        <th className="text-right py-1.5">ASSET MGR</th>
                        <th className="text-right py-1.5">HEDGE FUNDS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pulse!.cftcCot.map((r) => (
                        <tr key={r.market} className="border-b last:border-b-0" style={{ borderColor: "var(--ag-border)" }}>
                          <td className="py-1.5 font-semibold" style={{ color: "var(--ag-text)" }}>
                            {r.market}
                          </td>
                          <td
                            className="py-1.5 text-right"
                            style={{ color: r.assetMgrNet >= 0 ? "var(--ag-success)" : "var(--ag-danger)" }}
                          >
                            {fmtSignedInt(r.assetMgrNet)}
                          </td>
                          <td
                            className="py-1.5 text-right"
                            style={{ color: r.levMoneyNet >= 0 ? "var(--ag-success)" : "var(--ag-danger)" }}
                          >
                            {fmtSignedInt(r.levMoneyNet)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* GDELT 2.0 Global Macro-Geo Event Wire */}
            <div className="rounded-xl border flex flex-col overflow-hidden flex-1" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
              <div className="px-3.5 py-2 border-b flex items-center justify-between" style={{ borderColor: "var(--ag-border)" }}>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-warning)" }}>
                  3. GDELT 2.0 Macro-Geo Pulse
                </span>
                <span className="text-[9px] font-mono" style={{ color: "var(--ag-muted)" }}>
                  15-MIN GLOBAL
                </span>
              </div>
              <div className="p-2.5 space-y-1.5 max-h-[195px] overflow-y-auto">
                {(pulse?.gdelt ?? []).length === 0 ? (
                  <div className="text-[10px] font-mono py-4 text-center" style={{ color: "var(--ag-muted)" }}>
                    {pulseLoading ? "Scanning GDELT 2.0…" : "No GDELT articles returned."}
                  </div>
                ) : (
                  pulse!.gdelt.map((a, idx) => (
                    <a
                      key={`${a.url}-${idx}`}
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block px-2 py-1.5 rounded hover:bg-white/[0.04] transition-colors"
                    >
                      <div className="text-[10px] leading-snug line-clamp-2" style={{ color: "var(--ag-text)" }}>
                        {a.title}
                      </div>
                      <div className="text-[9px] font-mono mt-0.5" style={{ color: "var(--ag-muted)" }}>
                        {a.domain} · {a.country}
                      </div>
                    </a>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Column 3: Official SEC EDGAR Filings + Bloomberg OpenFIGI Symbology */}
          <div className="rounded-xl border flex flex-col overflow-hidden" style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}>
            <div className="px-3.5 py-2.5 border-b space-y-2" style={{ borderColor: "var(--ag-border)" }}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: "var(--ag-accent)" }}>
                  4. SEC EDGAR &amp; OpenFIGI Symbology
                </span>
                <span className="text-[9px] font-mono" style={{ color: "var(--ag-muted)" }}>
                  OFFICIAL CITATIONS
                </span>
              </div>
              <form onSubmit={handleLookupSubmit} className="flex gap-1.5">
                <input
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Ticker or ISIN (e.g. NVDA, US0378331005)"
                  className="flex-1 px-2.5 py-1 rounded border text-[11px] font-mono outline-none"
                  style={{
                    background: "var(--ag-bg)",
                    borderColor: "var(--ag-border)",
                    color: "var(--ag-text)",
                  }}
                />
                <button
                  type="submit"
                  className="px-3 py-1 rounded text-[10px] font-mono font-bold cursor-pointer"
                  style={{ background: "var(--ag-accent)", color: "#030712" }}
                >
                  RESOLVE
                </button>
              </form>
            </div>

            <div className="p-3 space-y-3 max-h-[400px] overflow-y-auto">
              {/* OpenFIGI Global Identifier Matches */}
              <div>
                <div className="text-[9px] font-mono uppercase font-bold mb-1.5" style={{ color: "var(--ag-muted)" }}>
                  Bloomberg OpenFIGI v3 ({figi?.idType ?? "TICKER"})
                </div>
                {figi && figi.matches.length > 0 ? (
                  <div className="space-y-1">
                    {figi.matches.slice(0, 4).map((m) => (
                      <div
                        key={m.figi}
                        className="rounded border px-2.5 py-1.5 text-[10px] font-mono"
                        style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)" }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold" style={{ color: "var(--ag-accent)" }}>
                            {m.figi}
                          </span>
                          <span style={{ color: "var(--ag-muted)" }}>
                            {m.exchCode || "—"} · {m.marketSector || ""}
                          </span>
                        </div>
                        <div className="truncate mt-0.5" style={{ color: "var(--ag-text)" }}>
                          {m.name} ({m.securityType || "Security"})
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
                    {symLoading ? "Querying OpenFIGI v3…" : "Enter a ticker or ISIN to resolve official FIGI."}
                  </div>
                )}
              </div>

              {/* Official SEC EDGAR Filings */}
              <div>
                <div className="flex items-center justify-between text-[9px] font-mono uppercase font-bold mb-1.5">
                  <span style={{ color: "var(--ag-muted)" }}>
                    SEC EDGAR Filings {edgar?.cik ? `(CIK ${edgar.cik})` : ""}
                  </span>
                  {edgar?.companyName && (
                    <span className="truncate max-w-[160px]" style={{ color: "var(--ag-text)" }}>
                      {edgar.companyName}
                    </span>
                  )}
                </div>

                {edgar && edgar.filings.length > 0 ? (
                  <div className="space-y-1.5">
                    {edgar.filings.map((f) => (
                      <a
                        key={`${f.form}-${f.filingDate}-${f.url}`}
                        href={f.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-[10px] font-mono hover:border-emerald-500/50 transition-colors"
                        style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)" }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0"
                            style={{
                              background:
                                f.form === "10-K" || f.form === "10-Q"
                                  ? "rgba(16,185,129,0.18)"
                                  : f.form === "8-K"
                                  ? "rgba(245,158,11,0.18)"
                                  : "rgba(99,102,241,0.18)",
                              color:
                                f.form === "10-K" || f.form === "10-Q"
                                  ? "var(--ag-success)"
                                  : f.form === "8-K"
                                  ? "var(--ag-warning)"
                                  : "var(--ag-accent2)",
                            }}
                          >
                            {f.form}
                          </span>
                          <span className="truncate" style={{ color: "var(--ag-text)" }}>
                            {f.description}
                          </span>
                        </div>
                        <span className="shrink-0" style={{ color: "var(--ag-muted)" }}>
                          {f.filingDate} ↗
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
                    {symLoading
                      ? "Fetching official SEC.gov submissions…"
                      : edgar?.message || "No SEC filings found for this ticker (try AAPL, NVDA, MSFT, TSLA)."}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
