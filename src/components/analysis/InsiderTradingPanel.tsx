"use client";

import React, { useState, useMemo } from "react";

export interface InsiderTradingPanelProps {
  className?: string;
}

type ViewTab = "filings" | "clusters" | "sector";

interface InsiderFiling {
  date: string;
  insiderName: string;
  title: string;
  ticker: string;
  transType: "BUY" | "SELL";
  shares: number;
  price: number;
  value: number;
  sector: string;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const INSIDERS: { name: string; title: string }[] = [
  { name: "Jensen Huang", title: "CEO" }, { name: "Satya Nadella", title: "CEO" },
  { name: "Tim Cook", title: "CEO" }, { name: "Jamie Dimon", title: "CEO" },
  { name: "Lisa Su", title: "CEO" }, { name: "Mark Zuckerberg", title: "CEO" },
  { name: "Andy Jassy", title: "CEO" }, { name: "Mary Barra", title: "CEO" },
  { name: "Ruth Porat", title: "CFO" }, { name: "Amy Hood", title: "CFO" },
  { name: "Luca Maestri", title: "CFO" }, { name: "Colette Kress", title: "CFO" },
  { name: "Brian Moynihan", title: "CEO" }, { name: "David Solomon", title: "CEO" },
  { name: "James Gorman", title: "Chairman" }, { name: "Arvind Krishna", title: "CEO" },
];

const TICKERS_INFO: { symbol: string; sector: string; price: number }[] = [
  { symbol: "NVDA", sector: "Tech", price: 145 }, { symbol: "MSFT", sector: "Tech", price: 420 },
  { symbol: "AAPL", sector: "Tech", price: 195 }, { symbol: "JPM", sector: "Finance", price: 198 },
  { symbol: "AMD", sector: "Tech", price: 160 }, { symbol: "META", sector: "Tech", price: 520 },
  { symbol: "AMZN", sector: "Consumer", price: 186 }, { symbol: "GM", sector: "Industrial", price: 42 },
  { symbol: "GOOGL", sector: "Tech", price: 165 }, { symbol: "BAC", sector: "Finance", price: 38 },
  { symbol: "GS", sector: "Finance", price: 410 }, { symbol: "IBM", sector: "Tech", price: 185 },
];

function generateFilings(): InsiderFiling[] {
  const filings: InsiderFiling[] = [];
  for (let i = 0; i < 60; i++) {
    const ins = INSIDERS[Math.floor(seeded(i * 11 + 1) * INSIDERS.length)];
    const tick = TICKERS_INFO[Math.floor(seeded(i * 13 + 3) * TICKERS_INFO.length)];
    const isBuy = seeded(i * 17 + 7) > 0.55;
    const shares = Math.floor(1000 + seeded(i * 19 + 9) * 49000);
    const priceVar = tick.price * (1 + (seeded(i * 23 + 11) - 0.5) * 0.1);
    const d = Math.floor(1 + seeded(i * 29) * 27);
    const m = Math.floor(1 + seeded(i * 31) * 11);
    filings.push({
      date: `2024-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      insiderName: ins.name,
      title: ins.title,
      ticker: tick.symbol,
      transType: isBuy ? "BUY" : "SELL",
      shares,
      price: Math.round(priceVar * 100) / 100,
      value: Math.round(shares * priceVar),
      sector: tick.sector,
    });
  }
  return filings.sort((a, b) => b.date.localeCompare(a.date));
}

interface ClusterBuy {
  ticker: string;
  insiders: string[];
  totalValue: number;
  dateRange: string;
}

function detectClusters(filings: InsiderFiling[]): ClusterBuy[] {
  const buysByTicker: Record<string, InsiderFiling[]> = {};
  filings.filter((f) => f.transType === "BUY").forEach((f) => {
    if (!buysByTicker[f.ticker]) buysByTicker[f.ticker] = [];
    buysByTicker[f.ticker].push(f);
  });

  return Object.entries(buysByTicker)
    .filter(([, buys]) => {
      const uniqueInsiders = new Set(buys.map((b) => b.insiderName));
      return uniqueInsiders.size >= 2;
    })
    .map(([ticker, buys]) => {
      const uniqueInsiders = [...new Set(buys.map((b) => b.insiderName))];
      const dates = buys.map((b) => b.date).sort();
      return {
        ticker,
        insiders: uniqueInsiders,
        totalValue: buys.reduce((s, b) => s + b.value, 0),
        dateRange: `${dates[0]} - ${dates[dates.length - 1]}`,
      };
    })
    .sort((a, b) => b.totalValue - a.totalValue);
}

interface SectorSummary {
  sector: string;
  buys: number;
  sells: number;
  netValue: number;
  sentiment: "BULLISH" | "BEARISH" | "NEUTRAL";
}

function sectorSummary(filings: InsiderFiling[]): SectorSummary[] {
  const map: Record<string, { buys: number; sells: number; buyVal: number; sellVal: number }> = {};
  filings.forEach((f) => {
    if (!map[f.sector]) map[f.sector] = { buys: 0, sells: 0, buyVal: 0, sellVal: 0 };
    if (f.transType === "BUY") { map[f.sector].buys++; map[f.sector].buyVal += f.value; }
    else { map[f.sector].sells++; map[f.sector].sellVal += f.value; }
  });

  return Object.entries(map).map(([sector, d]) => {
    const netValue = d.buyVal - d.sellVal;
    let sentiment: "BULLISH" | "BEARISH" | "NEUTRAL" = "NEUTRAL";
    if (d.buys > d.sells * 1.5) sentiment = "BULLISH";
    else if (d.sells > d.buys * 1.5) sentiment = "BEARISH";
    return { sector, buys: d.buys, sells: d.sells, netValue, sentiment };
  }).sort((a, b) => b.netValue - a.netValue);
}

function formatValue(v: number): string {
  if (Math.abs(v) >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (Math.abs(v) >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${v.toFixed(0)}`;
}

export default function InsiderTradingPanel({ className = "" }: InsiderTradingPanelProps) {
  const [tab, setTab] = useState<ViewTab>("filings");

  const filings = useMemo(() => generateFilings(), []);
  const clusters = useMemo(() => detectClusters(filings), [filings]);
  const sectors = useMemo(() => sectorSummary(filings), [filings]);

  const totalBuys = filings.filter((f) => f.transType === "BUY").length;
  const totalSells = filings.filter((f) => f.transType === "SELL").length;

  const tabs: ViewTab[] = ["filings", "clusters", "sector"];

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm tracking-wider">INSIDER TRADING</span>
          <span className="text-slate-500 text-[10px]">SEC Form 4</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[10px]">
            <span className="text-green-400 font-bold">{totalBuys} Buys</span>
            <span className="text-slate-600">|</span>
            <span className="text-red-400 font-bold">{totalSells} Sells</span>
          </div>
          <div className="flex items-center gap-0.5 bg-slate-900/60 rounded-lg p-0.5">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition uppercase ${
                  tab === t ? "bg-blue-500/20 text-blue-400 border border-blue-500/40" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-2 overflow-auto">
        {tab === "filings" && (
          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left p-1 text-slate-500">Date</th>
                <th className="text-left p-1 text-slate-500">Insider</th>
                <th className="text-left p-1 text-slate-500">Title</th>
                <th className="text-left p-1 text-slate-500">Ticker</th>
                <th className="text-center p-1 text-slate-500">Type</th>
                <th className="text-right p-1 text-slate-500">Shares</th>
                <th className="text-right p-1 text-slate-500">Price</th>
                <th className="text-right p-1 text-slate-500">Value</th>
              </tr>
            </thead>
            <tbody>
              {filings.map((f, i) => (
                <tr key={i} className="border-b border-slate-800/30 hover:bg-slate-800/20">
                  <td className="p-1 text-slate-400">{f.date}</td>
                  <td className="p-1 text-white font-bold">{f.insiderName}</td>
                  <td className="p-1 text-slate-400">{f.title}</td>
                  <td className="p-1 text-cyan-400 font-bold">{f.ticker}</td>
                  <td className={`p-1 text-center font-bold ${f.transType === "BUY" ? "text-green-400" : "text-red-400"}`}>{f.transType}</td>
                  <td className="p-1 text-right text-slate-300">{f.shares.toLocaleString()}</td>
                  <td className="p-1 text-right text-slate-300">${f.price.toFixed(2)}</td>
                  <td className="p-1 text-right text-slate-200 font-bold">{formatValue(f.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "clusters" && (
          <div className="space-y-3">
            <div className="text-[10px] text-yellow-400 font-bold mb-2">
              CLUSTER BUYS: Multiple insiders buying the same stock
            </div>
            {clusters.length === 0 && (
              <div className="text-slate-500 text-center py-8">No cluster buys detected in current period</div>
            )}
            {clusters.map((c, i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-900/50 border border-emerald-500/20">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold text-sm">{c.ticker}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">
                      {c.insiders.length} INSIDERS
                    </span>
                  </div>
                  <span className="text-white font-bold">{formatValue(c.totalValue)}</span>
                </div>
                <div className="text-[10px] text-slate-400 mb-1">{c.dateRange}</div>
                <div className="flex flex-wrap gap-1">
                  {c.insiders.map((name) => (
                    <span key={name} className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] text-slate-300">{name}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "sector" && (
          <div className="space-y-2">
            {sectors.map((s) => (
              <div key={s.sector} className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/40">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-white font-bold text-[11px]">{s.sector}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    s.sentiment === "BULLISH" ? "bg-green-500/20 text-green-400" :
                    s.sentiment === "BEARISH" ? "bg-red-500/20 text-red-400" :
                    "bg-slate-700/40 text-slate-400"
                  }`}>
                    {s.sentiment}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-[10px]">
                  <span className="text-green-400">{s.buys} buys</span>
                  <span className="text-red-400">{s.sells} sells</span>
                  <span className={s.netValue >= 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                    Net: {formatValue(s.netValue)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden flex">
                  <div className="bg-green-500 h-full" style={{ width: `${(s.buys / (s.buys + s.sells)) * 100}%` }} />
                  <div className="bg-red-500 h-full flex-1" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
