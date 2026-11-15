"use client";

import React, { useState, useMemo } from "react";

export interface EarningsCalendarPanelProps {
  className?: string;
}

export interface EarningsEntry {
  ticker: string;
  name: string;
  date: string;
  time: "BMO" | "AMC";
  epsEstimate: number;
  epsActual: number | null;
  revEstimate: number;
  revActual: number | null;
  sector: string;
  marketCap: "mega" | "large" | "mid" | "small";
  history: { quarter: string; estimate: number; actual: number }[];
}

const MOCK_EARNINGS: EarningsEntry[] = [
  { ticker: "AAPL", name: "Apple Inc.", date: "2026-11-20", time: "AMC", epsEstimate: 2.35, epsActual: null, revEstimate: 95.2e9, revActual: null, sector: "Technology", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 1.43, actual: 1.46 }, { quarter: "Q2'26", estimate: 1.58, actual: 1.53 }, { quarter: "Q1'26", estimate: 2.10, actual: 2.18 }, { quarter: "Q4'25", estimate: 2.36, actual: 2.40 }] },
  { ticker: "MSFT", name: "Microsoft Corp.", date: "2026-11-18", time: "AMC", epsEstimate: 3.10, epsActual: 3.25, revEstimate: 65.1e9, revActual: 66.2e9, sector: "Technology", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 2.82, actual: 2.94 }, { quarter: "Q2'26", estimate: 2.93, actual: 2.99 }, { quarter: "Q1'26", estimate: 3.22, actual: 3.30 }, { quarter: "Q4'25", estimate: 2.78, actual: 2.93 }] },
  { ticker: "GOOGL", name: "Alphabet Inc.", date: "2026-11-19", time: "AMC", epsEstimate: 1.85, epsActual: 1.92, revEstimate: 88.3e9, revActual: 89.1e9, sector: "Technology", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 1.84, actual: 1.89 }, { quarter: "Q2'26", estimate: 1.91, actual: 1.95 }, { quarter: "Q1'26", estimate: 1.73, actual: 1.78 }, { quarter: "Q4'25", estimate: 1.64, actual: 1.72 }] },
  { ticker: "AMZN", name: "Amazon.com Inc.", date: "2026-11-21", time: "AMC", epsEstimate: 1.14, epsActual: null, revEstimate: 158.4e9, revActual: null, sector: "Technology", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 0.98, actual: 1.12 }, { quarter: "Q2'26", estimate: 1.03, actual: 1.09 }, { quarter: "Q1'26", estimate: 0.83, actual: 0.98 }, { quarter: "Q4'25", estimate: 1.00, actual: 1.00 }] },
  { ticker: "NVDA", name: "NVIDIA Corp.", date: "2026-11-22", time: "AMC", epsEstimate: 0.82, epsActual: null, revEstimate: 38.1e9, revActual: null, sector: "Technology", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 0.74, actual: 0.81 }, { quarter: "Q2'26", estimate: 0.68, actual: 0.78 }, { quarter: "Q1'26", estimate: 0.59, actual: 0.65 }, { quarter: "Q4'25", estimate: 0.52, actual: 0.57 }] },
  { ticker: "META", name: "Meta Platforms", date: "2026-11-17", time: "AMC", epsEstimate: 5.25, epsActual: 5.31, revEstimate: 40.1e9, revActual: 40.5e9, sector: "Technology", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 4.71, actual: 4.88 }, { quarter: "Q2'26", estimate: 4.73, actual: 4.71 }, { quarter: "Q1'26", estimate: 4.32, actual: 4.39 }, { quarter: "Q4'25", estimate: 5.46, actual: 5.33 }] },
  { ticker: "JPM", name: "JPMorgan Chase", date: "2026-11-15", time: "BMO", epsEstimate: 4.01, epsActual: 4.33, revEstimate: 42.5e9, revActual: 43.1e9, sector: "Financials", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 3.96, actual: 4.12 }, { quarter: "Q2'26", estimate: 4.11, actual: 4.37 }, { quarter: "Q1'26", estimate: 4.63, actual: 4.69 }, { quarter: "Q4'25", estimate: 3.32, actual: 3.97 }] },
  { ticker: "UNH", name: "UnitedHealth Group", date: "2026-11-16", time: "BMO", epsEstimate: 6.72, epsActual: 6.80, revEstimate: 98.7e9, revActual: 99.2e9, sector: "Health Care", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 6.73, actual: 6.80 }, { quarter: "Q2'26", estimate: 6.52, actual: 6.65 }, { quarter: "Q1'26", estimate: 6.91, actual: 7.02 }, { quarter: "Q4'25", estimate: 6.16, actual: 6.32 }] },
  { ticker: "XOM", name: "Exxon Mobil", date: "2026-11-18", time: "BMO", epsEstimate: 2.15, epsActual: 2.02, revEstimate: 87.6e9, revActual: 85.9e9, sector: "Energy", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 2.38, actual: 2.14 }, { quarter: "Q2'26", estimate: 2.01, actual: 1.94 }, { quarter: "Q1'26", estimate: 2.06, actual: 2.12 }, { quarter: "Q4'25", estimate: 2.48, actual: 2.12 }] },
  { ticker: "TSLA", name: "Tesla Inc.", date: "2026-11-19", time: "AMC", epsEstimate: 0.58, epsActual: 0.72, revEstimate: 25.3e9, revActual: 25.8e9, sector: "Consumer Discretionary", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 0.52, actual: 0.58 }, { quarter: "Q2'26", estimate: 0.49, actual: 0.52 }, { quarter: "Q1'26", estimate: 0.45, actual: 0.45 }, { quarter: "Q4'25", estimate: 0.73, actual: 0.71 }] },
  { ticker: "WMT", name: "Walmart Inc.", date: "2026-11-20", time: "BMO", epsEstimate: 1.51, epsActual: null, revEstimate: 168.0e9, revActual: null, sector: "Consumer Staples", marketCap: "mega", history: [{ quarter: "Q3'26", estimate: 1.47, actual: 1.53 }, { quarter: "Q2'26", estimate: 1.63, actual: 1.65 }, { quarter: "Q1'26", estimate: 1.52, actual: 1.56 }, { quarter: "Q4'25", estimate: 1.56, actual: 1.61 }] },
  { ticker: "BAC", name: "Bank of America", date: "2026-11-15", time: "BMO", epsEstimate: 0.81, epsActual: 0.90, revEstimate: 25.2e9, revActual: 25.5e9, sector: "Financials", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 0.82, actual: 0.83 }, { quarter: "Q2'26", estimate: 0.84, actual: 0.88 }, { quarter: "Q1'26", estimate: 0.76, actual: 0.82 }, { quarter: "Q4'25", estimate: 0.70, actual: 0.73 }] },
  { ticker: "PFE", name: "Pfizer Inc.", date: "2026-11-16", time: "BMO", epsEstimate: 0.62, epsActual: 0.59, revEstimate: 14.9e9, revActual: 14.7e9, sector: "Health Care", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 0.60, actual: 0.56 }, { quarter: "Q2'26", estimate: 0.46, actual: 0.45 }, { quarter: "Q1'26", estimate: 0.55, actual: 0.55 }, { quarter: "Q4'25", estimate: 0.63, actual: 0.63 }] },
  { ticker: "HD", name: "Home Depot", date: "2026-11-21", time: "BMO", epsEstimate: 3.65, epsActual: null, revEstimate: 39.1e9, revActual: null, sector: "Consumer Discretionary", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 3.67, actual: 3.78 }, { quarter: "Q2'26", estimate: 4.45, actual: 4.60 }, { quarter: "Q1'26", estimate: 3.68, actual: 3.63 }, { quarter: "Q4'25", estimate: 2.77, actual: 2.82 }] },
  { ticker: "DIS", name: "Walt Disney Co.", date: "2026-11-17", time: "AMC", epsEstimate: 1.22, epsActual: 1.30, revEstimate: 22.4e9, revActual: 22.8e9, sector: "Communication Services", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 1.19, actual: 1.21 }, { quarter: "Q2'26", estimate: 1.10, actual: 1.21 }, { quarter: "Q1'26", estimate: 1.76, actual: 1.76 }, { quarter: "Q4'25", estimate: 1.22, actual: 1.14 }] },
  { ticker: "COP", name: "ConocoPhillips", date: "2026-11-22", time: "BMO", epsEstimate: 1.78, epsActual: null, revEstimate: 14.1e9, revActual: null, sector: "Energy", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 1.82, actual: 1.78 }, { quarter: "Q2'26", estimate: 1.98, actual: 1.72 }, { quarter: "Q1'26", estimate: 2.04, actual: 1.98 }, { quarter: "Q4'25", estimate: 2.16, actual: 2.09 }] },
  { ticker: "NFLX", name: "Netflix Inc.", date: "2026-11-18", time: "AMC", epsEstimate: 5.12, epsActual: 5.40, revEstimate: 10.1e9, revActual: 10.3e9, sector: "Communication Services", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 5.12, actual: 5.40 }, { quarter: "Q2'26", estimate: 4.74, actual: 4.88 }, { quarter: "Q1'26", estimate: 5.28, actual: 5.28 }, { quarter: "Q4'25", estimate: 4.21, actual: 4.27 }] },
  { ticker: "INTC", name: "Intel Corp.", date: "2026-11-19", time: "AMC", epsEstimate: 0.21, epsActual: 0.17, revEstimate: 13.0e9, revActual: 12.8e9, sector: "Technology", marketCap: "mid", history: [{ quarter: "Q3'26", estimate: 0.20, actual: 0.17 }, { quarter: "Q2'26", estimate: 0.10, actual: 0.02 }, { quarter: "Q1'26", estimate: 0.13, actual: 0.18 }, { quarter: "Q4'25", estimate: 0.12, actual: 0.12 }] },
  { ticker: "GS", name: "Goldman Sachs", date: "2026-11-15", time: "BMO", epsEstimate: 8.25, epsActual: 8.62, revEstimate: 12.9e9, revActual: 13.4e9, sector: "Financials", marketCap: "large", history: [{ quarter: "Q3'26", estimate: 6.89, actual: 8.62 }, { quarter: "Q2'26", estimate: 8.34, actual: 8.62 }, { quarter: "Q1'26", estimate: 8.56, actual: 14.12 }, { quarter: "Q4'25", estimate: 5.48, actual: 11.32 }] },
  { ticker: "ABNB", name: "Airbnb Inc.", date: "2026-11-21", time: "AMC", epsEstimate: 2.14, epsActual: null, revEstimate: 3.7e9, revActual: null, sector: "Consumer Discretionary", marketCap: "mid", history: [{ quarter: "Q3'26", estimate: 2.01, actual: 2.13 }, { quarter: "Q2'26", estimate: 0.68, actual: 0.86 }, { quarter: "Q1'26", estimate: 0.23, actual: 0.41 }, { quarter: "Q4'25", estimate: 0.76, actual: 0.73 }] },
];

