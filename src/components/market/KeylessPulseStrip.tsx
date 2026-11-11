"use client";

import { useEffect, useState } from "react";
import type { KeylessGlobalPulse } from "@/lib/market/keyless-feeds";

interface KeylessPulseStripProps {
  locale: string;
}

const STRIP_TITLES: Record<string, string> = {
  en: "LIVE KEYLESS DESK ($0 API)",
  tr: "CANLI KEY'SİZ PİYASA MASASI ($0 API)",
  de: "LIVE-DATENFEED ($0 API)",
  ar: "البيانات الفورية المباشرة",
  ja: "リアルタイム無料データ ($0 API)",
  zh: "零成本实时市场数据 ($0 API)",
  es: "DATOS EN VIVO SIN CLAVE ($0 API)",
};

export function KeylessPulseStrip({ locale }: KeylessPulseStripProps) {
  const [pulse, setPulse] = useState<KeylessGlobalPulse | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/market/keyless")
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (active && payload?.pulse) {
          setPulse(payload.pulse as KeylessGlobalPulse);
        }
      })
      .catch(() => {
        // Silent graceful degradation when offline
      });
    return () => {
      active = false;
    };
  }, []);

  if (!pulse) {
    return (
      <div className="mt-8 max-w-5xl mx-auto px-4 py-2.5 rounded-xl bg-[#0b0e17]/80 border border-[#1b2234] flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00c896] animate-pulse" />
          {STRIP_TITLES[locale] || STRIP_TITLES.en}
        </span>
        <span>Frankfurter • ECB SDMX • World Bank • Binance • Yahoo v8</span>
      </div>
    );
  }

  const btc = pulse.crypto.find((c) => c.symbol === "BTC");
  const eurPerUsd = pulse.fx.rates.EUR || 0.92;
  const eurUsd = (1 / eurPerUsd).toFixed(4);
  const usdTry = (pulse.fx.rates.TRY || 34.35).toFixed(2);
  const ecbEstr = pulse.macro.find((m) => m.id === "ECB_ESTR");

  return (
    <div className="mt-8 max-w-5xl mx-auto px-4 py-3 rounded-xl bg-[#0b0e17]/95 border border-[#1b2234] shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#161c2c] text-[10px] font-mono">
        <span className="flex items-center gap-1.5 text-[#00c896] font-bold">
          <span className="w-2 h-2 rounded-full bg-[#00c896] animate-pulse" />
          {STRIP_TITLES[locale] || STRIP_TITLES.en}
        </span>
        <span className="text-slate-500">
          Latency: {pulse.latencyMs}ms • ECB / World Bank / Binance / Yahoo
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-left font-mono">
        {pulse.indices.map((idx) => {
          const chg = idx.changePct ?? 0;
          return (
            <div key={idx.symbol} className="px-2.5 py-1.5 rounded-lg bg-[#101524] border border-[#1b2438]">
              <div className="text-[10px] text-slate-400 truncate">{idx.name}</div>
              <div className="text-xs font-bold text-white flex items-baseline justify-between gap-1">
                <span>{idx.close.toLocaleString()}</span>
                <span className={chg >= 0 ? "text-[#00c896]" : "text-red-400"}>
                  {chg >= 0 ? "+" : ""}
                  {chg.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}

        {btc && (
          <div className="px-2.5 py-1.5 rounded-lg bg-[#101524] border border-[#1b2438]">
            <div className="text-[10px] text-slate-400">BTC / USD</div>
            <div className="text-xs font-bold text-white flex items-baseline justify-between gap-1">
              <span>${Math.round(btc.priceUsd).toLocaleString()}</span>
              <span className={btc.change24hPct >= 0 ? "text-[#00c896]" : "text-red-400"}>
                {btc.change24hPct >= 0 ? "+" : ""}
                {btc.change24hPct.toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        <div className="px-2.5 py-1.5 rounded-lg bg-[#101524] border border-[#1b2438]">
          <div className="text-[10px] text-slate-400">EUR/USD • USD/TRY</div>
          <div className="text-xs font-bold text-amber-400">
            {eurUsd} / {usdTry}
          </div>
        </div>

        {ecbEstr && (
          <div className="px-2.5 py-1.5 rounded-lg bg-[#101524] border border-[#1b2438]">
            <div className="text-[10px] text-slate-400">ECB €STR Rate</div>
            <div className="text-xs font-bold text-cyan-400">{ecbEstr.value.toFixed(2)}%</div>
          </div>
        )}
      </div>
    </div>
  );
}

