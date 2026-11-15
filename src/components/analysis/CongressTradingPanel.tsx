"use client";

import React, { useState, useMemo } from "react";

export interface CongressTradingPanelProps {
  className?: string;
}

export interface CongressTrade {
  id: string;
  date: string;
  disclosed: string;
  member: string;
  party: "D" | "R" | "I";
  chamber: "House" | "Senate";
  ticker: string;
  company: string;
  type: "Purchase" | "Sale" | "Sale (Partial)";
  amountRange: string;
  sector: string;
  isUnusual: boolean;
}

const MOCK_CONGRESS_TRADES: CongressTrade[] = [
  { id: "ct-01", date: "2026-11-01", disclosed: "2026-11-15", member: "Nancy Pelosi", party: "D", chamber: "House", ticker: "NVDA", company: "NVIDIA Corp.", type: "Purchase", amountRange: "$1M - $5M", sector: "Technology", isUnusual: true },
  { id: "ct-02", date: "2026-11-03", disclosed: "2026-11-10", member: "Dan Crenshaw", party: "R", chamber: "House", ticker: "MSFT", company: "Microsoft Corp.", type: "Purchase", amountRange: "$15K - $50K", sector: "Technology", isUnusual: false },
  { id: "ct-03", date: "2026-10-28", disclosed: "2026-11-12", member: "Tommy Tuberville", party: "R", chamber: "Senate", ticker: "TSLA", company: "Tesla Inc.", type: "Purchase", amountRange: "$50K - $100K", sector: "Consumer Discretionary", isUnusual: false },
  { id: "ct-04", date: "2026-11-05", disclosed: "2026-11-14", member: "Mark Green", party: "R", chamber: "House", ticker: "RTX", company: "RTX Corp.", type: "Purchase", amountRange: "$100K - $250K", sector: "Industrials", isUnusual: true },
  { id: "ct-05", date: "2026-10-30", disclosed: "2026-11-13", member: "Josh Gottheimer", party: "D", chamber: "House", ticker: "GOOGL", company: "Alphabet Inc.", type: "Sale (Partial)", amountRange: "$50K - $100K", sector: "Technology", isUnusual: false },
  { id: "ct-06", date: "2026-11-02", disclosed: "2026-11-09", member: "Sheldon Whitehouse", party: "D", chamber: "Senate", ticker: "XOM", company: "Exxon Mobil", type: "Sale", amountRange: "$15K - $50K", sector: "Energy", isUnusual: false },
  { id: "ct-07", date: "2026-10-25", disclosed: "2026-11-08", member: "Ro Khanna", party: "D", chamber: "House", ticker: "AAPL", company: "Apple Inc.", type: "Purchase", amountRange: "$15K - $50K", sector: "Technology", isUnusual: false },
  { id: "ct-08", date: "2026-11-04", disclosed: "2026-11-15", member: "Marjorie Taylor Greene", party: "R", chamber: "House", ticker: "LMT", company: "Lockheed Martin", type: "Purchase", amountRange: "$15K - $50K", sector: "Industrials", isUnusual: true },
  { id: "ct-09", date: "2026-10-29", disclosed: "2026-11-11", member: "Gary Peters", party: "D", chamber: "Senate", ticker: "F", company: "Ford Motor Co.", type: "Purchase", amountRange: "$1K - $15K", sector: "Consumer Discretionary", isUnusual: false },
  { id: "ct-10", date: "2026-11-06", disclosed: "2026-11-14", member: "Michael McCaul", party: "R", chamber: "House", ticker: "PANW", company: "Palo Alto Networks", type: "Purchase", amountRange: "$50K - $100K", sector: "Technology", isUnusual: true },
  { id: "ct-11", date: "2026-11-01", disclosed: "2026-11-13", member: "Jon Ossoff", party: "D", chamber: "Senate", ticker: "AMZN", company: "Amazon.com Inc.", type: "Sale (Partial)", amountRange: "$100K - $250K", sector: "Technology", isUnusual: false },
  { id: "ct-12", date: "2026-10-27", disclosed: "2026-11-10", member: "Pat Fallon", party: "R", chamber: "House", ticker: "META", company: "Meta Platforms", type: "Purchase", amountRange: "$15K - $50K", sector: "Technology", isUnusual: false },
  { id: "ct-13", date: "2026-11-03", disclosed: "2026-11-12", member: "Dianne Feinstein", party: "D", chamber: "Senate", ticker: "ALNY", company: "Alnylam Pharma", type: "Sale", amountRange: "$250K - $500K", sector: "Health Care", isUnusual: true },
  { id: "ct-14", date: "2026-10-31", disclosed: "2026-11-14", member: "Kevin Hern", party: "R", chamber: "House", ticker: "CVX", company: "Chevron Corp.", type: "Purchase", amountRange: "$50K - $100K", sector: "Energy", isUnusual: false },
  { id: "ct-15", date: "2026-11-07", disclosed: "2026-11-15", member: "Brian Higgins", party: "D", chamber: "House", ticker: "JPM", company: "JPMorgan Chase", type: "Purchase", amountRange: "$15K - $50K", sector: "Financials", isUnusual: false },
];

