"use client";

import React, { useState, useMemo } from "react";

export interface BacktestResultsPanelProps {
  className?: string;
}

type ViewTab = "equity" | "drawdown" | "trades" | "monthly";

interface Trade {
  date: string;
  direction: "LONG" | "SHORT";
  symbol: string;
  qty: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  holdDays: number;
}

interface MonthlyReturn {
  year: number;
  month: number;
  ret: number;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateEquityCurve(points: number): number[] {
  const eq: number[] = [100000];
  for (let i = 1; i < points; i++) {
    const r = (seeded(i * 7 + 3) - 0.47) * 0.02;
    eq.push(eq[i - 1] * (1 + r));
  }
  return eq;
}

function generateDrawdowns(equity: number[]): number[] {
  let peak = equity[0];
  return equity.map((v) => {
    if (v > peak) peak = v;
    return ((v - peak) / peak) * 100;
  });
}

function generateTrades(): Trade[] {
  const symbols = ["AAPL", "MSFT", "GOOGL", "NVDA", "TSLA", "AMZN", "META", "JPM"];
  const trades: Trade[] = [];
  for (let i = 0; i < 50; i++) {
    const sym = symbols[Math.floor(seeded(i * 13 + 1) * symbols.length)];
    const dir = seeded(i * 17 + 5) > 0.4 ? "LONG" : "SHORT";
    const entry = 100 + seeded(i * 23 + 7) * 400;
    const change = (seeded(i * 31 + 11) - 0.45) * 0.15;
    const exit = dir === "LONG" ? entry * (1 + change) : entry * (1 - change);
    const qty = Math.floor(10 + seeded(i * 37 + 13) * 90);
    const pnl = dir === "LONG" ? (exit - entry) * qty : (entry - exit) * qty;
    const m = (i % 12) + 1;
    const d = Math.floor(1 + seeded(i * 41) * 27);
    trades.push({
      date: `2024-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      direction: dir,
      symbol: sym,
      qty,
      entryPrice: Math.round(entry * 100) / 100,
      exitPrice: Math.round(exit * 100) / 100,
      pnl: Math.round(pnl * 100) / 100,
      holdDays: Math.floor(1 + seeded(i * 43) * 30),
    });
  }
  return trades;
}

function generateMonthly(): MonthlyReturn[] {
  const months: MonthlyReturn[] = [];
  for (let y = 2022; y <= 2024; y++) {
    for (let m = 1; m <= 12; m++) {
      months.push({ year: y, month: m, ret: Math.round((seeded(y * 100 + m * 7) - 0.45) * 12 * 100) / 100 });
    }
  }
  return months;
}

function monthRetColor(r: number): string {
  if (r >= 4) return "#16a34a";
  if (r >= 2) return "#22c55e";
  if (r >= 0) return "#374151";
  if (r >= -2) return "#f87171";
  return "#dc2626";
}

export default function BacktestResultsPanel({ className = "" }: BacktestResultsPanelProps) {
  const [tab, setTab] = useState<ViewTab>("equity");

  const equity = useMemo(() => generateEquityCurve(500), []);
  const drawdowns = useMemo(() => generateDrawdowns(equity), [equity]);
  const trades = useMemo(() => generateTrades(), []);
  const monthly = useMemo(() => generateMonthly(), []);

  const finalEquity = equity[equity.length - 1];
  const totalReturn = ((finalEquity - equity[0]) / equity[0]) * 100;
  const maxDD = Math.min(...drawdowns);
  const winTrades = trades.filter((t) => t.pnl > 0);
  const winRate = (winTrades.length / trades.length) * 100;
  const grossProfit = winTrades.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(trades.filter((t) => t.pnl <= 0).reduce((s, t) => s + t.pnl, 0));
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : Infinity;
  const annualizedReturn = totalReturn / 2;
  const sharpe = 1.42;
  const cagr = annualizedReturn;

  const metrics = [
    { label: "CAGR", value: `${cagr.toFixed(1)}%`, color: cagr >= 0 ? "#22c55e" : "#ef4444" },
    { label: "Sharpe", value: sharpe.toFixed(2), color: sharpe >= 1 ? "#22c55e" : "#f59e0b" },
    { label: "Max DD", value: `${maxDD.toFixed(1)}%`, color: "#ef4444" },
    { label: "Win Rate", value: `${winRate.toFixed(1)}%`, color: winRate >= 50 ? "#22c55e" : "#f59e0b" },
    { label: "P.Factor", value: profitFactor === Infinity ? "∞" : profitFactor.toFixed(2), color: profitFactor >= 1.5 ? "#22c55e" : "#f59e0b" },
    { label: "Trades", value: String(trades.length), color: "#38bdf8" },
  ];

  const W = 780;
  const H = 300;
  const mL = 60;
  const mR = 20;
  const mT = 20;
  const mB = 30;
  const pW = W - mL - mR;
  const pH = H - mT - mB;

  const tabs: ViewTab[] = ["equity", "drawdown", "trades", "monthly"];

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <span className="text-emerald-400 font-bold text-sm tracking-wider">BACKTEST RESULTS</span>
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

      <div className="flex items-center gap-3 px-3 py-1.5 border-b border-slate-800/40 shrink-0 flex-wrap">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center gap-1">
            <span className="text-slate-500 text-[10px]">{m.label}:</span>
            <span className="font-bold text-[11px]" style={{ color: m.color }}>{m.value}</span>
          </div>
        ))}
      </div>

      <div className="flex-1 min-h-0 p-2 overflow-auto">
        {tab === "equity" && (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ minHeight: 200 }}>
            {(() => {
              const eqMin = Math.min(...equity);
              const eqMax = Math.max(...equity);
              const d = equity.map((v, i) => {
                const x = mL + (i / (equity.length - 1)) * pW;
                const y = mT + pH - ((v - eqMin) / (eqMax - eqMin)) * pH;
                return `${i === 0 ? "M" : "L"}${x},${y}`;
              }).join(" ");
              const areaD = d + ` L${mL + pW},${mT + pH} L${mL},${mT + pH} Z`;
              return (
                <>
                  <defs><linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" /><stop offset="100%" stopColor="#22c55e" stopOpacity="0" /></linearGradient></defs>
                  <path d={areaD} fill="url(#eqGrad)" />
                  <path d={d} fill="none" stroke="#22c55e" strokeWidth={1.5} />
                  <line x1={mL} y1={mT + pH} x2={mL + pW} y2={mT + pH} stroke="#334155" />
                  <line x1={mL} y1={mT} x2={mL} y2={mT + pH} stroke="#334155" />
                  <text x={mL - 6} y={mT + 4} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">${(eqMax / 1000).toFixed(0)}K</text>
                  <text x={mL - 6} y={mT + pH} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">${(eqMin / 1000).toFixed(0)}K</text>
                </>
              );
            })()}
          </svg>
        )}

        {tab === "drawdown" && (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ minHeight: 200 }}>
            {(() => {
              const ddMin = Math.min(...drawdowns);
              const d = drawdowns.map((v, i) => {
                const x = mL + (i / (drawdowns.length - 1)) * pW;
                const y = mT - (v / ddMin) * pH;
                return `${i === 0 ? "M" : "L"}${x},${y}`;
              }).join(" ");
              const areaD = d + ` L${mL + pW},${mT} L${mL},${mT} Z`;
              return (
                <>
                  <defs><linearGradient id="ddGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" /><stop offset="100%" stopColor="#ef4444" stopOpacity="0" /></linearGradient></defs>
                  <path d={areaD} fill="url(#ddGrad)" />
                  <path d={d} fill="none" stroke="#ef4444" strokeWidth={1.5} />
                  <line x1={mL} y1={mT} x2={mL + pW} y2={mT} stroke="#334155" strokeDasharray="4,4" />
                  <line x1={mL} y1={mT} x2={mL} y2={mT + pH} stroke="#334155" />
                  <text x={mL - 6} y={mT + 4} textAnchor="end" fill="#64748b" fontSize={9} fontFamily="monospace">0%</text>
                  <text x={mL - 6} y={mT + pH} textAnchor="end" fill="#ef4444" fontSize={9} fontFamily="monospace">{ddMin.toFixed(1)}%</text>
                </>
              );
            })()}
          </svg>
        )}

        {tab === "trades" && (
          <div className="overflow-auto max-h-full">
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left p-1 text-slate-500">Date</th>
                  <th className="text-left p-1 text-slate-500">Dir</th>
                  <th className="text-left p-1 text-slate-500">Symbol</th>
                  <th className="text-right p-1 text-slate-500">Qty</th>
                  <th className="text-right p-1 text-slate-500">Entry</th>
                  <th className="text-right p-1 text-slate-500">Exit</th>
                  <th className="text-right p-1 text-slate-500">P&L</th>
                  <th className="text-right p-1 text-slate-500">Days</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t, i) => (
                  <tr key={i} className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="p-1 text-slate-300">{t.date}</td>
                    <td className={`p-1 font-bold ${t.direction === "LONG" ? "text-green-400" : "text-red-400"}`}>{t.direction}</td>
                    <td className="p-1 text-white font-bold">{t.symbol}</td>
                    <td className="p-1 text-right text-slate-300">{t.qty}</td>
                    <td className="p-1 text-right text-slate-300">${t.entryPrice.toFixed(2)}</td>
                    <td className="p-1 text-right text-slate-300">${t.exitPrice.toFixed(2)}</td>
                    <td className={`p-1 text-right font-bold ${t.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {t.pnl >= 0 ? "+" : ""}${t.pnl.toFixed(2)}
                    </td>
                    <td className="p-1 text-right text-slate-400">{t.holdDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "monthly" && (
          <div className="overflow-auto">
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr>
                  <th className="p-1 text-slate-500 text-left">Year</th>
                  {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m) => (
                    <th key={m} className="p-1 text-slate-500 text-center">{m}</th>
                  ))}
                  <th className="p-1 text-slate-500 text-center">YTD</th>
                </tr>
              </thead>
              <tbody>
                {[2022, 2023, 2024].map((y) => {
                  const yearMonths = monthly.filter((m) => m.year === y);
                  const ytd = yearMonths.reduce((s, m) => s + m.ret, 0);
                  return (
                    <tr key={y} className="border-b border-slate-800/30">
                      <td className="p-1 text-white font-bold">{y}</td>
                      {yearMonths.map((m) => (
                        <td
                          key={m.month}
                          className="p-1 text-center"
                          style={{ backgroundColor: monthRetColor(m.ret) + "60", color: "#fff" }}
                        >
                          {m.ret >= 0 ? "+" : ""}{m.ret.toFixed(1)}
                        </td>
                      ))}
                      <td
                        className="p-1 text-center font-bold"
                        style={{ color: ytd >= 0 ? "#22c55e" : "#ef4444" }}
                      >
                        {ytd >= 0 ? "+" : ""}{ytd.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
