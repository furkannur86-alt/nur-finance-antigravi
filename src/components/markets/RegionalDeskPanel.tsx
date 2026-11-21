"use client";

import { useState, useEffect, useCallback } from "react";
import {
  RegionId,
  RegionalDeskConfig,
  getRegionalDesk,
  listAvailableRegionalDesks,
  detectUserRegion,
} from "@/lib/market/regional-desks";
import { cyberSound } from "@/lib/audio/sound-synth";
import { useIDEStore } from "@/stores/useIDEStore";

export default function RegionalDeskPanel() {
  const currentLocale = useIDEStore((s) => s.locale);
  const targetRegion: RegionId = ["de", "tr", "es", "ja", "zh", "ar"].includes(currentLocale)
    ? (currentLocale as RegionId)
    : "en";

  const [selectedRegion, setSelectedRegion] = useState<RegionId>(targetRegion);
  const [deskData, setDeskData] = useState<RegionalDeskConfig>(getRegionalDesk(targetRegion));
  const [loading, setLoading] = useState(false);

  const availableDesks = listAvailableRegionalDesks();

  // Keep in lockstep with global locale changes
  useEffect(() => {
    setSelectedRegion(targetRegion);
    setDeskData(getRegionalDesk(targetRegion));
  }, [targetRegion]);

  const handleSelectRegion = useCallback(async (regionId: RegionId) => {
    try {
      cyberSound?.playClick?.();
    } catch {}
    setSelectedRegion(regionId);
    setLoading(true);

    try {
      const res = await fetch(`/api/market/regional?region=${regionId}`);
      if (res.ok) {
        const json = await res.json();
        if (json.desk) {
          setDeskData(json.desk);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Falling back to local regional desk registry:", e);
    }

    // Local instant fallback
    setDeskData(getRegionalDesk(regionId));
    setLoading(false);
  }, []);

  const getStanceBadge = (stance: "HAWKISH" | "NEUTRAL" | "DOVISH") => {
    const loc = currentLocale.slice(0, 2);
    if (loc === "de") {
      switch (stance) {
        case "HAWKISH": return { label: "HAWKISH / ZINSANHEBUNG", bg: "rgba(239, 68, 68, 0.15)", color: "#ef4444" };
        case "DOVISH": return { label: "DOVISH / ZINSSENKUNG", bg: "rgba(34, 197, 94, 0.15)", color: "#22c55e" };
        default: return { label: "NEUTRAL", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
      }
    }
    if (loc === "tr") {
      switch (stance) {
        case "HAWKISH": return { label: "HAWKISH / ŞAHİN", bg: "rgba(239, 68, 68, 0.15)", color: "#ef4444" };
        case "DOVISH": return { label: "DOVISH / GÜVERCİN", bg: "rgba(34, 197, 94, 0.15)", color: "#22c55e" };
        default: return { label: "NEUTRAL / NÖTR", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
      }
    }
    if (loc === "es") {
      switch (stance) {
        case "HAWKISH": return { label: "HAWKISH / RESTRICTIVO", bg: "rgba(239, 68, 68, 0.15)", color: "#ef4444" };
        case "DOVISH": return { label: "DOVISH / ACOMODATICIO", bg: "rgba(34, 197, 94, 0.15)", color: "#22c55e" };
        default: return { label: "NEUTRAL", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
      }
    }
    switch (stance) {
      case "HAWKISH": return { label: "HAWKISH", bg: "rgba(239, 68, 68, 0.15)", color: "#ef4444" };
      case "DOVISH": return { label: "DOVISH", bg: "rgba(34, 197, 94, 0.15)", color: "#22c55e" };
      default: return { label: "NEUTRAL", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
    }
  };

  const getDisclosureBadge = (type: string) => {
    const loc = currentLocale.slice(0, 2);
    if (loc === "de") {
      switch (type) {
        case "MATERIAL_EVENT": return { label: "WESENTLICHES EREIGNIS", bg: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" };
        case "FINANCIAL_REPORT": return { label: "FINANZBERICHT", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
        case "DIVIDEND": return { label: "DIVIDENDE", bg: "rgba(16, 185, 129, 0.15)", color: "#10b981" };
        default: return { label: "MITTEILUNG", bg: "rgba(107, 114, 128, 0.15)", color: "#9ca3af" };
      }
    }
    if (loc === "tr") {
      switch (type) {
        case "MATERIAL_EVENT": return { label: "ÖZEL DURUM", bg: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" };
        case "FINANCIAL_REPORT": return { label: "FİNANSAL RAPOR", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
        case "DIVIDEND": return { label: "TEMETTÜ", bg: "rgba(16, 185, 129, 0.15)", color: "#10b981" };
        default: return { label: "BİLDİRİM", bg: "rgba(107, 114, 128, 0.15)", color: "#9ca3af" };
      }
    }
    if (loc === "es") {
      switch (type) {
        case "MATERIAL_EVENT": return { label: "HECHO RELEVANTE", bg: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" };
        case "FINANCIAL_REPORT": return { label: "INFORME FINANCIERO", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
        case "DIVIDEND": return { label: "DIVIDENDO", bg: "rgba(16, 185, 129, 0.15)", color: "#10b981" };
        default: return { label: "COMUNICADO", bg: "rgba(107, 114, 128, 0.15)", color: "#9ca3af" };
      }
    }
    switch (type) {
      case "MATERIAL_EVENT": return { label: "MATERIAL EVENT", bg: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" };
      case "FINANCIAL_REPORT": return { label: "FINANCIAL REPORT", bg: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" };
      case "DIVIDEND": return { label: "DIVIDEND", bg: "rgba(16, 185, 129, 0.15)", color: "#10b981" };
      default: return { label: "FILING", bg: "rgba(107, 114, 128, 0.15)", color: "#9ca3af" };
    }
  };

  const stance = getStanceBadge(deskData.centralBank.policyStance);

  return (
    <div className="flex flex-col gap-4 text-xs" style={{ color: "var(--ag-text)" }}>
      {/* 1. Regional Desks Switcher Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded border" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 text-muted" style={{ color: "var(--ag-muted)" }}>
          SOVEREIGN DESK:
        </span>
        {availableDesks.map((d) => {
          const isActive = d.id === selectedRegion;
          return (
            <button
              key={d.id}
              onClick={() => handleSelectRegion(d.id)}
              className="px-2.5 py-1 rounded text-[11px] font-medium transition-all flex items-center gap-1.5 border"
              style={{
                background: isActive ? "var(--ag-accent-muted, rgba(99, 102, 241, 0.2))" : "transparent",
                borderColor: isActive ? "var(--ag-accent, #6366f1)" : "var(--ag-border, #30363d)",
                color: isActive ? "var(--ag-accent-text, #ffffff)" : "var(--ag-muted, #8b949e)",
              }}
            >
              <span>{d.flag}</span>
              <span className="font-mono font-bold uppercase">{d.id}</span>
              <span className="hidden sm:inline opacity-80">({d.name})</span>
            </button>
          );
        })}
      </div>

      {/* 2. Macro Ribbon / Sovereign Central Bank & Yield Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
        <div className="p-2.5 rounded border flex flex-col justify-between" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
          <div className="text-[10px] text-muted uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
            CENTRAL BANK ({deskData.centralBank.acronym})
          </div>
          <div className="font-bold text-sm truncate" title={deskData.centralBank.name}>
            {deskData.centralBank.name}
          </div>
          <div className="mt-1">
            <span
              className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold"
              style={{ background: stance.bg, color: stance.color }}
            >
              {stance.label}
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded border flex flex-col justify-between" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
          <div className="text-[10px] text-muted uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
            POLICY RATE
          </div>
          <div className="font-mono font-bold text-base" style={{ color: "var(--ag-accent, #6366f1)" }}>
            {deskData.centralBank.policyRatePct.toFixed(2)}%
          </div>
          <div className="text-[10px]" style={{ color: "var(--ag-muted)" }}>
            CPI: {deskData.centralBank.inflationRatePct.toFixed(2)}% YoY
          </div>
        </div>

        <div className="p-2.5 rounded border flex flex-col justify-between" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
          <div className="text-[10px] text-muted uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
            SOVEREIGN 10Y YIELD
          </div>
          <div className="font-mono font-bold text-base text-yellow-500">
            {deskData.sovereign10YYieldPct.toFixed(2)}%
          </div>
          <div className="text-[10px]" style={{ color: "var(--ag-muted)" }}>
            Benchmark 10-Yr Bond
          </div>
        </div>

        <div className="p-2.5 rounded border flex flex-col justify-between" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
          <div className="text-[10px] text-muted uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
            CURRENCY / FX
          </div>
          <div className="font-mono font-bold text-base" style={{ color: "var(--ag-text)" }}>
            {deskData.currencyPair.rateAgainstUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
          </div>
          <div className="text-[10px] truncate" style={{ color: "var(--ag-muted)" }}>
            {deskData.currencyPair.symbol} ({deskData.currencyPair.description})
          </div>
        </div>

        <div className="col-span-2 sm:col-span-4 lg:col-span-1 p-2.5 rounded border flex flex-col justify-between" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
          <div className="text-[10px] text-muted uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
            JURISDICTION
          </div>
          <div className="font-semibold text-xs flex items-center gap-1">
            <span>{deskData.flag}</span>
            <span>{deskData.jurisdiction}</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono">
            {deskData.language} / {deskData.nativeName}
          </div>
        </div>
      </div>

      {/* 3. Main Content Grid: Benchmark Indices & Top Sovereign Equities vs Regulatory Disclosures */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: Indices & Equities */}
        <div className="flex flex-col gap-3">
          {/* Benchmark Indices */}
          <div className="p-3 rounded border" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-2 flex items-center justify-between" style={{ color: "var(--ag-muted)" }}>
              <span>BENCHMARK INDICES</span>
              <span className="text-[9px] font-mono opacity-70">24H PERFORMANCE</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {deskData.benchmarkIndices.map((idx) => {
                const isPos = idx.change24hPct >= 0;
                return (
                  <div
                    key={idx.symbol}
                    className="p-2 rounded border flex items-center justify-between"
                    style={{ borderColor: "var(--ag-border)", background: "rgba(255, 255, 255, 0.02)" }}
                  >
                    <div>
                      <div className="font-mono font-bold text-xs" style={{ color: "var(--ag-accent, #6366f1)" }}>
                        {idx.symbol}
                      </div>
                      <div className="text-[10px] truncate max-w-[140px]" style={{ color: "var(--ag-muted)" }}>
                        {idx.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-xs font-semibold">
                        {idx.value.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                      </div>
                      <div
                        className="font-mono text-[10px] font-bold"
                        style={{ color: isPos ? "var(--ag-success, #22c55e)" : "var(--ag-danger, #ef4444)" }}
                      >
                        {isPos ? "+" : ""}{idx.change24hPct.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Sovereign Equities */}
          <div className="p-3 rounded border" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-2 flex items-center justify-between" style={{ color: "var(--ag-muted)" }}>
              <span>SOVEREIGN ASSET UNIVERSE</span>
              <span className="text-[9px] font-mono opacity-70">TOP CONSTITUENTS</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ color: "var(--ag-muted)" }} className="border-b" >
                    <th className="text-left py-1 font-medium">Symbol</th>
                    <th className="text-left py-1 font-medium">Name / Sector</th>
                    <th className="text-right py-1 font-medium">Price</th>
                    <th className="text-right py-1 font-medium">24h</th>
                  </tr>
                </thead>
                <tbody>
                  {deskData.topSovereignAssets.map((asset) => {
                    const isPos = asset.changePct >= 0;
                    return (
                      <tr key={asset.symbol} className="border-b" style={{ borderColor: "var(--ag-border)" }}>
                        <td className="py-1.5 font-mono font-bold" style={{ color: "var(--ag-accent, #6366f1)" }}>
                          {asset.symbol}
                        </td>
                        <td className="py-1.5">
                          <div className="font-medium text-xs">{asset.name}</div>
                          <div className="text-[9px]" style={{ color: "var(--ag-muted)" }}>{asset.sector}</div>
                        </td>
                        <td className="py-1.5 text-right font-mono font-semibold">
                          {asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{" "}
                          <span className="text-[9px] opacity-70">{asset.currency}</span>
                        </td>
                        <td
                          className="py-1.5 text-right font-mono font-bold text-xs"
                          style={{ color: isPos ? "var(--ag-success, #22c55e)" : "var(--ag-danger, #ef4444)" }}
                        >
                          {isPos ? "+" : ""}{asset.changePct.toFixed(2)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Regulatory Body & Real-Time Filings Feed */}
        <div className="p-3 rounded border flex flex-col gap-3" style={{ borderColor: "var(--ag-border)", background: "var(--ag-card-bg, #0d1117)" }}>
          <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--ag-border)" }}>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
                REGULATORY DISCLOSURES & FILINGS
              </div>
              <div className="text-xs font-semibold mt-0.5 flex items-center gap-1.5">
                <span>{deskData.regulatoryBody.name}</span>
                <span className="text-[10px] text-muted">({deskData.regulatoryBody.disclosureFeedName})</span>
              </div>
            </div>
            <a
              href={deskData.regulatoryBody.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] px-2 py-0.5 rounded border hover:underline font-mono"
              style={{ borderColor: "var(--ag-border)", color: "var(--ag-accent, #6366f1)" }}
            >
              PORTAL ↗
            </a>
          </div>

          <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[360px] pr-1">
            {deskData.recentDisclosures.map((disc) => {
              const badge = getDisclosureBadge(disc.disclosureType);
              return (
                <div
                  key={disc.id}
                  className="p-2.5 rounded border transition-all hover:border-indigo-500/50"
                  style={{ borderColor: "var(--ag-border)", background: "rgba(255, 255, 255, 0.015)" }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-xs" style={{ color: "var(--ag-accent, #6366f1)" }}>
                        {disc.companyCode}
                      </span>
                      <span className="text-[10px] font-medium opacity-80 truncate max-w-[150px]">
                        {disc.companyTitle}
                      </span>
                    </div>
                    <span
                      className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold"
                      style={{ background: badge.bg, color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="font-semibold text-xs leading-snug mb-1">{disc.title}</div>
                  <div className="text-[10px] leading-relaxed line-clamp-2" style={{ color: "var(--ag-muted)" }}>
                    {disc.summary}
                  </div>
                  <div className="mt-1.5 text-[9px] font-mono text-muted opacity-60">
                    {new Date(disc.publishDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} • ID: {disc.id}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
