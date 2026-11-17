"use client";

import React, { useState, useMemo } from "react";

export interface ESGScorePanelProps {
  className?: string;
}

interface ESGData {
  ticker: string;
  name: string;
  sector: string;
  environment: number;
  social: number;
  governance: number;
  total: number;
  controversies: string[];
  sdgAlignment: number[];
}

const SDG_LABELS: Record<number, string> = {
  7: "Clean Energy",
  8: "Decent Work",
  9: "Industry/Innovation",
  12: "Responsible Consumption",
  13: "Climate Action",
};

const MOCK_ESG: ESGData[] = [
  { ticker: "MSFT", name: "Microsoft", sector: "Tech", environment: 82, social: 78, governance: 88, total: 83, controversies: [], sdgAlignment: [7, 9, 13] },
  { ticker: "AAPL", name: "Apple", sector: "Tech", environment: 75, social: 72, governance: 85, total: 77, controversies: ["Supply chain labor concerns"], sdgAlignment: [9, 12] },
  { ticker: "GOOGL", name: "Alphabet", sector: "Tech", environment: 78, social: 65, governance: 70, total: 71, controversies: ["Antitrust issues", "Data privacy concerns"], sdgAlignment: [7, 9] },
  { ticker: "NVDA", name: "NVIDIA", sector: "Tech", environment: 70, social: 74, governance: 82, total: 75, controversies: [], sdgAlignment: [9] },
  { ticker: "JPM", name: "JPMorgan", sector: "Finance", environment: 55, social: 68, governance: 80, total: 68, controversies: ["Fossil fuel financing"], sdgAlignment: [8] },
  { ticker: "XOM", name: "ExxonMobil", sector: "Energy", environment: 30, social: 55, governance: 65, total: 50, controversies: ["Climate litigation", "Greenwashing allegations", "Oil spill history"], sdgAlignment: [] },
  { ticker: "TSLA", name: "Tesla", sector: "Consumer", environment: 85, social: 42, governance: 35, total: 54, controversies: ["Board independence", "Labor practices", "CEO governance"], sdgAlignment: [7, 13] },
  { ticker: "JNJ", name: "J&J", sector: "Health", environment: 72, social: 80, governance: 85, total: 79, controversies: ["Talc litigation"], sdgAlignment: [8, 12] },
  { ticker: "PG", name: "P&G", sector: "Staples", environment: 78, social: 82, governance: 86, total: 82, controversies: [], sdgAlignment: [12] },
  { ticker: "UNH", name: "UnitedHealth", sector: "Health", environment: 60, social: 75, governance: 80, total: 72, controversies: [], sdgAlignment: [8] },
];

const SECTOR_AVG: Record<string, { e: number; s: number; g: number }> = {
  Tech: { e: 74, s: 70, g: 78 },
  Finance: { e: 52, s: 65, g: 75 },
  Energy: { e: 35, s: 58, g: 68 },
  Consumer: { e: 65, s: 60, g: 62 },
  Health: { e: 68, s: 76, g: 82 },
  Staples: { e: 72, s: 75, g: 80 },
};

function scoreColor(v: number): string {
  if (v >= 80) return "#16a34a";
  if (v >= 60) return "#22c55e";
  if (v >= 40) return "#f59e0b";
  if (v >= 20) return "#ef4444";
  return "#dc2626";
}

function radarPath(e: number, s: number, g: number, cx: number, cy: number, r: number): string {
  const angles = [-Math.PI / 2, -Math.PI / 2 + (2 * Math.PI / 3), -Math.PI / 2 + (4 * Math.PI / 3)];
  const values = [e / 100, s / 100, g / 100];
  return values.map((v, i) => {
    const x = cx + Math.cos(angles[i]) * r * v;
    const y = cy + Math.sin(angles[i]) * r * v;
    return `${i === 0 ? "M" : "L"}${x},${y}`;
  }).join(" ") + " Z";
}

function radarOutline(cx: number, cy: number, r: number): string {
  const angles = [-Math.PI / 2, -Math.PI / 2 + (2 * Math.PI / 3), -Math.PI / 2 + (4 * Math.PI / 3)];
  return angles.map((a, i) => {
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    return `${i === 0 ? "M" : "L"}${x},${y}`;
  }).join(" ") + " Z";
}

