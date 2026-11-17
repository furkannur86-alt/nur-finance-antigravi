"use client";

import React, { useState, useMemo, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CompanyCompsPanelProps {
  className?: string;
}

type SortField = "name" | "marketCap" | "pe" | "evEbitda" | "evRevenue" | "pbv" | "grossMargin" | "ebitdaMargin" | "netMargin" | "revenueGrowth" | "epsGrowth" | "roe" | "debtEquity" | "dividendYield";
type SortDir = "asc" | "desc";

interface CompanyComp {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  pe: number;
  evEbitda: number;
  evRevenue: number;
  pbv: number;
  grossMargin: number;
  ebitdaMargin: number;
  netMargin: number;
  revenueGrowth: number;
  epsGrowth: number;
  roe: number;
  debtEquity: number;
  dividendYield: number;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const SECTORS = ["Technology", "Financials", "Health Care", "Consumer Discretionary", "Industrials", "Energy", "Communication Services"];

const MOCK_COMPS: CompanyComp[] = [
  { ticker: "AAPL", name: "Apple Inc.", sector: "Technology", industry: "Consumer Electronics", marketCap: 3420, pe: 33.2, evEbitda: 26.1, evRevenue: 8.9, pbv: 56.4, grossMargin: 46.2, ebitdaMargin: 35.1, netMargin: 26.3, revenueGrowth: 5.1, epsGrowth: 9.8, roe: 171.9, debtEquity: 1.87, dividendYield: 0.44 },
  { ticker: "MSFT", name: "Microsoft Corp.", sector: "Technology", industry: "Software", marketCap: 3180, pe: 36.4, evEbitda: 27.8, evRevenue: 14.2, pbv: 13.1, grossMargin: 69.4, ebitdaMargin: 52.8, netMargin: 35.6, revenueGrowth: 15.2, epsGrowth: 20.1, roe: 39.2, debtEquity: 0.42, dividendYield: 0.72 },
  { ticker: "NVDA", name: "NVIDIA Corp.", sector: "Technology", industry: "Semiconductors", marketCap: 2890, pe: 58.2, evEbitda: 52.1, evRevenue: 32.4, pbv: 52.8, grossMargin: 74.6, ebitdaMargin: 65.2, netMargin: 55.8, revenueGrowth: 122.4, epsGrowth: 168.2, roe: 115.8, debtEquity: 0.41, dividendYield: 0.02 },
  { ticker: "GOOGL", name: "Alphabet Inc.", sector: "Communication Services", industry: "Internet Services", marketCap: 2140, pe: 24.8, evEbitda: 17.2, evRevenue: 6.8, pbv: 7.2, grossMargin: 57.5, ebitdaMargin: 38.4, netMargin: 25.9, revenueGrowth: 13.6, epsGrowth: 31.4, roe: 31.4, debtEquity: 0.11, dividendYield: 0.45 },
  { ticker: "AMZN", name: "Amazon.com Inc.", sector: "Consumer Discretionary", industry: "E-Commerce", marketCap: 2080, pe: 42.1, evEbitda: 22.4, evRevenue: 3.4, pbv: 8.4, grossMargin: 48.4, ebitdaMargin: 16.2, netMargin: 8.1, revenueGrowth: 12.5, epsGrowth: 52.1, roe: 22.8, debtEquity: 0.58, dividendYield: 0.0 },
  { ticker: "META", name: "Meta Platforms Inc.", sector: "Communication Services", industry: "Social Media", marketCap: 1580, pe: 27.4, evEbitda: 16.8, evRevenue: 9.2, pbv: 9.6, grossMargin: 81.5, ebitdaMargin: 48.2, netMargin: 35.4, revenueGrowth: 22.1, epsGrowth: 58.4, roe: 35.1, debtEquity: 0.32, dividendYield: 0.36 },
  { ticker: "TSM", name: "TSMC", sector: "Technology", industry: "Semiconductors", marketCap: 920, pe: 28.4, evEbitda: 16.2, evRevenue: 12.1, pbv: 7.8, grossMargin: 54.2, ebitdaMargin: 49.8, netMargin: 38.4, revenueGrowth: 26.3, epsGrowth: 32.1, roe: 28.4, debtEquity: 0.24, dividendYield: 1.32 },
  { ticker: "AVGO", name: "Broadcom Inc.", sector: "Technology", industry: "Semiconductors", marketCap: 840, pe: 38.1, evEbitda: 24.2, evRevenue: 18.4, pbv: 12.4, grossMargin: 63.8, ebitdaMargin: 52.4, netMargin: 24.2, revenueGrowth: 44.2, epsGrowth: 27.8, roe: 18.2, debtEquity: 1.64, dividendYield: 1.21 },
  { ticker: "JPM", name: "JPMorgan Chase", sector: "Financials", industry: "Banks", marketCap: 680, pe: 12.4, evEbitda: 0, evRevenue: 4.2, pbv: 2.1, grossMargin: 0, ebitdaMargin: 0, netMargin: 32.4, revenueGrowth: 8.4, epsGrowth: 12.1, roe: 17.2, debtEquity: 1.42, dividendYield: 2.12 },
  { ticker: "UNH", name: "UnitedHealth Group", sector: "Health Care", industry: "Managed Care", marketCap: 520, pe: 18.2, evEbitda: 14.8, evRevenue: 1.4, pbv: 6.8, grossMargin: 24.1, ebitdaMargin: 9.8, netMargin: 6.2, revenueGrowth: 8.8, epsGrowth: 11.4, roe: 25.4, debtEquity: 0.72, dividendYield: 1.42 },
  { ticker: "XOM", name: "Exxon Mobil Corp.", sector: "Energy", industry: "Oil & Gas", marketCap: 480, pe: 14.2, evEbitda: 6.4, evRevenue: 1.4, pbv: 2.1, grossMargin: 32.8, ebitdaMargin: 18.4, netMargin: 10.2, revenueGrowth: -2.4, epsGrowth: -8.2, roe: 16.8, debtEquity: 0.21, dividendYield: 3.42 },
  { ticker: "LLY", name: "Eli Lilly & Co.", sector: "Health Care", industry: "Pharma", marketCap: 720, pe: 72.4, evEbitda: 52.8, evRevenue: 18.2, pbv: 58.4, grossMargin: 80.2, ebitdaMargin: 38.4, netMargin: 18.4, revenueGrowth: 32.1, epsGrowth: 68.4, roe: 58.4, debtEquity: 2.14, dividendYield: 0.62 },
  { ticker: "CAT", name: "Caterpillar Inc.", sector: "Industrials", industry: "Machinery", marketCap: 190, pe: 17.8, evEbitda: 12.4, evRevenue: 2.8, pbv: 8.2, grossMargin: 38.4, ebitdaMargin: 24.2, netMargin: 15.8, revenueGrowth: -4.2, epsGrowth: -2.8, roe: 52.4, debtEquity: 1.92, dividendYield: 1.52 },
  { ticker: "GS", name: "Goldman Sachs", sector: "Financials", industry: "Capital Markets", marketCap: 185, pe: 14.8, evEbitda: 0, evRevenue: 3.8, pbv: 1.6, grossMargin: 0, ebitdaMargin: 0, netMargin: 24.8, revenueGrowth: 12.4, epsGrowth: 28.4, roe: 12.4, debtEquity: 2.84, dividendYield: 2.14 },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function fmtB(v: number): string { return v >= 1000 ? `${(v / 1000).toFixed(1)}T` : `${v.toFixed(0)}B`; }
function fmtPct(v: number): string { return `${v.toFixed(1)}%`; }
function fmtX(v: number): string { return v === 0 ? "N/A" : `${v.toFixed(1)}x`; }

function median(arr: number[]): number {
  const filtered = arr.filter(v => v !== 0);
  if (filtered.length === 0) return 0;
  const sorted = [...filtered].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mean(arr: number[]): number {
  const filtered = arr.filter(v => v !== 0);
  if (filtered.length === 0) return 0;
  return filtered.reduce((s, v) => s + v, 0) / filtered.length;
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function CompanyCompsPanel({ className }: CompanyCompsPanelProps) {
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [sortField, setSortField] = useState<SortField>("marketCap");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedTickers, setSelectedTickers] = useState<Set<string>>(new Set(MOCK_COMPS.map(c => c.ticker)));
  const [highlightTicker, setHighlightTicker] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = MOCK_COMPS;
    if (sectorFilter !== "All") list = list.filter(c => c.sector === sectorFilter);
    list = list.filter(c => selectedTickers.has(c.ticker));
    return [...list].sort((a, b) => {
      const av = a[sortField] as number | string;
      const bv = b[sortField] as number | string;
      if (typeof av === "string") return sortDir === "asc" ? (av as string).localeCompare(bv as string) : (bv as string).localeCompare(av as string);
      return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
  }, [sectorFilter, sortField, sortDir, selectedTickers]);

  const stats = useMemo(() => ({
    pe: { med: median(filtered.map(c => c.pe)), avg: mean(filtered.map(c => c.pe)) },
    evEbitda: { med: median(filtered.map(c => c.evEbitda)), avg: mean(filtered.map(c => c.evEbitda)) },
    evRevenue: { med: median(filtered.map(c => c.evRevenue)), avg: mean(filtered.map(c => c.evRevenue)) },
    grossMargin: { med: median(filtered.map(c => c.grossMargin)), avg: mean(filtered.map(c => c.grossMargin)) },
    ebitdaMargin: { med: median(filtered.map(c => c.ebitdaMargin)), avg: mean(filtered.map(c => c.ebitdaMargin)) },
    netMargin: { med: median(filtered.map(c => c.netMargin)), avg: mean(filtered.map(c => c.netMargin)) },
    revenueGrowth: { med: median(filtered.map(c => c.revenueGrowth)), avg: mean(filtered.map(c => c.revenueGrowth)) },
    roe: { med: median(filtered.map(c => c.roe)), avg: mean(filtered.map(c => c.roe)) },
  }), [filtered]);

  const handleSort = useCallback((field: SortField) => {
    setSortField(prev => {
      if (prev === field) { setSortDir(d => d === "asc" ? "desc" : "asc"); return prev; }
      setSortDir("desc");
      return field;
    });
  }, []);

  const toggleTicker = useCallback((ticker: string) => {
    setSelectedTickers(prev => {
      const next = new Set(prev);
      if (next.has(ticker)) next.delete(ticker); else next.add(ticker);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => setSelectedTickers(new Set(MOCK_COMPS.map(c => c.ticker))), []);
  const selectNone = useCallback(() => setSelectedTickers(new Set()), []);

  const arrow = (f: SortField) => sortField === f ? (sortDir === "asc" ? " ▲" : " ▼") : "";

  const thStyle: React.CSSProperties = { padding: "6px 8px", textAlign: "right", cursor: "pointer", whiteSpace: "nowrap", fontSize: 11, fontWeight: 600, color: "#8b949e", borderBottom: "1px solid #1e2028", userSelect: "none" };
  const tdStyle: React.CSSProperties = { padding: "5px 8px", textAlign: "right", fontSize: 11, fontFamily: "monospace", borderBottom: "1px solid rgba(255,255,255,0.04)" };

  return (
    <div className={className} style={{ background: "#0a0c10", color: "#e6edf3", height: "100%", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid #1e2028", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#00d4aa", letterSpacing: 1 }}>COMPARABLE COMPANIES</span>
        <select
          value={sectorFilter}
          onChange={e => setSectorFilter(e.target.value)}
          style={{ background: "#161b22", color: "#e6edf3", border: "1px solid #30363d", borderRadius: 4, padding: "3px 8px", fontSize: 11 }}
        >
          <option value="All">All Sectors</option>
          {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={selectAll} style={{ background: "transparent", color: "#58a6ff", border: "1px solid #30363d", borderRadius: 4, padding: "2px 8px", fontSize: 10, cursor: "pointer" }}>Select All</button>
        <button onClick={selectNone} style={{ background: "transparent", color: "#f59e0b", border: "1px solid #30363d", borderRadius: 4, padding: "2px 8px", fontSize: 10, cursor: "pointer" }}>Clear</button>
        <span style={{ fontSize: 10, color: "#8b949e", marginLeft: "auto" }}>{filtered.length} companies</span>
      </div>

      {/* Ticker chips */}
      <div style={{ padding: "6px 16px", display: "flex", flexWrap: "wrap", gap: 4, borderBottom: "1px solid #1e2028" }}>
        {MOCK_COMPS.filter(c => sectorFilter === "All" || c.sector === sectorFilter).map(c => (
          <button
            key={c.ticker}
            onClick={() => toggleTicker(c.ticker)}
            style={{
              background: selectedTickers.has(c.ticker) ? "rgba(0,212,170,0.15)" : "transparent",
              color: selectedTickers.has(c.ticker) ? "#00d4aa" : "#484f58",
              border: `1px solid ${selectedTickers.has(c.ticker) ? "#00d4aa" : "#30363d"}`,
              borderRadius: 4, padding: "1px 6px", fontSize: 10, cursor: "pointer",
              fontWeight: selectedTickers.has(c.ticker) ? 600 : 400,
            }}
          >{c.ticker}</button>
        ))}
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1100 }}>
          <thead>
            <tr style={{ position: "sticky", top: 0, background: "#0d1117", zIndex: 2 }}>
              <th style={{ ...thStyle, textAlign: "left", minWidth: 140 }} onClick={() => handleSort("name")}>Company{arrow("name")}</th>
              <th style={{ ...thStyle, minWidth: 70 }} onClick={() => handleSort("marketCap")}>Mkt Cap{arrow("marketCap")}</th>
              <th style={thStyle} onClick={() => handleSort("pe")}>P/E{arrow("pe")}</th>
              <th style={thStyle} onClick={() => handleSort("evEbitda")}>EV/EBITDA{arrow("evEbitda")}</th>
              <th style={thStyle} onClick={() => handleSort("evRevenue")}>EV/Rev{arrow("evRevenue")}</th>
              <th style={thStyle} onClick={() => handleSort("pbv")}>P/BV{arrow("pbv")}</th>
              <th style={thStyle} onClick={() => handleSort("grossMargin")}>Gross M{arrow("grossMargin")}</th>
              <th style={thStyle} onClick={() => handleSort("ebitdaMargin")}>EBITDA M{arrow("ebitdaMargin")}</th>
              <th style={thStyle} onClick={() => handleSort("netMargin")}>Net M{arrow("netMargin")}</th>
              <th style={thStyle} onClick={() => handleSort("revenueGrowth")}>Rev Gw{arrow("revenueGrowth")}</th>
              <th style={thStyle} onClick={() => handleSort("epsGrowth")}>EPS Gw{arrow("epsGrowth")}</th>
              <th style={thStyle} onClick={() => handleSort("roe")}>ROE{arrow("roe")}</th>
              <th style={thStyle} onClick={() => handleSort("debtEquity")}>D/E{arrow("debtEquity")}</th>
              <th style={thStyle} onClick={() => handleSort("dividendYield")}>Div Y{arrow("dividendYield")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr
                key={c.ticker}
                onMouseEnter={() => setHighlightTicker(c.ticker)}
                onMouseLeave={() => setHighlightTicker(null)}
                style={{ background: highlightTicker === c.ticker ? "rgba(0,212,170,0.06)" : "transparent", transition: "background 0.15s" }}
              >
                <td style={{ ...tdStyle, textAlign: "left", fontFamily: "inherit" }}>
                  <span style={{ color: "#58a6ff", fontWeight: 600, marginRight: 6 }}>{c.ticker}</span>
                  <span style={{ color: "#8b949e", fontSize: 10 }}>{c.name}</span>
                </td>
                <td style={tdStyle}>{fmtB(c.marketCap)}</td>
                <td style={tdStyle}>{fmtX(c.pe)}</td>
                <td style={tdStyle}>{fmtX(c.evEbitda)}</td>
                <td style={tdStyle}>{fmtX(c.evRevenue)}</td>
                <td style={tdStyle}>{fmtX(c.pbv)}</td>
                <td style={{ ...tdStyle, color: c.grossMargin >= 50 ? "#3fb950" : "#e6edf3" }}>{fmtPct(c.grossMargin)}</td>
                <td style={{ ...tdStyle, color: c.ebitdaMargin >= 30 ? "#3fb950" : "#e6edf3" }}>{fmtPct(c.ebitdaMargin)}</td>
                <td style={{ ...tdStyle, color: c.netMargin >= 20 ? "#3fb950" : "#e6edf3" }}>{fmtPct(c.netMargin)}</td>
                <td style={{ ...tdStyle, color: c.revenueGrowth >= 15 ? "#3fb950" : c.revenueGrowth < 0 ? "#f85149" : "#e6edf3" }}>{fmtPct(c.revenueGrowth)}</td>
                <td style={{ ...tdStyle, color: c.epsGrowth >= 15 ? "#3fb950" : c.epsGrowth < 0 ? "#f85149" : "#e6edf3" }}>{fmtPct(c.epsGrowth)}</td>
                <td style={tdStyle}>{fmtPct(c.roe)}</td>
                <td style={{ ...tdStyle, color: c.debtEquity > 2 ? "#f85149" : "#e6edf3" }}>{c.debtEquity.toFixed(2)}x</td>
                <td style={tdStyle}>{fmtPct(c.dividendYield)}</td>
              </tr>
            ))}
            {/* Median row */}
            <tr style={{ background: "rgba(0,212,170,0.08)", borderTop: "2px solid #00d4aa" }}>
              <td style={{ ...tdStyle, textAlign: "left", fontWeight: 700, color: "#00d4aa" }}>MEDIAN</td>
              <td style={tdStyle}>—</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtX(stats.pe.med)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtX(stats.evEbitda.med)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtX(stats.evRevenue.med)}</td>
              <td style={tdStyle}>—</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtPct(stats.grossMargin.med)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtPct(stats.ebitdaMargin.med)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtPct(stats.netMargin.med)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtPct(stats.revenueGrowth.med)}</td>
              <td style={tdStyle}>—</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#00d4aa" }}>{fmtPct(stats.roe.med)}</td>
              <td style={tdStyle}>—</td>
              <td style={tdStyle}>—</td>
            </tr>
            {/* Mean row */}
            <tr style={{ background: "rgba(88,166,255,0.06)" }}>
              <td style={{ ...tdStyle, textAlign: "left", fontWeight: 700, color: "#58a6ff" }}>MEAN</td>
              <td style={tdStyle}>—</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtX(stats.pe.avg)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtX(stats.evEbitda.avg)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtX(stats.evRevenue.avg)}</td>
              <td style={tdStyle}>—</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtPct(stats.grossMargin.avg)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtPct(stats.ebitdaMargin.avg)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtPct(stats.netMargin.avg)}</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtPct(stats.revenueGrowth.avg)}</td>
              <td style={tdStyle}>—</td>
              <td style={{ ...tdStyle, fontWeight: 700, color: "#58a6ff" }}>{fmtPct(stats.roe.avg)}</td>
              <td style={tdStyle}>—</td>
              <td style={tdStyle}>—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
