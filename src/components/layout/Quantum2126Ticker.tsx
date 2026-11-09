"use client";

import { useEffect, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";

interface TickerItem {
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
  spread?: string;
  sparkline: number[]; // 5-point normalized sparkline (0 to 10)
}

const TICKER_ITEMS: TickerItem[] = [
  { symbol: "SPX", price: "5,842.10", change: "+0.84%", isPositive: true, spread: "0.25", sparkline: [2, 4, 3, 7, 9] },
  { symbol: "NDX", price: "20,410.50", change: "+1.12%", isPositive: true, spread: "1.20", sparkline: [1, 3, 5, 6, 8] },
  { symbol: "DAX 40", price: "19,240.80", change: "+0.45%", isPositive: true, spread: "0.80", sparkline: [4, 5, 4, 6, 7] },
  { symbol: "BIST 100", price: "9,140.20", change: "+1.45%", isPositive: true, spread: "0.50", sparkline: [2, 3, 6, 5, 9] },
  { symbol: "BTC/USD", price: "$91,480", change: "+4.82%", isPositive: true, spread: "5.00", sparkline: [1, 4, 3, 8, 10] },
  { symbol: "ETH/USD", price: "$3,180.40", change: "+3.20%", isPositive: true, spread: "0.40", sparkline: [3, 2, 5, 7, 8] },
  { symbol: "EUR/USD", price: "1.0842", change: "-0.18%", isPositive: false, spread: "0.0001", sparkline: [8, 7, 6, 4, 3] },
  { symbol: "USD/TRY", price: "34.285", change: "+0.08%", isPositive: true, spread: "0.005", sparkline: [4, 4, 5, 5, 6] },
  { symbol: "XAU/USD", price: "$2,785.40", change: "+0.62%", isPositive: true, spread: "0.30", sparkline: [5, 4, 6, 7, 9] },
  { symbol: "BRENT", price: "$78.45", change: "+1.40%", isPositive: true, spread: "0.02", sparkline: [2, 5, 4, 6, 8] },
  { symbol: "$NUR (DePIN)", price: "€0.1000", change: "+15.20%", isPositive: true, spread: "0.001", sparkline: [2, 4, 6, 8, 10] },
  { symbol: "US 10Y YIELD", price: "4.442%", change: "+0.03%", isPositive: false, spread: "0.002", sparkline: [3, 5, 4, 6, 7] },
];

function MiniSparkline({ data, isPositive }: { data: number[]; isPositive: boolean }) {
  const strokeColor = isPositive ? "#00c896" : "#ff4d6a";
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * 24;
      const y = 10 - val;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width="24" height="10" className="inline-block overflow-visible shrink-0 ml-1">
      <polyline fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

export default function Quantum2126Ticker() {
  const { breakingNewsTicker } = useIDEStore();
  const [clocks, setClocks] = useState<{ zone: string; time: string }[]>([]);
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const updateTimes = () => {
      const now = new Date();
      setClocks([
        { zone: "UTC", time: now.toLocaleTimeString("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit" }) },
        { zone: "NYC", time: now.toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit" }) },
        { zone: "LDN", time: now.toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" }) },
        { zone: "FRA", time: now.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) },
        { zone: "IST", time: now.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }) },
        { zone: "TYO", time: now.toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit" }) },
      ]);
    };

    updateTimes();
    const interval = setInterval(updateTimes, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const cycle = setInterval(() => {
      setActiveZoneIdx((prev) => (prev + 1) % 6);
    }, 4000);
    return () => clearInterval(cycle);
  }, []);

  const currentClock = clocks[activeZoneIdx] || { zone: "UTC", time: "--:--:--" };

  return (
    <div
      className="flex items-center h-[26px] px-3 select-none overflow-hidden shrink-0 relative z-30 font-mono text-[10px]"
      style={{
        background: "linear-gradient(90deg, #060910 0%, #0a0e17 50%, #060910 100%)",
        borderBottom: "1px solid rgba(0, 212, 170, 0.15)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Live Indicator Badge */}
      <div className="flex items-center gap-1.5 shrink-0 pr-3 border-r border-[#1e2433]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#00c896] animate-pulse shadow-[0_0_6px_#00c896]" />
        <span className="text-[9px] font-black tracking-widest text-[#00c896]">LIVE TICK</span>
      </div>

      {/* Breaking Flash Badge */}
      <div className="flex items-center gap-2 shrink-0 px-3 border-r border-[#1e2433]">
        <span className="px-1.5 py-0.2 rounded bg-[#f5a623]/20 text-[#f5a623] border border-[#f5a623]/40 text-[8.5px] font-bold tracking-wider">
          FLASH
        </span>
        <span className="text-slate-200 font-semibold truncate max-w-[200px] sm:max-w-[280px]">
          {breakingNewsTicker || "NUR DMA Router Active: 18ms Multi-Broker Low-Latency Route Established"}
        </span>
      </div>

      {/* Marquee Streaming Assets */}
      <div className="flex-1 overflow-hidden whitespace-nowrap mx-3 relative">
        <div
          className={`inline-flex items-center gap-6 text-[10px] font-semibold tracking-wide transition-all ${
            isPaused ? "animation-paused" : ""
          }`}
          style={{
            animation: "ticker-scroll 45s linear infinite",
            animationPlayState: isPaused ? "paused" : "running",
          }}
        >
          {TICKER_ITEMS.concat(TICKER_ITEMS).map((item, idx) => {
            const isPos = item.isPositive;
            return (
              <span key={`${item.symbol}-${idx}`} className="inline-flex items-center gap-1.5">
                <span className="text-slate-400 font-bold">{item.symbol}</span>
                <span className="text-white font-medium">{item.price}</span>
                <span className={isPos ? "text-[#00c896] font-bold" : "text-[#ff4d6a] font-bold"}>
                  {item.change}
                </span>
                <MiniSparkline data={item.sparkline} isPositive={isPos} />
                <span className="text-slate-600 ml-1">•</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Rotating World Financial Capitals Clock */}
      <div
        className="flex items-center gap-2 shrink-0 pl-3 border-l border-[#1e2433] cursor-pointer hover:text-white transition-colors"
        onClick={() => setActiveZoneIdx((prev) => (prev + 1) % 6)}
        title="Click to cycle global financial center clocks (UTC, NYC, LDN, FRA, IST, TYO)"
      >
        <span className="text-[9px] font-bold text-cyan-400/80 tracking-wider">
          {currentClock.zone}
        </span>
        <span suppressHydrationWarning className="text-[10px] font-bold text-slate-300">
          {currentClock.time}
        </span>
      </div>

      <style jsx>{`
        @keyframes ticker-scroll {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
}
