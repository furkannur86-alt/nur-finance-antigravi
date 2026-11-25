"use client";

import React, { useState } from "react";
import PanelShell from "@/components/ui/PanelShell";
import StatCard from "@/components/ui/StatCard";

interface VideoAsset {
  id: string;
  title: string;
  fileName: string;
  filePath: string;
  format: "16:9 1080p" | "9:16 Vertical";
  resolution: string;
  duration: string;
  sizeMb: number;
  anchor: string;
  voiceEngine: string;
  c2paVerified: boolean;
  topics: string[];
  date: string;
}

const DESKTOP_VIDEOS: VideoAsset[] = [
  {
    id: "vid-1",
    title: "Tech & Mega-Cap Rebound — Executive Trading Office",
    fileName: "NUR_Office_News_Tech_Rebound.mp4",
    filePath: "C:\\Users\\Windows 11\\Desktop\\NUR_Office_News_Tech_Rebound.mp4",
    format: "16:9 1080p",
    resolution: "1920x1080",
    duration: "39.56s",
    sizeMb: 8.45,
    anchor: "Abigail (Frankfurt Lead)",
    voiceEngine: "Microsoft AvaNeural",
    c2paVerified: true,
    topics: ["NVDA +8.2%", "NASDAQ 18,945", "Semiconductor Rebound", "EU AI Act Art. 50"],
    date: "2026-11-24",
  },
  {
    id: "vid-2",
    title: "Federal Reserve & Macro Liquidity — Capital Markets Suite",
    fileName: "NUR_Office_News_Fed_PCE_Inflation.mp4",
    filePath: "C:\\Users\\Windows 11\\Desktop\\NUR_Office_News_Fed_PCE_Inflation.mp4",
    format: "16:9 1080p",
    resolution: "1920x1080",
    duration: "35.12s",
    sizeMb: 5.64,
    anchor: "Albert (Wall Street Senior)",
    voiceEngine: "Microsoft BrianNeural",
    c2paVerified: true,
    topics: ["US 10Y 4.412%", "Core PCE Preview", "DXY 104.85", "Brent Crude $74.80"],
    date: "2026-11-24",
  },
  {
    id: "vid-3",
    title: "5-PIP Trading Desk Lineup — Multilateral Live Simulation",
    fileName: "NUR_Trading_Desk_5PIP_Broadcast.mp4",
    filePath: "C:\\Users\\Windows 11\\Desktop\\NUR_Trading_Desk_5PIP_Broadcast.mp4",
    format: "16:9 1080p",
    resolution: "1920x1080",
    duration: "30.00s",
    sizeMb: 0.25,
    anchor: "Umay Nur, Victoria, Nadia, Maya, Katharina",
    voiceEngine: "Synthesized Institutional Desk",
    c2paVerified: true,
    topics: ["5-Screen Multi-PIP", "Live Equalizer", "C2PA Provenance", "SPX Ticker"],
    date: "2026-11-23",
  },
  {
    id: "vid-4",
    title: "Furkan Nur Sovereign Macro — YouTube Shorts & Reels",
    fileName: "Furkan_Nur_Sovereign_Macro_Shorts.mp4",
    filePath: "C:\\Users\\Windows 11\\Desktop\\Furkan_Nur_Sovereign_Macro_Shorts.mp4",
    format: "9:16 Vertical",
    resolution: "1080x1920",
    duration: "25.00s",
    sizeMb: 0.32,
    anchor: "Furkan Nur Official",
    voiceEngine: "Dynamic Broadcaster",
    c2paVerified: true,
    topics: ["Rotating 3D Sphere", "Yield Curve Inversion", "Macro Regime Shifts"],
    date: "2026-11-23",
  },
  {
    id: "vid-5",
    title: "War-Room Digital Twin Shock Simulator — Strait of Hormuz",
    fileName: "NUR_WarRoom_DigitalTwin_Shock_Sim.mp4",
    filePath: "C:\\Users\\Windows 11\\Desktop\\NUR_WarRoom_DigitalTwin_Shock_Sim.mp4",
    format: "16:9 1080p",
    resolution: "1920x1080",
    duration: "28.00s",
    sizeMb: 0.38,
    anchor: "G29 Digital Twin Radar",
    voiceEngine: "Tactical Defense Telemetry",
    c2paVerified: true,
    topics: ["Hormuz Shock $115", "Depth-3 Propagation", "Safe-Haven Basket"],
    date: "2026-11-23",
  },
  {
    id: "vid-6",
    title: "Live 3D NUR Earth Broadcast Studio — Frankfurt Bureau",
    fileName: "NUR_Live_3D_Broadcast_Studio.mp4",
    filePath: "C:\\Users\\Windows 11\\Desktop\\NUR_Live_3D_Broadcast_Studio.mp4",
    format: "16:9 1080p",
    resolution: "1920x1080",
    duration: "30.00s",
    sizeMb: 5.01,
    anchor: "Greta Vogel",
    voiceEngine: "AvaNeural Multi-lingual",
    c2paVerified: true,
    topics: ["3D Earth Globe", "22 Bloomberg Sparklines", "Institutional Wire"],
    date: "2026-11-22",
  },
];

