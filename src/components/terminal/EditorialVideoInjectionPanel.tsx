"use client";

import React, { useEffect, useState } from "react";
import { subscribeTerminalSync } from "@/lib/terminal/syncChannel";
import { useIDEStore } from "@/stores/useIDEStore";
import { CUSTOMER_VIDEO_GALLERY } from "@/lib/media/omnichannelCatalog";

interface DeskPushClip {
  clipId: string;
  eventId: string;
  title: string;
  mediaUrl: string;
  publishedAt: string;
  deskAuthor?: string;
}

export default function EditorialVideoInjectionPanel() {
  const activeArcId = useIDEStore((s) => s.activeArcId);
  const activeGeoEvent = useIDEStore((s) => s.activeGeoEvent);
  const activeEventLabel = activeGeoEvent?.id || activeArcId || "strait_of_hormuz";
  const popoutToNativeWindow = useIDEStore((s) => s.popoutToNativeWindow);
  const [incomingClip, setIncomingClip] = useState<DeskPushClip | null>(null);

  useEffect(() => {
    return subscribeTerminalSync((msg) => {
      if (msg.type === "EDITORIAL_VIDEO_PUSH") {
        setIncomingClip({
          clipId: msg.clipId,
          eventId: msg.eventId,
          title: msg.title,
          mediaUrl: msg.mediaUrl,
          publishedAt: msg.publishedAt,
          deskAuthor: msg.deskAuthor,
        });
      }
    });
  }, []);

  const fallbackClips = CUSTOMER_VIDEO_GALLERY.slice(0, 4);

  return (
    <div className="flex flex-col h-full bg-[#070b14] text-slate-100 font-mono text-xs overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-[#0b1120]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="font-bold text-amber-300 text-[11px]">
            NUR DESK EDITORIAL &amp; VIDEO INJECTION
          </span>
        </div>
        <button
          type="button"
          onClick={() => popoutToNativeWindow("warroom-editorial")}
          className="px-2 py-1 rounded border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 text-[10px]"
        >
          ↗ POPOUT
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {incomingClip ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-amber-300">
              <span>INCOMING DESK BRIEF · {incomingClip.eventId}</span>
              <span>{incomingClip.publishedAt}</span>
            </div>
            <div className="font-bold text-white text-sm">{incomingClip.title}</div>
            <div className="text-[10px] text-slate-300">
              Source: {incomingClip.deskAuthor || "NUR Central Geo-Finance Desk"}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-3 space-y-1">
            <div className="text-[10px] text-cyan-300 uppercase">
              Active Event Sync: {activeEventLabel}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Listening on <code className="text-slate-200">EDITORIAL_VIDEO_PUSH</code>. When NUR central desk publishes a briefing or social clip for this theater, it auto-opens here alongside your multi-monitor setup.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">
            Related NUR Broadcast &amp; Research Queue
          </div>
          {fallbackClips.map((clip) => (
            <div
              key={clip.id}
              className="rounded-lg border border-slate-800 bg-[#0b1220] p-2.5 space-y-1"
            >
              <div className="flex items-center justify-between text-[9px] text-slate-400">
                <span>
                  {clip.region} · {clip.language} · {clip.topic}
                </span>
                <span>{clip.durationLabel}</span>
              </div>
              <div className="font-semibold text-white text-[11px]">{clip.title}</div>
              <div className="text-[10px] text-slate-400 line-clamp-2">{clip.summary}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-3 py-1.5 border-t border-slate-800 bg-[#05080f] text-[9px] text-slate-500">
        Editorial &amp; AI Briefing Feed (EU AI Act Art. 50) — Informational Only.
      </div>
    </div>
  );
}
