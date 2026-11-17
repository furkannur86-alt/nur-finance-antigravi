"use client";

import React, { useState, useMemo } from "react";

export interface CurrencyMatrixPanelProps {
  className?: string;
}

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "TRY", "CNY", "AUD"] as const;
type Currency = typeof CURRENCIES[number];

interface FXRate {
  base: Currency;
  quote: Currency;
  rate: number;
  change24h: number;
  interestRate: number;
}

const BASE_RATES_VS_USD: Record<Currency, number> = {
  USD: 1.0,
  EUR: 0.9180,
  GBP: 0.7910,
  JPY: 154.50,
  CHF: 0.8790,
  TRY: 38.45,
  CNY: 7.245,
  AUD: 1.5320,
};

const INTEREST_RATES: Record<Currency, number> = {
  USD: 4.50,
  EUR: 3.75,
  GBP: 4.75,
  JPY: 0.25,
  CHF: 1.25,
  TRY: 50.00,
  CNY: 3.45,
  AUD: 4.35,
};

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateCrossRates(): FXRate[][] {
  const n = CURRENCIES.length;
  const matrix: FXRate[][] = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const base = CURRENCIES[i];
      const quote = CURRENCIES[j];
      let rate: number;

      if (i === j) {
        rate = 1.0;
      } else {
        const baseUsd = BASE_RATES_VS_USD[base];
        const quoteUsd = BASE_RATES_VS_USD[quote];
        rate = quoteUsd / baseUsd;
      }

      const change24h = i === j ? 0 : Math.round((seeded(i * 100 + j * 7 + 42) - 0.5) * 3 * 100) / 100;

      matrix[i][j] = {
        base,
        quote,
        rate: Math.round(rate * 10000) / 10000,
        change24h,
        interestRate: INTEREST_RATES[base],
      };
    }
  }
  return matrix;
}

function changeColor(v: number): string {
  if (v > 1) return "#16a34a";
  if (v > 0.3) return "#22c55e";
  if (v > 0) return "#4ade80";
  if (v === 0) return "#1e293b";
  if (v > -0.3) return "#fca5a5";
  if (v > -1) return "#ef4444";
  return "#dc2626";
}

function formatRate(rate: number): string {
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 10) return rate.toFixed(3);
  return rate.toFixed(4);
}