export default function MediaLibraryPanel() {
  const [selectedVideo, setSelectedVideo] = useState<VideoAsset>(DESKTOP_VIDEOS[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPath = (vid: VideoAsset) => {
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(vid.filePath);
      setCopiedId(vid.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  return (
    <PanelShell
      title="Media & Video Production Library"
      icon="🎬"
      badge="1080p C2PA"
      badgeColor="bg-rose-500/20 text-rose-300 border-rose-500/30"
      subtitle="Rendered Broadcast MP4s & Desktop Video Assets for Sovereign Television"
    >
      <div className="space-y-4">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            title="Desktop Videos"
            value={`${DESKTOP_VIDEOS.length} Masters`}
            change="Ready"
            changeType="positive"
            subtext="Saved to Windows Desktop"
          />
          <StatCard
            title="Max Resolution"
            value="1080p60"
            change="Full HD"
            changeType="neutral"
            subtext="1920x1080 & 1080x1920"
          />
          <StatCard
            title="C2PA Provenance"
            value="100% Signed"
            change="Compliant"
            changeType="positive"
            subtext="EU AI Act Art. 50 Enforced"
          />
          <StatCard
            title="Cloud Pipeline"
            value="HeyGen / Local"
            change="Verified"
            changeType="positive"
            subtext="Dual Zero-Cost Engine"
          />
        </div>

        {/* Video Grid & Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
          {/* Video List */}
          <div className="lg:col-span-2 space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-1">
              Deliverable Master Broadcast Files (C:\Users\Windows 11\Desktop)
            </div>

            <div className="space-y-2">
              {DESKTOP_VIDEOS.map((vid) => {
                const isSelected = selectedVideo.id === vid.id;
                return (
                  <div
                    key={vid.id}
                    onClick={() => setSelectedVideo(vid)}
                    className={`cursor-pointer p-3 rounded-lg border transition-all ${
                      isSelected
                        ? "bg-slate-900 border-rose-500/60 shadow-lg shadow-rose-950/20"
                        : "bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white">
                            {vid.title}
                          </span>
                          <span
                            className={`text-[9px] font-mono font-extrabold px-1.5 py-0.2 rounded border ${
                              vid.format === "9:16 Vertical"
                                ? "bg-amber-950 text-amber-300 border-amber-800"
                                : "bg-blue-950 text-blue-300 border-blue-800"
                            }`}
                          >
                            {vid.format}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 flex items-center gap-3">
                          <span>📁 {vid.fileName}</span>
                          <span>⏱️ {vid.duration}</span>
                          <span>📦 {vid.sizeMb} MB</span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyPath(vid);
                        }}
                        className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition shrink-0"
                      >
                        {copiedId === vid.id ? "✓ Copied!" : "📋 Copy Path"}
                      </button>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {vid.topics.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800 text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inspector Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-4 font-mono text-xs">
            <div className="border-b border-slate-800 pb-2">
              <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">
                Asset Inspector
              </span>
              <h3 className="text-sm font-bold text-white mt-1">
                {selectedVideo.title}
              </h3>
            </div>

            <div className="space-y-2 text-slate-300 text-[11px]">
              <div>
                <span className="text-slate-500">File:</span> {selectedVideo.fileName}
              </div>
              <div>
                <span className="text-slate-500">Resolution:</span> {selectedVideo.resolution}
              </div>
              <div>
                <span className="text-slate-500">Anchor Profile:</span> {selectedVideo.anchor}
              </div>
              <div>
                <span className="text-slate-500">Audio Synthesis:</span> {selectedVideo.voiceEngine}
              </div>
              <div>
                <span className="text-slate-500">Compliance:</span> C2PA Content Credentials Signed
              </div>
              <div>
                <span className="text-slate-500">Local Location:</span>
                <p className="text-[10px] text-slate-400 break-all bg-slate-900 p-1.5 rounded mt-1 border border-slate-800">
                  {selectedVideo.filePath}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <button
                onClick={() => handleCopyPath(selectedVideo)}
                className="w-full py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold transition text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>📋</span>
                <span>{copiedId === selectedVideo.id ? "Path Copied!" : "Copy Local File Path"}</span>
              </button>
              <div className="text-[9px] text-slate-500 text-center">
                Double-click on your Windows Desktop to view in Windows Media Player or VLC.
              </div>
            </div>
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