export default function ESGScorePanel({ className = "" }: ESGScorePanelProps) {
  const [selected, setSelected] = useState<string>("MSFT");

  const company = useMemo(() => MOCK_ESG.find((d) => d.ticker === selected) ?? MOCK_ESG[0], [selected]);
  const sectorAvg = SECTOR_AVG[company.sector] ?? { e: 60, s: 60, g: 60 };

  const cx = 90;
  const cy = 90;
  const rMax = 70;

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <span className="text-emerald-400 font-bold text-sm tracking-wider">ESG SCORES</span>
        <div className="flex items-center gap-1 overflow-x-auto">
          {MOCK_ESG.map((d) => (
            <button
              key={d.ticker}
              onClick={() => setSelected(d.ticker)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition whitespace-nowrap ${
                selected === d.ticker
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {d.ticker}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-3">
        <div className="flex flex-wrap gap-4">
          {/* Radar Chart */}
          <div className="shrink-0">
            <svg width={180} height={180} viewBox="0 0 180 180">
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <path key={f} d={radarOutline(cx, cy, rMax * f)} fill="none" stroke="#1e293b" strokeWidth={1} />
              ))}
              {/* Sector average */}
              <path d={radarPath(sectorAvg.e, sectorAvg.s, sectorAvg.g, cx, cy, rMax)} fill="rgba(100,116,139,0.15)" stroke="#64748b" strokeWidth={1} strokeDasharray="4,4" />
              {/* Company */}
              <path d={radarPath(company.environment, company.social, company.governance, cx, cy, rMax)} fill="rgba(34,197,94,0.2)" stroke="#22c55e" strokeWidth={2} />

              <text x={cx} y={cy - rMax - 8} textAnchor="middle" fill="#22c55e" fontSize={10} fontFamily="monospace" fontWeight="bold">E: {company.environment}</text>
              <text x={cx + rMax + 8} y={cy + rMax * 0.6} textAnchor="start" fill="#38bdf8" fontSize={10} fontFamily="monospace" fontWeight="bold">S: {company.social}</text>
              <text x={cx - rMax - 8} y={cy + rMax * 0.6} textAnchor="end" fill="#f59e0b" fontSize={10} fontFamily="monospace" fontWeight="bold">G: {company.governance}</text>
            </svg>
            <div className="flex items-center gap-2 justify-center mt-1 text-[9px]">
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#22c55e] inline-block" /> Company</span>
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#64748b] inline-block border-dashed" /> Sector Avg</span>
            </div>
          </div>

          {/* Score cards */}
          <div className="flex-1 min-w-[200px]">
            <div className="text-white font-bold text-sm mb-1">{company.name} ({company.ticker})</div>
            <div className="text-slate-400 text-[10px] mb-3">{company.sector}</div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: "Environment", score: company.environment, avg: sectorAvg.e },
                { label: "Social", score: company.social, avg: sectorAvg.s },
                { label: "Governance", score: company.governance, avg: sectorAvg.g },
                { label: "Total ESG", score: company.total, avg: Math.round((sectorAvg.e + sectorAvg.s + sectorAvg.g) / 3) },
              ].map((item) => (
                <div key={item.label} className="p-2 rounded-lg bg-slate-900/50 border border-slate-800/40">
                  <div className="text-slate-400 text-[9px] mb-1">{item.label}</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold" style={{ color: scoreColor(item.score) }}>{item.score}</span>
                    <span className="text-[9px] text-slate-500">vs {item.avg} avg</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${item.score}%`, backgroundColor: scoreColor(item.score) }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Controversies */}
            {company.controversies.length > 0 && (
              <div className="mb-3">
                <div className="text-red-400 font-bold text-[10px] mb-1">CONTROVERSIES</div>
                {company.controversies.map((c, i) => (
                  <div key={i} className="flex items-center gap-1.5 py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    <span className="text-[10px] text-slate-300">{c}</span>
                  </div>
                ))}
              </div>
            )}

            {/* SDG Alignment */}
            <div>
              <div className="text-cyan-400 font-bold text-[10px] mb-1">UN SDG ALIGNMENT</div>
              {company.sdgAlignment.length === 0 && (
                <span className="text-[10px] text-slate-500">No SDG alignment identified</span>
              )}
              <div className="flex flex-wrap gap-1">
                {company.sdgAlignment.map((sdg) => (
                  <span key={sdg} className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 text-[9px] font-bold border border-cyan-500/30">
                    SDG {sdg}: {SDG_LABELS[sdg] ?? `Goal ${sdg}`}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Full table */}
        <div className="mt-4">
          <div className="text-slate-500 font-bold text-[10px] mb-1 tracking-wider">FULL UNIVERSE</div>
          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left p-1 text-slate-500">Ticker</th>
                <th className="text-left p-1 text-slate-500">Sector</th>
                <th className="text-center p-1 text-slate-500">E</th>
                <th className="text-center p-1 text-slate-500">S</th>
                <th className="text-center p-1 text-slate-500">G</th>
                <th className="text-center p-1 text-slate-500">Total</th>
                <th className="text-center p-1 text-slate-500">Flags</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_ESG.sort((a, b) => b.total - a.total).map((d) => (
                <tr
                  key={d.ticker}
                  className={`border-b border-slate-800/30 cursor-pointer transition ${
                    selected === d.ticker ? "bg-emerald-500/10" : "hover:bg-slate-800/20"
                  }`}
                  onClick={() => setSelected(d.ticker)}
                >
                  <td className="p-1 text-cyan-400 font-bold">{d.ticker}</td>
                  <td className="p-1 text-slate-400">{d.sector}</td>
                  <td className="p-1 text-center" style={{ color: scoreColor(d.environment) }}>{d.environment}</td>
                  <td className="p-1 text-center" style={{ color: scoreColor(d.social) }}>{d.social}</td>
                  <td className="p-1 text-center" style={{ color: scoreColor(d.governance) }}>{d.governance}</td>
                  <td className="p-1 text-center font-bold" style={{ color: scoreColor(d.total) }}>{d.total}</td>
                  <td className="p-1 text-center">{d.controversies.length > 0 ? <span className="text-red-400">{d.controversies.length}</span> : <span className="text-green-400">-</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
