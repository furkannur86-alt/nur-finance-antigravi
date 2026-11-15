"use client";

import React from "react";
import Link from "next/link";

const MOCK_TICKER = [
  { symbol: "AAPL", change: "+2.34%", positive: true },
  { symbol: "MSFT", change: "+1.81%", positive: true },
  { symbol: "BIST100", change: "+0.72%", positive: true },
  { symbol: "DAX", change: "-0.31%", positive: false },
  { symbol: "BTC", change: "+4.21%", positive: true },
  { symbol: "EUR/USD", change: "-0.12%", positive: false },
  { symbol: "GOLD", change: "+0.89%", positive: true },
  { symbol: "NIKKEI", change: "+1.03%", positive: true },
];

const MOCK_MARKETS = [
  { symbol: "AAPL", price: "198.45", change: "+2.34%" },
  { symbol: "NVDA", price: "142.67", change: "+3.12%" },
  { symbol: "TSLA", price: "267.89", change: "-1.45%" },
  { symbol: "THYAO", price: "312.40", change: "+1.87%" },
  { symbol: "GARAN", price: "145.20", change: "+0.93%" },
];

const MOCK_NEWS = [
  "Fed holds rates steady, signals potential cut in Q1 2027",
  "BIST 100 rallies on strong banking sector earnings",
  "ECB minutes reveal debate over pace of rate normalization",
];

interface Props {
  locale?: string;
}

export default function TerminalDemoSection({ locale = "en" }: Props) {
  const isEN = locale === "en";

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-2">
          {isEN ? "Experience the Terminal" : "Terminali Deneyimleyin"}
        </h2>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto">
          {isEN
            ? "Bloomberg-grade financial intelligence, right in your browser. No installation required."
            : "Bloomberg kalitesinde finans istihbaratı, tarayıcınızda. Kurulum gerektirmez."}
        </p>
      </div>

      {/* Terminal Mockup */}
      <div className="rounded-2xl border border-zinc-700/50 bg-zinc-950 overflow-hidden shadow-2xl shadow-black/50">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <span className="text-emerald-400 font-bold text-xs tracking-widest">NUR</span>
            <span className="text-zinc-600 text-xs">FINANCE TERMINAL</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {["Dashboard", "Charts", "News"].map((tab, i) => (
                <span
                  key={tab}
                  className={`px-2.5 py-0.5 rounded text-[10px] ${
                    i === 0
                      ? "bg-emerald-600/20 text-emerald-400"
                      : "text-zinc-500"
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-900/30 text-red-400 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              LIVE
            </span>
          </div>
        </div>

        {/* Ticker Strip */}
        <div className="relative overflow-hidden border-b border-zinc-800 bg-zinc-900/50 py-1.5">
          <div className="flex gap-6 animate-[scroll_20s_linear_infinite] whitespace-nowrap px-4">
            {[...MOCK_TICKER, ...MOCK_TICKER].map((item, i) => (
              <span key={`${item.symbol}-${i}`} className="flex items-center gap-1 text-xs">
                <span className="text-zinc-300 font-mono">{item.symbol}</span>
                <span className={`font-mono ${item.positive ? "text-emerald-400" : "text-red-400"}`}>
                  {item.change}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-800 min-h-[280px]">
          {/* Markets Panel */}
          <div className="bg-zinc-950 p-4">
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Markets</div>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-zinc-600">
                  <th className="text-left pb-1 font-medium">Symbol</th>
                  <th className="text-right pb-1 font-medium">Price</th>
                  <th className="text-right pb-1 font-medium">Change</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_MARKETS.map((m) => (
                  <tr key={m.symbol} className="border-t border-zinc-900">
                    <td className="py-1 text-blue-400 font-mono">{m.symbol}</td>
                    <td className="py-1 text-right text-zinc-300 font-mono">${m.price}</td>
                    <td className={`py-1 text-right font-mono ${m.change.startsWith("+") ? "text-emerald-400" : "text-red-400"}`}>
                      {m.change}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* News Panel */}
          <div className="bg-zinc-950 p-4">
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Breaking News</div>
            <div className="space-y-2">
              {MOCK_NEWS.map((headline, i) => (
                <div key={i} className="flex gap-2 text-xs">
                  <span className="text-emerald-500 mt-0.5 shrink-0">&#9656;</span>
                  <span className="text-zinc-300">{headline}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Portfolio Panel */}
          <div className="bg-zinc-950 p-4">
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Portfolio</div>
            <div className="space-y-2">
              <div>
                <div className="text-zinc-500 text-[10px]">Total Value</div>
                <div className="text-xl font-mono text-zinc-100">$1,247,830.45</div>
              </div>
              <div>
                <div className="text-zinc-500 text-[10px]">Daily P&L</div>
                <div className="text-lg font-mono text-emerald-400">+$12,456.78 (+1.01%)</div>
              </div>
            </div>
          </div>

          {/* Charts Panel */}
          <div className="bg-zinc-950 p-4 flex flex-col justify-center items-center">
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-3">Charts</div>
            <div className="w-full h-20 relative">
              <svg viewBox="0 0 200 60" className="w-full h-full">
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.5"
                  points="0,45 20,42 40,38 60,40 80,30 100,35 120,25 140,28 160,18 180,22 200,15"
                />
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
                <polygon
                  fill="url(#chartGrad)"
                  points="0,45 20,42 40,38 60,40 80,30 100,35 120,25 140,28 160,18 180,22 200,15 200,60 0,60"
                />
              </svg>
            </div>
            <div className="text-[10px] text-zinc-500 mt-2">50+ indicators &bull; Multi-timeframe</div>
          </div>
        </div>

        {/* CTA Bar */}
        <div className="flex items-center justify-center py-4 bg-zinc-900 border-t border-zinc-800">
          <Link
            href="/ide"
            className="px-8 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-600/30"
          >
            {isEN ? "Launch Full Terminal" : "Tam Terminali Aç"}
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