export default function CurrencyMatrixPanel({ className = "" }: CurrencyMatrixPanelProps) {
  const [showCarry, setShowCarry] = useState(false);
  const [highlighted, setHighlighted] = useState<{ row: number; col: number } | null>(null);

  const crossRates = useMemo(() => generateCrossRates(), []);

  return (
    <div className={`flex flex-col h-full bg-[#0a0c10] text-slate-200 font-mono text-xs ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/60 bg-[#0d1017] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm tracking-wider">FX CROSS-RATE MATRIX</span>
          <span className="text-slate-500 text-[10px]">{CURRENCIES.length}x{CURRENCIES.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCarry((v) => !v)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
              showCarry
                ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            CARRY TRADE
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-2">
        {!showCarry ? (
          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr>
                <th className="p-1.5 text-slate-500 text-left bg-[#0d1017] sticky left-0 z-10">BASE \ QUOTE</th>
                {CURRENCIES.map((c) => (
                  <th key={c} className="p-1.5 text-center text-slate-400 font-bold">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {crossRates.map((row, i) => (
                <tr key={CURRENCIES[i]}>
                  <td className="p-1.5 text-cyan-400 font-bold bg-[#0d1017] sticky left-0 z-10">{CURRENCIES[i]}</td>
                  {row.map((cell, j) => {
                    const isHighlighted = highlighted?.row === i || highlighted?.col === j;
                    const isDiagonal = i === j;
                    return (
                      <td
                        key={j}
                        className="p-1.5 text-center transition-all"
                        style={{
                          backgroundColor: isDiagonal ? "#0f172a" : isHighlighted ? "rgba(56,189,248,0.08)" : "transparent",
                          cursor: isDiagonal ? "default" : "pointer",
                        }}
                        onMouseEnter={() => setHighlighted({ row: i, col: j })}
                        onMouseLeave={() => setHighlighted(null)}
                      >
                        {isDiagonal ? (
                          <span className="text-slate-600">—</span>
                        ) : (
                          <div>
                            <div className="text-white font-bold">{formatRate(cell.rate)}</div>
                            <div style={{ color: changeColor(cell.change24h), fontSize: 9 }}>
                              {cell.change24h >= 0 ? "+" : ""}{cell.change24h.toFixed(2)}%
                            </div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div>
            <div className="text-[10px] text-yellow-400 font-bold mb-2 tracking-wider">
              CARRY TRADE INDICATOR (Interest Rate Differential)
            </div>
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr>
                  <th className="p-1.5 text-slate-500 text-left">Long (Fund)</th>
                  <th className="p-1.5 text-slate-500 text-left">Short (Borrow)</th>
                  <th className="p-1.5 text-right text-slate-500">Long Rate</th>
                  <th className="p-1.5 text-right text-slate-500">Short Rate</th>
                  <th className="p-1.5 text-right text-slate-500">Carry (bps)</th>
                  <th className="p-1.5 text-right text-slate-500">Signal</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const pairs: { long: Currency; short: Currency; carry: number }[] = [];
                  for (let i = 0; i < CURRENCIES.length; i++) {
                    for (let j = 0; j < CURRENCIES.length; j++) {
                      if (i === j) continue;
                      const carry = (INTEREST_RATES[CURRENCIES[i]] - INTEREST_RATES[CURRENCIES[j]]) * 100;
                      if (carry > 0) pairs.push({ long: CURRENCIES[i], short: CURRENCIES[j], carry });
                    }
                  }
                  return pairs.sort((a, b) => b.carry - a.carry).slice(0, 15).map((p, i) => (
                    <tr key={i} className="border-b border-slate-800/30 hover:bg-slate-800/20">
                      <td className="p-1.5 text-green-400 font-bold">{p.long}</td>
                      <td className="p-1.5 text-red-400 font-bold">{p.short}</td>
                      <td className="p-1.5 text-right text-slate-300">{INTEREST_RATES[p.long].toFixed(2)}%</td>
                      <td className="p-1.5 text-right text-slate-300">{INTEREST_RATES[p.short].toFixed(2)}%</td>
                      <td className="p-1.5 text-right text-yellow-400 font-bold">+{p.carry.toFixed(0)}</td>
                      <td className="p-1.5 text-right">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          p.carry >= 3000 ? "bg-green-500/20 text-green-400" :
                          p.carry >= 1000 ? "bg-yellow-500/20 text-yellow-400" :
                          "bg-slate-700/40 text-slate-400"
                        }`}>
                          {p.carry >= 3000 ? "STRONG" : p.carry >= 1000 ? "MODERATE" : "WEAK"}
                        </span>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-3 py-1.5 border-t border-slate-800/60 bg-[#0d1017] shrink-0">
        <div className="flex items-center gap-2 text-[9px] text-slate-500">
          <span>Source: TCMB EVDS (TRY) + Mock</span>
        </div>
        <div className="flex items-center gap-1 text-[9px]">
          <span className="text-slate-500">24h Chg:</span>
          {[
            { bg: "#dc2626", label: "-1%" },
            { bg: "#ef4444", label: "-0.3%" },
            { bg: "#1e293b", label: "0" },
            { bg: "#22c55e", label: "+0.3%" },
            { bg: "#16a34a", label: "+1%" },
          ].map((c) => (
            <div key={c.label} className="flex items-center gap-0.5">
              <div className="w-3 h-2 rounded-sm" style={{ backgroundColor: c.bg }} />
              <span className="text-slate-500">{c.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