const SECTORS = ["All", ...Array.from(new Set(MOCK_EARNINGS.map((e) => e.sector)))];
const MARKET_CAPS = ["All", "mega", "large", "mid", "small"];

function getSurpriseColor(entry: EarningsEntry): string {
  if (entry.epsActual === null) return "#6b7280";
  const diff = entry.epsActual - entry.epsEstimate;
  if (diff > 0.01) return "#22c55e";
  if (diff < -0.01) return "#ef4444";
  return "#6b7280";
}

function getSurpriseLabel(entry: EarningsEntry): string {
  if (entry.epsActual === null) return "Pending";
  const diff = entry.epsActual - entry.epsEstimate;
  if (diff > 0.01) return "Beat";
  if (diff < -0.01) return "Miss";
  return "In-Line";
}

function formatRevenue(val: number): string {
  if (val >= 1e12) return `$${(val / 1e12).toFixed(1)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
  return `$${val.toFixed(0)}`;
}

function getWeekDates(baseDate: Date): Date[] {
  const monday = new Date(baseDate);
  const day = monday.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  monday.setDate(monday.getDate() + diff);
  const dates: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function dateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

export default function EarningsCalendarPanel({ className }: EarningsCalendarPanelProps) {
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [selectedEntry, setSelectedEntry] = useState<EarningsEntry | null>(null);
  const [sectorFilter, setSectorFilter] = useState("All");
  const [capFilter, setCapFilter] = useState("All");
  const [weekOffset, setWeekOffset] = useState(0);

  const filtered = useMemo(() => {
    return MOCK_EARNINGS.filter((e) => {
      if (sectorFilter !== "All" && e.sector !== sectorFilter) return false;
      if (capFilter !== "All" && e.marketCap !== capFilter) return false;
      return true;
    });
  }, [sectorFilter, capFilter]);

  const baseDate = useMemo(() => {
    const d = new Date("2026-11-16");
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekDates = useMemo(() => getWeekDates(baseDate), [baseDate]);

  const calendarData = useMemo(() => {
    const map = new Map<string, EarningsEntry[]>();
    for (const d of weekDates) {
      map.set(dateStr(d), []);
    }
    for (const e of filtered) {
      const key = e.date;
      if (map.has(key)) {
        map.get(key)!.push(e);
      }
    }
    return map;
  }, [filtered, weekDates]);

  const upcomingList = useMemo(() => {
    return [...filtered].sort((a, b) => a.date.localeCompare(b.date));
  }, [filtered]);

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-gray-200 text-sm ${className ?? ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-[#00d4ff] font-semibold text-xs tracking-wide">EARNINGS CALENDAR</span>
          <button
            onClick={() => setViewMode(viewMode === "calendar" ? "list" : "calendar")}
            className="px-2 py-0.5 text-[10px] rounded border border-gray-700 hover:border-[#00d4ff] transition-colors"
          >
            {viewMode === "calendar" ? "List" : "Calendar"}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="bg-[#12151c] border border-gray-700 rounded px-1.5 py-0.5 text-[10px]"
          >
            {SECTORS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={capFilter}
            onChange={(e) => setCapFilter(e.target.value)}
            className="bg-[#12151c] border border-gray-700 rounded px-1.5 py-0.5 text-[10px]"
          >
            {MARKET_CAPS.map((c) => (
              <option key={c} value={c}>{c === "All" ? "All Caps" : c.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 min-h-0 overflow-auto">
        {viewMode === "calendar" ? (
          <div className="p-2">
            {/* Week navigation */}
            <div className="flex items-center justify-between mb-2">
              <button onClick={() => setWeekOffset((p) => p - 1)} className="text-gray-400 hover:text-white text-xs px-2 py-1">&#9664; Prev</button>
              <span className="text-[10px] text-gray-400">
                {dateStr(weekDates[0])} — {dateStr(weekDates[4])}
              </span>
              <button onClick={() => setWeekOffset((p) => p + 1)} className="text-gray-400 hover:text-white text-xs px-2 py-1">Next &#9654;</button>
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-5 gap-1">
              {weekDates.map((d, i) => {
                const key = dateStr(d);
                const entries = calendarData.get(key) ?? [];
                return (
                  <div key={key} className="bg-[#12151c] rounded border border-gray-800 min-h-[120px]">
                    <div className="px-2 py-1 border-b border-gray-800 text-[10px] text-gray-400">
                      {dayNames[i]} {d.getDate()}
                    </div>
                    <div className="p-1 space-y-0.5">
                      {entries.map((e) => (
                        <button
                          key={e.ticker}
                          onClick={() => setSelectedEntry(e)}
                          className="w-full text-left px-1.5 py-1 rounded hover:bg-[#1a1e2a] transition-colors"
                        >
                          <div className="flex items-center gap-1">
                            <span className="font-mono font-semibold text-[11px]" style={{ color: getSurpriseColor(e) }}>
                              {e.ticker}
                            </span>
                            <span className="text-[9px] text-gray-500">{e.time}</span>
                          </div>
                          <div className="text-[9px] text-gray-500">
                            Est: ${e.epsEstimate.toFixed(2)}
                            {e.epsActual !== null && (
                              <span style={{ color: getSurpriseColor(e) }}> Act: ${e.epsActual.toFixed(2)}</span>
                            )}
                          </div>
                        </button>
                      ))}
                      {entries.length === 0 && (
                        <div className="text-[9px] text-gray-600 text-center py-2">No earnings</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* List view */
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-gray-500 border-b border-gray-800">
                <th className="text-left px-3 py-1.5">Date</th>
                <th className="text-left px-2 py-1.5">Ticker</th>
                <th className="text-left px-2 py-1.5">Name</th>
                <th className="text-center px-2 py-1.5">Time</th>
                <th className="text-right px-2 py-1.5">EPS Est</th>
                <th className="text-right px-2 py-1.5">EPS Act</th>
                <th className="text-right px-2 py-1.5">Rev Est</th>
                <th className="text-right px-2 py-1.5">Rev Act</th>
                <th className="text-center px-2 py-1.5">Result</th>
              </tr>
            </thead>
            <tbody>
              {upcomingList.map((e) => (
                <tr
                  key={e.ticker}
                  className="border-b border-gray-800/50 hover:bg-[#12151c] cursor-pointer transition-colors"
                  onClick={() => setSelectedEntry(e)}
                >
                  <td className="px-3 py-1.5 text-gray-400 font-mono">{e.date}</td>
                  <td className="px-2 py-1.5 font-mono font-semibold" style={{ color: getSurpriseColor(e) }}>{e.ticker}</td>
                  <td className="px-2 py-1.5 text-gray-300 truncate max-w-[120px]">{e.name}</td>
                  <td className="px-2 py-1.5 text-center text-gray-400">{e.time}</td>
                  <td className="px-2 py-1.5 text-right font-mono">${e.epsEstimate.toFixed(2)}</td>
                  <td className="px-2 py-1.5 text-right font-mono" style={{ color: getSurpriseColor(e) }}>
                    {e.epsActual !== null ? `$${e.epsActual.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono">{formatRevenue(e.revEstimate)}</td>
                  <td className="px-2 py-1.5 text-right font-mono" style={{ color: getSurpriseColor(e) }}>
                    {e.revActual !== null ? formatRevenue(e.revActual) : "—"}
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <span
                      className="px-1.5 py-0.5 rounded text-[9px] font-medium"
                      style={{
                        color: getSurpriseColor(e),
                        backgroundColor: `${getSurpriseColor(e)}15`,
                      }}
                    >
                      {getSurpriseLabel(e)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail panel */}
      {selectedEntry && (
        <div className="border-t border-gray-800 bg-[#12151c] p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="font-mono font-bold text-[#00d4ff]">{selectedEntry.ticker}</span>
              <span className="text-gray-400 text-xs ml-2">{selectedEntry.name}</span>
            </div>
            <button onClick={() => setSelectedEntry(null)} className="text-gray-500 hover:text-white text-xs">Close</button>
          </div>

          {/* Key metrics */}
          <div className="grid grid-cols-4 gap-2 mb-2">
            <div className="bg-[#0a0c10] rounded p-2 text-center">
              <div className="text-[9px] text-gray-500">EPS Estimate</div>
              <div className="font-mono text-sm">${selectedEntry.epsEstimate.toFixed(2)}</div>
            </div>
            <div className="bg-[#0a0c10] rounded p-2 text-center">
              <div className="text-[9px] text-gray-500">EPS Actual</div>
              <div className="font-mono text-sm" style={{ color: getSurpriseColor(selectedEntry) }}>
                {selectedEntry.epsActual !== null ? `$${selectedEntry.epsActual.toFixed(2)}` : "—"}
              </div>
            </div>
            <div className="bg-[#0a0c10] rounded p-2 text-center">
              <div className="text-[9px] text-gray-500">Rev Estimate</div>
              <div className="font-mono text-sm">{formatRevenue(selectedEntry.revEstimate)}</div>
            </div>
            <div className="bg-[#0a0c10] rounded p-2 text-center">
              <div className="text-[9px] text-gray-500">Rev Actual</div>
              <div className="font-mono text-sm" style={{ color: getSurpriseColor(selectedEntry) }}>
                {selectedEntry.revActual !== null ? formatRevenue(selectedEntry.revActual) : "—"}
              </div>
            </div>
          </div>

          {/* Earnings surprise history */}
          <div className="text-[9px] text-gray-500 mb-1">EPS Surprise History</div>
          <div className="flex items-end gap-1 h-16">
            {selectedEntry.history.map((h) => {
              const surprise = h.actual - h.estimate;
              const pct = h.estimate !== 0 ? (surprise / Math.abs(h.estimate)) * 100 : 0;
              const barHeight = Math.min(Math.abs(pct) * 2, 100);
              const color = surprise > 0 ? "#22c55e" : surprise < 0 ? "#ef4444" : "#6b7280";
              return (
                <div key={h.quarter} className="flex-1 flex flex-col items-center">
                  <div className="text-[8px] font-mono mb-0.5" style={{ color }}>
                    {pct > 0 ? "+" : ""}{pct.toFixed(1)}%
                  </div>
                  <div
                    className="w-full rounded-t"
                    style={{
                      height: `${barHeight}%`,
                      backgroundColor: color,
                      opacity: 0.7,
                    }}
                  />
                  <div className="text-[8px] text-gray-600 mt-0.5">{h.quarter}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
