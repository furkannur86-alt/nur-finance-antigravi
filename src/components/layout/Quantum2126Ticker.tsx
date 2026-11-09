"use client";

import { useEffect, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";

export default function Quantum2126Ticker() {
  const { breakingNewsTicker } = useIDEStore();
  const [clock, setClock] = useState("");

  useEffect(() => {
    const update = () =>
      setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="flex items-center h-[22px] px-3 select-none overflow-hidden shrink-0 relative"
      style={{
        background: "linear-gradient(90deg, #010508 0%, #020a12 50%, #010508 100%)",
        borderBottom: "1px solid rgba(0,212,170,0.12)",
      }}
    >
      <div className="flex items-center gap-1.5 shrink-0 pr-3 border-r" style={{ borderColor: "rgba(0,212,170,0.1)" }}>
        <span
          className="w-1.5 h-1.5 rounded-full animate-pulse"
          style={{ background: "#00d4aa", boxShadow: "0 0 4px rgba(0,212,170,0.8)" }}
        />
        <span className="text-[9px] font-mono font-black tracking-[0.15em]" style={{ color: "#00d4aa" }}>
          LIVE
        </span>
      </div>

      <div className="flex-1 overflow-hidden whitespace-nowrap mx-3">
        <div
          className="inline-flex items-center gap-8 text-[9px] font-mono font-semibold tracking-wider"
          style={{ animation: "ticker-scroll 35s linear infinite" }}
        >
          <span className="text-white font-bold">{breakingNewsTicker}</span>
          <span style={{ color: "#fbbf24" }}>BRENT CRUDE $78.40 +1.8%</span>
          <span style={{ color: "#34d399" }}>S&P 500 5,742.8 +0.85%</span>
          <span style={{ color: "#c4b5fd" }}>EUR/USD 1.0842 -0.12%</span>
          <span style={{ color: "#67e8f9" }}>GOLD $2,341.20 +0.45%</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pl-3 border-l" style={{ borderColor: "rgba(0,212,170,0.1)" }}>
        <span suppressHydrationWarning className="text-[9px] font-mono font-bold" style={{ color: "rgba(0,212,170,0.55)" }}>
          {clock} UTC
        </span>
      </div>

      <style jsx>{`
        @keyframes ticker-scroll {
          0%   { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
