"use client";
import React from "react";

export interface TradingDeskAnchorSlot {
  anchorId: string;
  anchorName: string;
  role: string;
  isSpeaking: boolean;
  avatarUrl?: string;
  signatureStyle: string;
}

export interface TradingDeskOverlayProps {
  sessionTitle: string;
  anchors: TradingDeskAnchorSlot[];
  tickerItems?: { symbol: string; price: number; change: number }[];
  breakingBanner?: string;
  isLive?: boolean;
  className?: string;
}

export default function TradingDeskOverlay({
  sessionTitle,
  anchors,
  tickerItems = [],
  breakingBanner,
  isLive = true,
  className = "",
}: TradingDeskOverlayProps) {
  const speaker = anchors.find((a) => a.isSpeaking) ?? anchors[0];
  const others = anchors.filter((a) => a !== speaker).slice(0, 4);

  return (
    <div
      className={`relative flex flex-col bg-[#0a0c10] text-white overflow-hidden select-none ${className}`}
      style={{ minHeight: 480 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#12151c] border-b border-[#1e2330]">
        <div className="flex items-center gap-3">
          <span className="inline-block w-3 h-3 rounded-full bg-[#00d4ff] animate-pulse" />
          <span className="text-[#00d4ff] font-bold text-sm tracking-wide">
            NUR FINANCE
          </span>
          {isLive && (
            <span className="px-2 py-0.5 bg-red-600 rounded text-[11px] font-bold tracking-wider animate-pulse">
              LIVE
            </span>
          )}
        </div>
        <span className="text-sm font-bold text-[#e8eaf0] truncate max-w-[50%]">
          {sessionTitle}
        </span>
      </div>

      {/* Main Content Grid */}
      <div className="flex-1 grid grid-rows-[1fr_auto] gap-2 p-2">
        {/* Top: Main speaker */}
        {speaker && (
          <div className="relative flex flex-col items-center justify-center bg-[#12151c] rounded-lg border border-[#1e2330] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#00d4ff]" />
            {speaker.avatarUrl ? (
              <img
                src={speaker.avatarUrl}
                alt={speaker.anchorName}
                className="w-24 h-24 rounded-full object-cover border-2 border-[#00d4ff]"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[#1e2330] flex items-center justify-center text-3xl font-bold text-[#00d4ff]">
                {speaker.anchorName[0]}
              </div>
            )}
            <p className="mt-3 text-lg font-bold text-[#e8eaf0]">
              {speaker.anchorName}
            </p>
            <p className="text-xs text-[#7a8090] max-w-[80%] text-center truncate">
              {speaker.role}
            </p>
            {/* Speaking indicator */}
            <div className="flex gap-1 mt-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-1 bg-[#00d4ff] rounded-full animate-pulse"
                  style={{
                    height: `${8 + (i % 3) * 4}px`,
                    animationDelay: `${i * 100}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Bottom: 4 PIP panels */}
        <div className="grid grid-cols-4 gap-2">
          {others.map((anchor) => (
            <div
              key={anchor.anchorId}
              className="flex flex-col items-center justify-center py-3 bg-[#12151c] rounded-md border border-[#1e2330]"
            >
              {anchor.avatarUrl ? (
                <img
                  src={anchor.avatarUrl}
                  alt={anchor.anchorName}
                  className="w-12 h-12 rounded-full object-cover border border-[#1e2330]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#1e2330] flex items-center justify-center text-lg font-bold text-[#7a8090]">
                  {anchor.anchorName[0]}
                </div>
              )}
              <p className="mt-1 text-xs font-semibold text-[#e8eaf0] truncate max-w-full px-1">
                {anchor.anchorName}
              </p>
              <p className="text-[10px] text-[#7a8090] truncate max-w-full px-1">
                {anchor.role}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Ticker Bar */}
      {tickerItems.length > 0 && (
        <div className="h-10 bg-[#050709] border-t border-[#1e2330] flex items-center overflow-hidden">
          <div className="flex gap-8 animate-[ticker_30s_linear_infinite] whitespace-nowrap px-4">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={`${item.symbol}-${i}`} className="text-sm">
                <span className="text-[#7a8090] mr-1">{item.symbol}</span>
                <span className="text-[#e8eaf0] font-bold mr-1">
                  {item.price.toFixed(2)}
                </span>
                <span
                  className={`font-semibold ${item.change >= 0 ? "text-[#00c896]" : "text-[#ff4d6a]"}`}
                >
                  {item.change >= 0 ? "▲" : "▼"}
                  {Math.abs(item.change).toFixed(2)}%
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Breaking News Banner */}
      {breakingBanner && (
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 bg-red-600/90 py-3 px-6 flex items-center gap-3 animate-pulse z-10">
          <span className="font-bold text-sm">&#9889; BREAKING</span>
          <span className="text-sm font-semibold">{breakingBanner}</span>
        </div>
      )}
    </div>
  );
}
