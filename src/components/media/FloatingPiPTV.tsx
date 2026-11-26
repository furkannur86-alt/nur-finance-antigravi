"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useIDEStore } from "@/stores/useIDEStore";
import { channels } from "@/lib/data/broadcast";

const PIP_VIDEOS: Record<string, string> = {
  "nur-turkey": "/videos/broadcasts/nur-turkey.mp4",
  "nur-global": "/videos/broadcasts/nur-global.mp4",
  "nur-usa": "/videos/broadcasts/nur-usa.mp4",
  "nur-deutsch": "/videos/broadcasts/nur-deutsch.mp4",
};

export default function FloatingPiPTV() {
  const { activeSymbol, executeOmniCommand } = useIDEStore();
  const [minimized, setMinimized] = useState<boolean>(true);
  const [channelId, setChannelId] = useState<string>("nur-turkey");
  const [speaking, setSpeaking] = useState<boolean>(false);

  const currentChannel =
    channels.find((c) => c.id === channelId) ||
    channels.find((c) => c.id === "nur-turkey") ||
    channels[0];

  const speakQuickBrief = async () => {
    if (speaking) return;
    setSpeaking(true);
    try {
      const text =
        channelId === "nur-turkey"
          ? `NUR Finans Türkiye canlı yayınından merhaba. Terminalde incelediğiniz ${activeSymbol} sembolü için kurumsal emir akışı ve Beneish M-Score adli muhasebe göstergeleri pozitif bölgede seyrediyor.`
          : `Live from ${currentChannel.name}. Institutional order flow on ${activeSymbol} remains active with clean forensic balance sheet metrics.`;
      const lang = channelId === "nur-turkey" ? "tr" : channelId === "nur-deutsch" ? "de" : "en-gb";
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang, rate: "+18%" }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.audioBase64) {
          const audio = new Audio(`data:${data.mimeType || "audio/mpeg"};base64,${data.audioBase64}`);
          audio.onended = () => setSpeaking(false);
          audio.onerror = () => setSpeaking(false);
          await audio.play().catch(() => setSpeaking(false));
          return;
        }
      }
      setSpeaking(false);
    } catch {
      setSpeaking(false);
    }
  };

  if (minimized) {
    return (
      <div className="fixed bottom-9 right-4 z-40">
        <button
          onClick={() => setMinimized(false)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#090d18]/95 hover:bg-[#0e1526] border border-red-500/50 shadow-[0_0_25px_rgba(239,68,68,0.35)] text-xs font-mono font-bold text-white transition-all"
          title="Canlı NUR TV Picture-in-Picture (PiP) Penceresini Aç"
        >
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span>📺 NUR TV CANLI (PiP)</span>
          <span className="text-[10px] text-emerald-400">{currentChannel.flag}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-9 right-4 z-40 w-80 sm:w-96 rounded-2xl overflow-hidden bg-[#080c17]/95 backdrop-blur-xl border border-emerald-500/40 shadow-[0_0_35px_rgba(0,0,0,0.85)] flex flex-col">
      {/* Header */}
      <div className="px-3 py-2 bg-black/80 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[11px] font-mono font-bold text-white">
            {currentChannel.flag} {currentChannel.nameLocal}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            href="/tv"
            className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30"
          >
            Full Studio ↗
          </Link>
          <button
            onClick={() => setMinimized(true)}
            className="text-xs font-mono text-slate-400 hover:text-white px-1.5"
            title="Minimize"
          >
            —
          </button>
        </div>
      </div>

      {/* Mini Video Stream */}
      <div className="relative h-44 bg-black overflow-hidden">
        <video
          key={channelId}
          src={PIP_VIDEOS[channelId] || "/videos/broadcasts/nur-turkey.mp4"}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40" />

        {/* Channel Switcher Pills */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          {["nur-turkey", "nur-global", "nur-usa", "nur-deutsch"].map((cid) => {
            const ch = channels.find((c) => c.id === cid);
            if (!ch) return null;
            return (
              <button
                key={cid}
                onClick={() => setChannelId(cid)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                  channelId === cid
                    ? "bg-emerald-500 text-black font-bold border-emerald-400"
                    : "bg-black/70 text-slate-300 border-white/15"
                }`}
              >
                {ch.flag}
              </button>
            );
          })}
        </div>

        {/* Lower-Third Mini Overlay */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-black/85 backdrop-blur-md border border-white/15 rounded-lg px-2.5 py-1.5">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-amber-400 font-bold">
                LIVE FOCUS: ${activeSymbol}
              </span>
              <span className="text-[8px] font-mono text-emerald-400/80 bg-emerald-950/60 px-1 py-0.2 rounded border border-emerald-500/20">
                AI ART.50
              </span>
            </div>
            <div className="text-[10px] text-slate-300">
              {channelId === "nur-global"
                ? "Chief Anchor: Umay Nur"
                : channelId === "nur-turkey"
                ? "Anchor: Defne Aras"
                : channelId === "nur-deutsch"
                ? "Anchor: Elena Richter"
                : "Anchor: Victoria Ashworth"}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={speakQuickBrief}
              className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-[10px]"
            >
              {speaking ? "🔊..." : "🔊 Audio Brief"}
            </button>
            <button
              onClick={() => executeOmniCommand(`DEBATE ${activeSymbol}`)}
              className="px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono text-[10px]"
            >
              ⚖️ Münazara
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