const PARTIES = ["All", "D", "R", "I"] as const;
const CHAMBERS = ["All", "House", "Senate"] as const;
const TRADE_TYPES = ["All", "Purchase", "Sale", "Sale (Partial)"] as const;
const SECTORS = ["All", ...Array.from(new Set(MOCK_CONGRESS_TRADES.map((t) => t.sector)))];

function partyColor(p: string): string {
  if (p === "D") return "#3b82f6";
  if (p === "R") return "#ef4444";
  return "#a78bfa";
}

function tradeTypeColor(t: string): string {
  if (t === "Purchase") return "#22c55e";
  return "#ef4444";
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export default function CongressTradingPanel({ className }: CongressTradingPanelProps) {
  const [partyFilter, setPartyFilter] = useState<string>("All");
  const [chamberFilter, setChamberFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showChart, setShowChart] = useState(true);

  const filtered = useMemo(() => {
    return MOCK_CONGRESS_TRADES.filter((t) => {
      if (partyFilter !== "All" && t.party !== partyFilter) return false;
      if (chamberFilter !== "All" && t.chamber !== chamberFilter) return false;
      if (typeFilter !== "All" && t.type !== typeFilter) return false;
      if (sectorFilter !== "All" && t.sector !== sectorFilter) return false;
      if (searchQuery && !t.member.toLowerCase().includes(searchQuery.toLowerCase()) && !t.ticker.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [partyFilter, chamberFilter, typeFilter, sectorFilter, searchQuery]);

  const mostTraded = useMemo(() => {
    const counts = new Map<string, { ticker: string; count: number; buys: number; sells: number }>();
    for (const t of filtered) {
      const existing = counts.get(t.ticker);
      if (existing) {
        existing.count++;
        if (t.type === "Purchase") existing.buys++;
        else existing.sells++;
      } else {
        counts.set(t.ticker, {
          ticker: t.ticker,
          count: 1,
          buys: t.type === "Purchase" ? 1 : 0,
          sells: t.type !== "Purchase" ? 1 : 0,
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [filtered]);

  const maxTrades = Math.max(...mostTraded.map((m) => m.count), 1);

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-gray-200 text-sm ${className ?? ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-[#00d4ff] font-semibold text-xs tracking-wide">CONGRESS TRADING</span>
          <span className="text-[9px] text-gray-500">Source: House/Senate Financial Disclosures</span>
        </div>
        <button
          onClick={() => setShowChart(!showChart)}
          className="px-2 py-0.5 text-[10px] rounded border border-gray-700 hover:border-[#00d4ff] transition-colors"
        >
          {showChart ? "Hide Chart" : "Show Chart"}
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-gray-800/50">
        <input
          type="text"
          placeholder="Search member or ticker..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-[#12151c] border border-gray-700 rounded px-2 py-0.5 text-[10px] w-40 focus:border-[#00d4ff] outline-none"
        />
        <select
          value={partyFilter}
          onChange={(e) => setPartyFilter(e.target.value)}
          className="bg-[#12151c] border border-gray-700 rounded px-1.5 py-0.5 text-[10px]"
        >
          {PARTIES.map((p) => (
            <option key={p} value={p}>{p === "All" ? "All Parties" : p}</option>
          ))}
        </select>
        <select
          value={chamberFilter}
          onChange={(e) => setChamberFilter(e.target.value)}
          className="bg-[#12151c] border border-gray-700 rounded px-1.5 py-0.5 text-[10px]"
        >
          {CHAMBERS.map((c) => (
            <option key={c} value={c}>{c === "All" ? "All Chambers" : c}</option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-[#12151c] border border-gray-700 rounded px-1.5 py-0.5 text-[10px]"
        >
          {TRADE_TYPES.map((t) => (
            <option key={t} value={t}>{t === "All" ? "Buy/Sell" : t}</option>
          ))}
        </select>
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="bg-[#12151c] border border-gray-700 rounded px-1.5 py-0.5 text-[10px]"
        >
          {SECTORS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Most Traded Chart */}
      {showChart && mostTraded.length > 0 && (
        <div className="px-3 py-2 border-b border-gray-800/50">
          <div className="text-[9px] text-gray-500 mb-1">Most Traded by Congress</div>
          <div className="space-y-1">
            {mostTraded.map((m) => (
              <div key={m.ticker} className="flex items-center gap-2">
                <span className="font-mono text-[10px] w-10 text-right text-gray-300">{m.ticker}</span>
                <div className="flex-1 flex h-3 rounded overflow-hidden bg-[#12151c]">
                  {m.buys > 0 && (
                    <div
                      className="h-full bg-[#22c55e]/60"
                      style={{ width: `${(m.buys / maxTrades) * 100}%` }}
                    />
                  )}
                  {m.sells > 0 && (
                    <div
                      className="h-full bg-[#ef4444]/60"
                      style={{ width: `${(m.sells / maxTrades) * 100}%` }}
                    />
                  )}
                </div>
                <span className="text-[9px] text-gray-500 w-6">{m.count}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-1 text-[8px] text-gray-600">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-[#22c55e]/60" /> Buy</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-[#ef4444]/60" /> Sell</span>
          </div>
        </div>
      )}

      {/* Trade table */}
      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full text-[11px]">
          <thead className="sticky top-0 bg-[#0a0c10]">
            <tr className="text-gray-500 border-b border-gray-800">
              <th className="text-left px-3 py-1.5">Trade Date</th>
              <th className="text-left px-2 py-1.5">Member</th>
              <th className="text-center px-2 py-1.5">Party</th>
              <th className="text-left px-2 py-1.5">Chamber</th>
              <th className="text-left px-2 py-1.5">Ticker</th>
              <th className="text-center px-2 py-1.5">Type</th>
              <th className="text-right px-2 py-1.5">Amount</th>
              <th className="text-center px-2 py-1.5">Delay</th>
              <th className="text-center px-2 py-1.5">Flag</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => {
              const delay = daysBetween(t.date, t.disclosed);
              return (
                <tr key={t.id} className="border-b border-gray-800/50 hover:bg-[#12151c] transition-colors">
                  <td className="px-3 py-1.5 font-mono text-gray-400">{t.date}</td>
                  <td className="px-2 py-1.5 text-gray-200 truncate max-w-[140px]">{t.member}</td>
                  <td className="px-2 py-1.5 text-center">
                    <span
                      className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                      style={{ color: partyColor(t.party), backgroundColor: `${partyColor(t.party)}15` }}
                    >
                      {t.party}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-gray-400">{t.chamber}</td>
                  <td className="px-2 py-1.5 font-mono font-semibold text-[#00d4ff]">{t.ticker}</td>
                  <td className="px-2 py-1.5 text-center">
                    <span style={{ color: tradeTypeColor(t.type) }} className="text-[10px]">
                      {t.type}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-right text-gray-300 text-[10px]">{t.amountRange}</td>
                  <td className="px-2 py-1.5 text-center font-mono text-[10px]">
                    <span className={delay > 30 ? "text-yellow-500" : "text-gray-500"}>
                      {delay}d
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    {t.isUnusual && (
                      <span className="text-yellow-500 text-[10px] font-bold" title="Unusual activity — large trade before major event">
                        !!
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-4 text-center text-gray-600">No trades match filters</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary footer */}
      <div className="flex items-center justify-between px-3 py-1.5 border-t border-gray-800 text-[9px] text-gray-500">
        <span>{filtered.length} trades shown</span>
        <span>
          Buys: {filtered.filter((t) => t.type === "Purchase").length} | Sells: {filtered.filter((t) => t.type !== "Purchase").length}
        </span>
        <span>Unusual: {filtered.filter((t) => t.isUnusual).length}</span>
      </div>
    </div>
  );
}
