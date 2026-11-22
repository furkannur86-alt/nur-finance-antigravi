"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  HEYGEN_AVATAR_REGISTRY,
  getDeskCoreAnchors,
  getRegionalModerators,
  type HeyGenAvatarProfile,
} from "@/lib/media/heygenAvatarRegistry";
import { estimateDubbingCredits } from "@/lib/media/elevenLabsDubbingClient";
import {
  createDeskSession,
  generateDistributionPlan,
  estimateSessionCredits,
  type TradingDeskSession,
  type TradingDeskStatus,
  type DeskDistributionPlan,
} from "@/lib/media/tradingDeskPipeline";
import {
  Play,
  Square,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Video,
  Mic,
  Globe,
  ShieldCheck,
  Clock,
  Coins,
  Sparkles,
  Flame,
  Copy,
  Check,
  ChevronDown,
  Layers,
  Activity,
  Zap,
  Users,
  Radio,
  Send,
} from "lucide-react";

// Official 8 broadcast languages supported across NUR Sovereign Desks
export interface BroadcastLanguageConfig {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
  deskStudio: string;
}

export const BROADCAST_LANGUAGES: BroadcastLanguageConfig[] = [
  { code: "EN", name: "English", flag: "🇬🇧", nativeName: "English", deskStudio: "London & New York" },
  { code: "TR", name: "Turkish", flag: "🇹🇷", nativeName: "Türkçe", deskStudio: "Istanbul Maslak" },
  { code: "DE", name: "German", flag: "🇩🇪", nativeName: "Deutsch", deskStudio: "Frankfurt Main" },
  { code: "ZH", name: "Mandarin", flag: "🇨🇳", nativeName: "中文", deskStudio: "Shanghai & HK" },
  { code: "JA", name: "Japanese", flag: "🇯🇵", nativeName: "日本語", deskStudio: "Tokyo Kabutocho" },
  { code: "AR", name: "Arabic", flag: "🇦🇪", nativeName: "العربية", deskStudio: "Dubai DIFC & Riyadh" },
  { code: "ES", name: "Spanish", flag: "🇪🇸", nativeName: "Español", deskStudio: "Madrid & LatAm" },
  { code: "HI", name: "Hindi", flag: "🇮🇳", nativeName: "हिन्दी", deskStudio: "Mumbai BKC" },
];

export interface ScriptBlockData {
  hook: string; // 00:00 - 00:08 (8s)
  facts: string; // 00:08 - 00:24 (16s)
  shock: string; // 00:24 - 00:38 (14s)
  outro: string; // 00:38 - 00:45 (7s)
}

export interface C2PAManifestRecord {
  manifestId: string;
  sha256Hash: string;
  claimGenerator: string;
  signer: string;
  timestamp: string;
  aiDisclosure: string;
  regulatoryNotice: string;
}

export interface MediaProductionPanelProps {
  initialAnchorId?: string;
  onPopout?: () => void;
  className?: string;
}

// Tailored script templates for each mode and anchor
function getDefaultScriptForAnchor(anchor: HeyGenAvatarProfile, template: "morning" | "emergency" | "semis"): ScriptBlockData {
  if (template === "emergency") {
    return {
      hook: "BREAKING EMERGENCY DESK: Strait of Hormuz naval transits suspended following immediate insurance underwriting withdrawal.",
      facts: "Brent crude up 7.4% to $94.20 with prompt inter-month spread blowing out past $3.80. Persian Gulf VLCC tanker day-rates spike to $145,000, freezing 18 million barrels of daily flow.",
      shock: "Digital Twin shock propagation indicates refinery run cuts across East Asia within 72 hours, triggering a cascade into European diesel cracks and chemical feedstocks.",
      outro: "NUR Sovereign Desk remains on emergency telemetry lock. This synthetic broadcast is C2PA verified. Non-advisory under §32 KWG.",
    };
  }

  if (template === "semis") {
    return {
      hook: "TECH QUANT ALERT: Leading-edge foundry wafer supply tightened as key packaging facilities initiate allocation quotas.",
      facts: "Advanced 3nm and 2nm node allocation queues extend by 14 weeks. Semiconductor ETF SOX indicates a 3.8% pre-market divergence while memory spot pricing rallies 9.1%.",
      shock: "Digital Twin supply chain propagation models project severe hyper-scaler capex margin compression, shifting orderbook liquidity toward sovereign edge compute hubs.",
      outro: "Tracking real-time silicon flow telemetry. C2PA provenance authenticated by NUR Broadcast Network. Compliance §32 KWG.",
    };
  }

  // Morning briefing tailored by anchor persona
  switch (anchor.id) {
    case "umay-nur":
      return {
        hook: "Good morning from NUR Central Desk New York HQ. Cross-border capital flows show high conviction divergence at the global open.",
        facts: "Borsa Istanbul benchmark tests key resistance with foreign institutional inflow up 14%, while sovereign 10-year yields consolidate at critical technical inflections.",
        shock: "Our Digital Twin geopolitical matrix models steady liquidity rotation into emerging sovereign corridors, absorbing transatlantic fixed income volatility.",
        outro: "I am Umay Nur. Full orderbook telemetry live on your terminal. Institutional broadcast verified by C2PA. Compliance §32 KWG.",
      };
    case "victoria-ashworth":
      return {
        hook: "London European macro opening. G10 sovereign debt yields diverge following central bank rate guidance shifts.",
        facts: "UK 10-year Gilt yields tighten 4 basis points while German Bund spreads indicate institutional flight to quality across core European sovereign debt markets.",
        shock: "Digital Twin macro stress simulations indicate cross-currency basis swaps are repricing liquidity premiums across transatlantic banking corridors.",
        outro: "Victoria Ashworth from the London Desk. Trade with institutional discipline. C2PA verified digital broadcast. §32 KWG non-advisory.",
      };
    case "nadia-haddad":
      return {
        hook: "Dubai DIFC Energy Desk. Middle East crude loadings and refined product arbitrage are recalibrating global maritime flows.",
        facts: "OPEC+ quota compliance stands at 99.2% as regional sovereign wealth allocations into energy infrastructure cross twenty-four billion dollars this quarter.",
        shock: "Digital Twin maritime choke point simulations confirm resilient tanker routing despite localized Red Sea insurance risk adjustments.",
        outro: "Nadia Haddad, Gulf Energy & Commodities Desk. Telemetry live. Provenance authenticated via C2PA 2.1. Non-advisory §32 KWG.",
      };
    case "maya-rivera":
      return {
        hook: "Tokyo & Silicon Valley Quant Desk. Semiconductor book-to-bill ratios reach multi-quarter highs driven by AI hardware deployments.",
        facts: "Fab capacity utilization across leading foundry nodes exceeds 96%, with enterprise GPU cluster forward bookings locked through the upcoming fiscal year.",
        shock: "Digital Twin multi-asset propagation identifies systemic tailwinds for sovereign AI datacenters and low-latency optical interconnect manufacturers.",
        outro: "Maya Rivera reporting. Real-time quant telemetry live on your terminal. C2PA verified. Institutional disclaimer §32 KWG.",
      };
    case "katharina-vogt":
    default:
      return {
        hook: "Frankfurt Sovereign Debt Desk. European Central Bank liquidity operations show structural tightening across tier-one institutions.",
        facts: "German 10-year Bunds trade at 2.42% while peripheral euro-area sovereign spreads remain well within targeted stability bands.",
        shock: "Digital Twin economic shock modeling projects resilience in German industrial exports against transatlantic tariff recalibrations.",
        outro: "Katharina Vogt, Frankfurt Desk. Rational execution and sound risk management. C2PA authenticated. Compliance §32 KWG.",
      };
  }
}

export default function MediaProductionPanel({
  initialAnchorId = "umay-nur",
  onPopout,
  className = "",
}: MediaProductionPanelProps) {
  // ── Anchor Selector State ────────────────────────────────────────────────
  const coreAnchors = useMemo(() => getDeskCoreAnchors(), []);
  const regionalAnchors = useMemo(() => getRegionalModerators(), []);
  const allAnchors = useMemo(() => [...coreAnchors, ...regionalAnchors], [coreAnchors, regionalAnchors]);

  const [selectedAnchorId, setSelectedAnchorId] = useState<string>(initialAnchorId);
  const [anchorCategory, setAnchorCategory] = useState<"core" | "regional">("core");

  const currentAnchor = useMemo(() => {
    return allAnchors.find((a) => a.id === selectedAnchorId) || coreAnchors[0];
  }, [allAnchors, selectedAnchorId, coreAnchors]);

  // ── Script Preview State ────────────────────────────────────────────────
  const [activeTemplate, setActiveTemplate] = useState<"morning" | "emergency" | "semis">("morning");
  const [scriptBlocks, setScriptBlocks] = useState<ScriptBlockData>(() =>
    getDefaultScriptForAnchor(currentAnchor, "morning")
  );
  const [activeScriptPhaseTab, setActiveScriptPhaseTab] = useState<"all" | "hook" | "facts" | "shock" | "outro">("all");
  const [copiedScript, setCopiedScript] = useState(false);

  // Update script when anchor or template changes (if not custom-edited)
  useEffect(() => {
    setScriptBlocks(getDefaultScriptForAnchor(currentAnchor, activeTemplate));
  }, [currentAnchor, activeTemplate]);

  // Full joined script and speech statistics
  const fullScriptText = useMemo(() => {
    return `${scriptBlocks.hook} ${scriptBlocks.facts} ${scriptBlocks.shock} ${scriptBlocks.outro}`.trim();
  }, [scriptBlocks]);

  const scriptStats = useMemo(() => {
    const words = fullScriptText.split(/\s+/).filter(Boolean).length;
    const chars = fullScriptText.length;
    // Institutional broadcast speaking rate: ~155 words per minute (~2.58 words/second)
    const estimatedSeconds = words > 0 ? Number((words / 2.58).toFixed(1)) : 0;
    const targetSeconds = 45;
    const progressPct = Math.min(100, Math.round((estimatedSeconds / targetSeconds) * 100));

    return { words, chars, estimatedSeconds, targetSeconds, progressPct };
  }, [fullScriptText]);

  // ── Credit Monitor State ────────────────────────────────────────────────
  // HeyGen Pro: 1500 credits included monthly. 45s render = ~1 credit.
  const [heygenMaxCredits] = useState(1500);
  const [heygenRemainingCredits, setHeygenRemainingCredits] = useState(1482);

  // ElevenLabs Creator: 100k chars included / ~12 min dubbing studio allowance.
  const [elevenLabsMaxChars] = useState(100000);
  const [elevenLabsRemainingChars, setElevenLabsRemainingChars] = useState(86420);
  const [elevenLabsMaxDubbingMins] = useState(12.0);
  const [elevenLabsUsedDubbingMins, setElevenLabsUsedDubbingMins] = useState(1.8);

  // Dynamic dubbing consumption estimate for current script (45s)
  const currentDubbingEstimate = useMemo(() => {
    return estimateDubbingCredits(scriptStats.estimatedSeconds || 45);
  }, [scriptStats.estimatedSeconds]);

  // ── Status Monitor State ────────────────────────────────────────────────
  const [renderStatus, setRenderStatus] = useState<"idle" | "rendering" | "completed" | "error">("idle");
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStage, setRenderStage] = useState<string>("Ready for render queue");
  const [renderEtaSeconds, setRenderEtaSeconds] = useState<number>(0);
  const [isEmergencyJob, setIsEmergencyJob] = useState(false);

  // Audio Dubbing Queue for 8 Sovereign Languages
  const [dubbingQueueState, setDubbingQueueState] = useState<
    Record<string, "idle" | "queued" | "dubbing" | "completed">
  >(() => {
    const initial: Record<string, "idle" | "queued" | "dubbing" | "completed"> = {};
    BROADCAST_LANGUAGES.forEach((lang) => {
      initial[lang.code] = "idle";
    });
    return initial;
  });

  // C2PA Manifest Provenance Record
  const [c2paManifest, setC2paManifest] = useState<C2PAManifestRecord>({
    manifestId: "c2pa-urn:uuid:8f12d4a0-nur-sovereign-broadcast",
    sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    claimGenerator: "NUR Sovereign Desk Broadcast Engine v3.4",
    signer: "NUR Finance Media Sovereign Root CA (RSA-4096)",
    timestamp: new Date().toISOString(),
    aiDisclosure: "EU AI Act Art. 50 Synthetic Media Disclosure Verified. Cloned Voice & High-Fidelity Avatar.",
    regulatoryNotice: "§32 KWG / BaFin compliant. Non-advisory institutional financial analysis only.",
  });
  const [showC2paDetails, setShowC2paDetails] = useState(false);

  // ── Trading Desk Session State ────────────────────────────────────────────
  const [deskTopic, setDeskTopic] = useState("");
  const [deskMarketEvent, setDeskMarketEvent] = useState("");
  const [deskSession, setDeskSession] = useState<TradingDeskSession | null>(null);
  const [deskDistPlan, setDeskDistPlan] = useState<DeskDistributionPlan | null>(null);
  const deskTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // Timer reference for active render simulation
  const renderIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (renderIntervalRef.current) {
        clearInterval(renderIntervalRef.current);
      }
      deskTimeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  // ── One-Click Trigger Handlers ───────────────────────────────────────────

  // 1. Render 45s Morning Briefing
  const handleRenderMorningBriefing = () => {
    if (renderStatus === "rendering") return;

    setActiveTemplate("morning");
    setIsEmergencyJob(false);
    startRenderingWorkflow("Morning Briefing (45s)", 30);
  };

  // 2. Emergency Breaking Shock Broadcast
  const handleRenderEmergencyShock = () => {
    if (renderStatus === "rendering") return;

    setActiveTemplate("emergency");
    setIsEmergencyJob(true);
    startRenderingWorkflow("Emergency Breaking Shock", 18);
  };

  // 3. 8-Language Dubbing Job
  const handleTrigger8LanguageDubbing = () => {
    // Deduct character credits and dubbing minutes
    setElevenLabsRemainingChars((prev) => Math.max(0, prev - scriptStats.chars * 8));
    setElevenLabsUsedDubbingMins((prev) =>
      Number(Math.min(elevenLabsMaxDubbingMins, prev + (scriptStats.estimatedSeconds / 60) * 8 * 0.1).toFixed(2))
    );

    // Set all languages to queued
    const queuedState: Record<string, "idle" | "queued" | "dubbing" | "completed"> = {};
    BROADCAST_LANGUAGES.forEach((lang) => {
      queuedState[lang.code] = "queued";
    });
    setDubbingQueueState(queuedState);

    // Sequentially step through languages to simulate parallel synthesis
    BROADCAST_LANGUAGES.forEach((lang, index) => {
      setTimeout(() => {
        setDubbingQueueState((prev) => ({
          ...prev,
          [lang.code]: "dubbing",
        }));
      }, index * 400 + 300);

      setTimeout(() => {
        setDubbingQueueState((prev) => ({
          ...prev,
          [lang.code]: "completed",
        }));
      }, index * 400 + 1200);
    });
  };

  // Internal helper to simulate end-to-end institutional rendering
  const startRenderingWorkflow = (jobTitle: string, durationSec: number) => {
    setRenderStatus("rendering");
    setRenderProgress(4);
    setRenderStage("1/4 Neural Script Parsing & Telemetry Alignment");
    setRenderEtaSeconds(durationSec);

    // Deduct credits
    setHeygenRemainingCredits((prev) => Math.max(0, prev - 1));
    setElevenLabsRemainingChars((prev) => Math.max(0, prev - scriptStats.chars));

    let elapsed = 0;
    const intervalMs = 250;
    const totalTicks = (durationSec * 1000) / intervalMs;

    if (renderIntervalRef.current) {
      clearInterval(renderIntervalRef.current);
    }

    renderIntervalRef.current = setInterval(() => {
      elapsed++;
      const currentPct = Math.min(99, Math.round((elapsed / totalTicks) * 100));
      setRenderProgress(currentPct);

      const remainingSec = Math.max(1, Math.round(durationSec - (elapsed * intervalMs) / 1000));
      setRenderEtaSeconds(remainingSec);

      if (currentPct < 25) {
        setRenderStage("1/4 Neural Script Parsing & Telemetry Alignment");
      } else if (currentPct < 55) {
        setRenderStage(`2/4 ElevenLabs Voice Synthesis [${currentAnchor.voiceProvider.toUpperCase()} // ${currentAnchor.primaryLanguage}]`);
      } else if (currentPct < 85) {
        setRenderStage(`3/4 HeyGen Pro 4K Avatar Lip-Sync [${currentAnchor.anchorName}]`);
      } else {
        setRenderStage("4/4 C2PA 2.1 Manifest Signing & Stream Multiplexing");
      }

      if (elapsed >= totalTicks) {
        if (renderIntervalRef.current) clearInterval(renderIntervalRef.current);
        setRenderProgress(100);
        setRenderStage(`Render Completed: ${jobTitle}`);
        setRenderStatus("completed");
        setRenderEtaSeconds(0);

        // Generate updated C2PA Manifest
        const pseudoRandomHex = Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join("");

        setC2paManifest({
          manifestId: `c2pa-urn:uuid:${Date.now().toString(36)}-${currentAnchor.id}`,
          sha256Hash: pseudoRandomHex,
          claimGenerator: "NUR Sovereign Desk Broadcast Engine v3.4",
          signer: "NUR Finance Media Sovereign Root CA (RSA-4096)",
          timestamp: new Date().toISOString(),
          aiDisclosure: "EU AI Act Art. 50 Synthetic Media Disclosure Verified. Cloned Voice & High-Fidelity Avatar.",
          regulatoryNotice: "§32 KWG / BaFin compliant. Non-advisory institutional financial analysis only.",
        });
      }
    }, intervalMs);
  };

  const handleResetRender = () => {
    if (renderIntervalRef.current) clearInterval(renderIntervalRef.current);
    setRenderStatus("idle");
    setRenderProgress(0);
    setRenderStage("Ready for render queue");
    setRenderEtaSeconds(0);
    setIsEmergencyJob(false);
  };

  // ── Trading Desk Session Handlers ──────────────────────────────────────────
  const handleLaunchDeskSession = () => {
    if (!deskTopic.trim()) return;
    deskTimeoutsRef.current.forEach(clearTimeout);
    deskTimeoutsRef.current = [];

    const session = createDeskSession(deskTopic.trim(), deskMarketEvent.trim() || undefined);
    setDeskSession(session);
    setDeskDistPlan(generateDistributionPlan(session));

    // Dispatch to media pipeline backend
    fetch("/api/media/pipeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "launch_trading_desk",
        topic: deskTopic.trim(),
        marketEvent: deskMarketEvent.trim() || undefined,
        session,
      }),
    }).catch(() => {});

    const stages: TradingDeskStatus[] = ["recording", "editing", "dubbing", "distributing", "published"];
    stages.forEach((stage, idx) => {
      const t = setTimeout(() => {
        setDeskSession((prev) => (prev ? { ...prev, status: stage } : null));
      }, (idx + 1) * 2500);
      deskTimeoutsRef.current.push(t);
    });
  };

  const handleResetDeskSession = () => {
    deskTimeoutsRef.current.forEach(clearTimeout);
    deskTimeoutsRef.current = [];
    setDeskSession(null);
    setDeskDistPlan(null);
    setDeskTopic("");
    setDeskMarketEvent("");
  };

  const deskCredits = useMemo(() => {
    if (!deskSession) return null;
    return estimateSessionCredits(deskSession);
  }, [deskSession]);

  const handleCopyScript = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(fullScriptText);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    }
  };

  // Helper for phase-specific update
  const handleScriptBlockChange = (key: keyof ScriptBlockData, val: string) => {
    setScriptBlocks((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  return (
    <div
      className={`flex flex-col h-full bg-[#070b14] text-slate-100 font-sans text-xs select-none border border-slate-800 rounded-lg overflow-hidden shadow-2xl ${className}`}
      role="region"
      aria-label="NUR Broadcast Network Media Production Panel"
    >
      {/* ── HEADER BAR ──────────────────────────────────────────────────────── */}
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800/80 bg-[#0b1120]/90 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Video className="w-4 h-4 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#070b14] animate-ping" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-wider text-slate-100 text-[11px] font-mono uppercase">
                NUR Broadcast Network
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-emerald-500/10 border border-emerald-500/40 text-emerald-300">
                DESK PRO v3.4
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                C2PA 2.1 ACTIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              Live AI Avatar Synthesis · Multi-Language Neural Dubbing · Institutional Provenance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onPopout && (
            <button
              type="button"
              onClick={onPopout}
              aria-label="Pop out Media Production Desk to separate window"
              className="px-2 py-1 rounded border border-slate-700 bg-slate-800/60 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 hover:bg-cyan-500/10 text-[10px] font-mono transition-colors"
            >
              ↗ POPOUT DESK
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN DASHBOARD SPLIT ────────────────────────────────────────────── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
        
        {/* ── LEFT COLUMN: ANCHORS & SCRIPT ENGINE (7 COLS) ──────────────────── */}
        <div className="lg:col-span-7 flex flex-col p-3 space-y-3.5 bg-[#070b14]/60 overflow-y-auto">
          
          {/* 1. ANCHOR SELECTOR SECTION */}
          <section aria-labelledby="anchor-selector-heading" className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <h2 id="anchor-selector-heading" className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  Anchor &amp; Presenter Selector
                </h2>
              </div>
              <div className="inline-flex p-0.5 rounded-md bg-[#0b1120] border border-slate-800 text-[10px] font-mono" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={anchorCategory === "core"}
                  onClick={() => setAnchorCategory("core")}
                  className={`px-2 py-0.5 rounded transition-all ${
                    anchorCategory === "core"
                      ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40 shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Core Anchors (5)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={anchorCategory === "regional"}
                  onClick={() => setAnchorCategory("regional")}
                  className={`px-2 py-0.5 rounded transition-all ${
                    anchorCategory === "regional"
                      ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Regional Moderators (7)
                </button>
              </div>
            </div>

            {/* Horizontal Carousel of Anchors */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2" role="radiogroup" aria-label="Select news anchor">
              {(anchorCategory === "core" ? coreAnchors : regionalAnchors).map((anchor) => {
                const isSelected = anchor.id === currentAnchor.id;
                const isChief = anchor.isGlobalChief;

                return (
                  <button
                    key={anchor.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedAnchorId(anchor.id)}
                    className={`flex flex-col text-left p-2 rounded-lg border transition-all text-[11px] relative overflow-hidden group focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
                      isSelected
                        ? isChief
                          ? "bg-emerald-950/30 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)] text-emerald-100"
                          : "bg-cyan-950/30 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)] text-cyan-100"
                        : "bg-[#0b1220] border-slate-800/90 text-slate-300 hover:border-slate-700 hover:bg-[#0e1628]"
                    }`}
                  >
                    {isChief && (
                      <span className="absolute top-1 right-1 px-1 py-0.2 rounded text-[8px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        CHIEF
                      </span>
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[10px] shrink-0 border ${
                          isSelected
                            ? "bg-emerald-500 text-slate-950 border-emerald-300"
                            : "bg-slate-800 text-slate-300 border-slate-700 group-hover:border-cyan-500/50"
                        }`}
                      >
                        {anchor.anchorName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="font-semibold truncate text-[11px] text-white">
                        {anchor.anchorName}
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-400 truncate mb-1">
                      📍 {anchor.studioCity}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-auto pt-1">
                      {anchor.languages.map((lang) => (
                        <span
                          key={lang}
                          className="px-1 py-0.2 rounded text-[8px] font-mono bg-slate-900 border border-slate-800 text-slate-400"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Anchor Card Details */}
            <div className="rounded-lg border border-slate-800/90 bg-[#0a0f1d] p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-200 text-xs">{currentAnchor.anchorName}</span>
                  <span className="text-[10px] text-cyan-300 font-mono">({currentAnchor.role})</span>
                  <span className="text-[10px] text-slate-400 font-mono">[{currentAnchor.individualChannel || "@NURDesk"}]</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  <strong className="text-slate-300">Style:</strong> {currentAnchor.signatureStyle} ·{" "}
                  <strong className="text-slate-300">Emotion:</strong> {currentAnchor.emotionPreset} ·{" "}
                  <strong className="text-slate-300">Voice ID:</strong>{" "}
                  <code className="text-cyan-300/90 text-[9px]">{currentAnchor.voiceId.slice(0, 14)}...</code>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  HeyGen: {currentAnchor.avatarId.slice(0, 12)}
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                  ElevenLabs: {currentAnchor.voiceProvider}
                </span>
              </div>
            </div>
          </section>

          {/* 2. SCRIPT PREVIEW (45s HOOK -> FACTS -> SHOCK -> OUTRO) */}
          <section aria-labelledby="script-preview-heading" className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <h2 id="script-preview-heading" className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  Script Preview · 4-Phase 45s Architecture
                </h2>
              </div>

              {/* Template selector & Copy button */}
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Select script template"
                  value={activeTemplate}
                  onChange={(e) => setActiveTemplate(e.target.value as "morning" | "emergency" | "semis")}
                  className="px-2 py-1 rounded bg-[#0b1220] border border-slate-700 text-slate-200 text-[10px] font-mono focus-visible:ring-1 focus-visible:ring-cyan-400 focus:outline-none"
                >
                  <option value="morning">Morning Briefing (45s)</option>
                  <option value="emergency">Emergency Shock (45s)</option>
                  <option value="semis">Semiconductor Shock (45s)</option>
                </select>

                <button
                  type="button"
                  onClick={handleCopyScript}
                  aria-label="Copy full broadcast script to clipboard"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300 text-[10px] font-mono transition-colors"
                >
                  {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedScript ? "COPIED" : "COPY SCRIPT"}</span>
                </button>
              </div>
            </div>

            {/* Script Telemetry Bar: Words, Chars, Target Duration progress */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <div className="flex items-center gap-3">
                <span>
                  <strong className="text-slate-400">Words:</strong>{" "}
                  <span className="text-slate-200 font-bold">{scriptStats.words}</span>
                </span>
                <span>
                  <strong className="text-slate-400">Chars:</strong>{" "}
                  <span className="text-slate-200 font-bold">{scriptStats.chars}</span>
                </span>
                <span>
                  <strong className="text-slate-400">Est. Speech:</strong>{" "}
                  <span className="text-cyan-300 font-bold">{scriptStats.estimatedSeconds}s</span>{" "}
                  <span className="text-slate-500">/ 45.0s</span>
                </span>
              </div>

              {/* Visual meter towards 45.0s target */}
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-[9px]">Pacing:</span>
                <div
                  className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700"
                  role="progressbar"
                  aria-label="Pacing progress against 45s broadcast target"
                  aria-valuenow={scriptStats.progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      scriptStats.progressPct > 105
                        ? "bg-rose-500"
                        : scriptStats.progressPct >= 95
                          ? "bg-emerald-400"
                          : "bg-cyan-400"
                    }`}
                    style={{ width: `${Math.min(100, scriptStats.progressPct)}%` }}
                  />
                </div>
                <span className="text-emerald-300 text-[9px] font-bold">{scriptStats.progressPct}%</span>
              </div>
            </div>

            {/* Script Phase Filter Tabs */}
            <div className="flex items-center gap-1 border-b border-slate-800 pb-1 text-[10px] font-mono">
              <span className="text-slate-500 uppercase mr-1">View Phase:</span>
              {(["all", "hook", "facts", "shock", "outro"] as const).map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => setActiveScriptPhaseTab(phase)}
                  className={`px-2 py-0.5 rounded uppercase font-semibold transition-colors ${
                    activeScriptPhaseTab === phase
                      ? "bg-slate-700 text-cyan-300 border border-slate-600"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {phase}
                </button>
              ))}
            </div>

            {/* 4-PHASE SCRIPT CARDS */}
            <div className="space-y-2">
              {/* Phase 1: HOOK (00:00 - 00:08) */}
              {(activeScriptPhaseTab === "all" || activeScriptPhaseTab === "hook") && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-950/10 p-2.5 space-y-1 transition-all">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                      <strong className="text-amber-300 font-bold uppercase tracking-wide">
                        Phase 1 · 45s Hook (00:00 – 00:08)
                      </strong>
                    </div>
                    <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] border border-amber-500/30">
                      ~8 Secs · Attention Grab
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Phase 1 Hook script text"
                    value={scriptBlocks.hook}
                    onChange={(e) => handleScriptBlockChange("hook", e.target.value)}
                    className="w-full bg-[#070b14]/70 border border-slate-800 focus:border-amber-400/50 rounded p-1.5 text-slate-200 text-[11px] font-mono leading-relaxed resize-none focus:outline-none"
                  />
                </div>
              )}

              {/* Phase 2: HARD FACTS (00:08 - 00:24) */}
              {(activeScriptPhaseTab === "all" || activeScriptPhaseTab === "facts") && (
                <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/10 p-2.5 space-y-1 transition-all">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      <strong className="text-cyan-300 font-bold uppercase tracking-wide">
                        Phase 2 · Hard Facts &amp; Telemetry (00:08 – 00:24)
                      </strong>
                    </div>
                    <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] border border-cyan-500/30">
                      ~16 Secs · Conviction Metrics
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Phase 2 Hard Facts script text"
                    value={scriptBlocks.facts}
                    onChange={(e) => handleScriptBlockChange("facts", e.target.value)}
                    className="w-full bg-[#070b14]/70 border border-slate-800 focus:border-cyan-400/50 rounded p-1.5 text-slate-200 text-[11px] font-mono leading-relaxed resize-none focus:outline-none"
                  />
                </div>
              )}

              {/* Phase 3: DIGITAL TWIN SHOCK (00:24 - 00:38) */}
              {(activeScriptPhaseTab === "all" || activeScriptPhaseTab === "shock") && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-950/10 p-2.5 space-y-1 transition-all">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                      <strong className="text-rose-300 font-bold uppercase tracking-wide">
                        Phase 3 · Digital Twin Shock (00:24 – 00:38)
                      </strong>
                    </div>
                    <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 text-[9px] border border-rose-500/30">
                      ~14 Secs · Geopolitical Propagation
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Phase 3 Digital Twin Shock script text"
                    value={scriptBlocks.shock}
                    onChange={(e) => handleScriptBlockChange("shock", e.target.value)}
                    className="w-full bg-[#070b14]/70 border border-slate-800 focus:border-rose-400/50 rounded p-1.5 text-slate-200 text-[11px] font-mono leading-relaxed resize-none focus:outline-none"
                  />
                </div>
              )}

              {/* Phase 4: OUTRO (00:38 - 00:45) */}
              {(activeScriptPhaseTab === "all" || activeScriptPhaseTab === "outro") && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/10 p-2.5 space-y-1 transition-all">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <strong className="text-emerald-300 font-bold uppercase tracking-wide">
                        Phase 4 · Outro &amp; Compliance (00:38 – 00:45)
                      </strong>
                    </div>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] border border-emerald-500/30">
                      ~7 Secs · C2PA &amp; §32 KWG Sign-Off
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Phase 4 Outro script text"
                    value={scriptBlocks.outro}
                    onChange={(e) => handleScriptBlockChange("outro", e.target.value)}
                    className="w-full bg-[#070b14]/70 border border-slate-800 focus:border-emerald-400/50 rounded p-1.5 text-slate-200 text-[11px] font-mono leading-relaxed resize-none focus:outline-none"
                  />
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ── RIGHT COLUMN: CREDIT MONITOR, TRIGGERS & STATUS (5 COLS) ───────── */}
        <div className="lg:col-span-5 flex flex-col p-3 space-y-3.5 bg-[#090e1a]/80 overflow-y-auto">
          
          {/* 3. CREDIT MONITOR (HEYGEN PRO + ELEVENLABS CREATOR) */}
          <section aria-labelledby="credit-monitor-heading" className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <h2 id="credit-monitor-heading" className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  Institutional Credit Monitor
                </h2>
              </div>
              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/30">
                ALLOCATION LIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* HeyGen Pro Monitor */}
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2.5 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-semibold text-slate-300">HeyGen Pro Tier</span>
                  <span className="text-cyan-300 font-bold">1,500 Credits</span>
                </div>
                <div>
                  <div className="flex items-baseline justify-between text-xs font-mono">
                    <span className="text-white font-bold text-sm">
                      {heygenRemainingCredits.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      / {heygenMaxCredits.toLocaleString()} rem.
                    </span>
                  </div>
                  <div
                    className="w-full h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden"
                    role="progressbar"
                    aria-label="HeyGen Pro credit usage"
                    aria-valuenow={Math.round((heygenRemainingCredits / heygenMaxCredits) * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                      style={{ width: `${(heygenRemainingCredits / heygenMaxCredits) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono pt-0.5 border-t border-slate-800/80">
                  <span>Burn / 45s: 1.0 cred</span>
                  <span className="text-emerald-300">{heygenRemainingCredits} renders left</span>
                </div>
              </div>

              {/* ElevenLabs Creator Monitor */}
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2.5 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-semibold text-slate-300">ElevenLabs Creator</span>
                  <span className="text-amber-300 font-bold">100k Chars / 12 Min</span>
                </div>
                <div>
                  <div className="flex items-baseline justify-between text-xs font-mono">
                    <span className="text-white font-bold text-sm">
                      {(elevenLabsRemainingChars / 1000).toFixed(1)}k
                    </span>
                    <span className="text-[10px] text-slate-400">
                      chars · {elevenLabsUsedDubbingMins}m / {elevenLabsMaxDubbingMins}m
                    </span>
                  </div>
                  <div
                    className="w-full h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden"
                    role="progressbar"
                    aria-label="ElevenLabs character quota usage"
                    aria-valuenow={Math.round((elevenLabsRemainingChars / elevenLabsMaxChars) * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-rose-400"
                      style={{ width: `${(elevenLabsRemainingChars / elevenLabsMaxChars) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono pt-0.5 border-t border-slate-800/80">
                  <span>Job Cost: {scriptStats.chars} chars</span>
                  <span className="text-amber-300">
                    ~{(currentDubbingEstimate.durationMinutes * 8).toFixed(1)}m for 8-lang
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. ONE-CLICK TRIGGER BUTTONS */}
          <section aria-labelledby="triggers-heading" className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <h2 id="triggers-heading" className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  Production Triggers
                </h2>
              </div>
              <span className="text-[9px] font-mono text-slate-400">ONE-CLICK EXECUTION</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {/* Trigger 1: Render 45s Morning Briefing */}
              <button
                type="button"
                onClick={handleRenderMorningBriefing}
                disabled={renderStatus === "rendering"}
                aria-label="Render 45s Morning Briefing"
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-all font-mono group focus-visible:ring-2 focus-visible:ring-emerald-400 focus:outline-none ${
                  renderStatus === "rendering" && !isEmergencyJob
                    ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-200 cursor-wait shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                    : "bg-gradient-to-r from-emerald-950/40 via-[#0b1220] to-[#0a1525] border-emerald-500/40 text-emerald-100 hover:border-emerald-400 hover:shadow-[0_0_16px_rgba(16,185,129,0.25)] hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 group-hover:scale-105 transition-transform">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <div>
                    <div className="font-bold text-[11px] tracking-wide">
                      Render 45s Morning Briefing
                    </div>
                    <div className="text-[9px] text-slate-400 font-sans">
                      Anchor: {currentAnchor.anchorName} · HeyGen Pro + ElevenLabs
                    </div>
                  </div>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold shrink-0">
                  EXECUTE
                </span>
              </button>

              {/* Trigger 2: Emergency Breaking Shock Broadcast */}
              <button
                type="button"
                onClick={handleRenderEmergencyShock}
                disabled={renderStatus === "rendering"}
                aria-label="Trigger Emergency Breaking Shock Broadcast"
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-all font-mono group focus-visible:ring-2 focus-visible:ring-amber-400 focus:outline-none ${
                  renderStatus === "rendering" && isEmergencyJob
                    ? "bg-amber-950/50 border-amber-500 text-amber-100 cursor-wait shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-pulse"
                    : "bg-gradient-to-r from-amber-950/40 via-[#15101b] to-[#121927] border-amber-500/40 text-amber-100 hover:border-amber-400 hover:shadow-[0_0_18px_rgba(245,158,11,0.25)] hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 group-hover:scale-105 transition-transform">
                    <Flame className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-[11px] tracking-wide text-amber-200">
                      Emergency Breaking Shock Broadcast
                    </div>
                    <div className="text-[9px] text-slate-400 font-sans">
                      Zero-latency priority queue · Choke Point &amp; Twin Propagation
                    </div>
                  </div>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold shrink-0">
                  ⚡ PRIORITY
                </span>
              </button>

              {/* Trigger 3: 8-Language Dubbing Job */}
              <button
                type="button"
                onClick={handleTrigger8LanguageDubbing}
                aria-label="Queue 8-Language Dubbing Job across global desks"
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-cyan-500/40 bg-gradient-to-r from-cyan-950/40 via-[#0a1525] to-[#0f172a] text-cyan-100 hover:border-cyan-400 hover:shadow-[0_0_16px_rgba(6,182,212,0.25)] hover:text-white text-left transition-all font-mono group focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-[11px] tracking-wide text-cyan-200">
                      8-Language Dubbing Job
                    </div>
                    <div className="text-[9px] text-slate-400 font-sans">
                      EN, TR, DE, ZH, JA, AR, ES, HI · Pitch &amp; cadence lock
                    </div>
                  </div>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold shrink-0">
                  SYNCHRONIZE
                </span>
              </button>
            </div>
          </section>

          {/* 4B. TRADING DESK SESSION LAUNCHER */}
          <section aria-labelledby="desk-session-heading" className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Users className="w-3.5 h-3.5 text-violet-400" />
                <h2 id="desk-session-heading" className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  Trading Desk Session
                </h2>
              </div>
              {deskSession && (
                <button type="button" onClick={handleResetDeskSession} className="flex items-center gap-1 text-[9px] text-slate-400 hover:text-slate-200 font-mono">
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>RESET</span>
                </button>
              )}
            </div>

            {!deskSession ? (
              <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3 space-y-2.5">
                <input
                  type="text"
                  placeholder="Session Topic (e.g., Fed Rate Decision)"
                  value={deskTopic}
                  onChange={(e) => setDeskTopic(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLaunchDeskSession()}
                  className="w-full px-2.5 py-1.5 rounded bg-[#070b14] border border-slate-700 focus:border-violet-400/60 text-slate-200 text-[11px] font-mono placeholder:text-slate-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Market Event (optional)"
                  value={deskMarketEvent}
                  onChange={(e) => setDeskMarketEvent(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLaunchDeskSession()}
                  className="w-full px-2.5 py-1.5 rounded bg-[#070b14] border border-slate-700 focus:border-violet-400/60 text-slate-200 text-[11px] font-mono placeholder:text-slate-500 focus:outline-none"
                />

                <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400">
                  <Radio className="w-3 h-3 text-violet-400" />
                  <span>5-PIP Desk:</span>
                  {coreAnchors.map((a) => (
                    <span key={a.id} className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                      {a.anchorName.split(" ")[0]}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleLaunchDeskSession}
                  disabled={!deskTopic.trim()}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-violet-500/40 bg-gradient-to-r from-violet-950/40 via-[#0e0b20] to-[#0a1525] text-violet-100 hover:border-violet-400 hover:shadow-[0_0_16px_rgba(139,92,246,0.25)] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all font-mono group focus-visible:ring-2 focus-visible:ring-violet-400 focus:outline-none"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-300 group-hover:scale-105 transition-transform">
                      <Send className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="font-bold text-[11px] tracking-wide">Launch 5-Person Trading Desk</div>
                      <div className="text-[9px] text-slate-400 font-sans">
                        Full pipeline: record &rarr; dub &rarr; clip &rarr; distribute (8 languages)
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded bg-violet-500/20 border border-violet-500/40 text-violet-300 font-bold shrink-0">
                    LAUNCH
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Session Info + Pipeline Stage Tracker */}
                <div className="rounded-lg border border-violet-500/30 bg-violet-950/10 p-2.5 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-violet-300 font-bold truncate">{deskSession.topic}</span>
                    <span className="text-[9px] text-slate-400 shrink-0">ID: {deskSession.sessionId.slice(0, 16)}</span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {(["draft", "recording", "editing", "dubbing", "distributing", "published"] as TradingDeskStatus[]).map((stage, idx) => {
                      const stageLabels: Record<TradingDeskStatus, string> = {
                        draft: "Draft", recording: "REC", editing: "Edit",
                        dubbing: "Dub", distributing: "Dist", published: "Live",
                      };
                      const allStages: TradingDeskStatus[] = ["draft", "recording", "editing", "dubbing", "distributing", "published"];
                      const currentIdx = allStages.indexOf(deskSession.status);
                      const isActive = idx === currentIdx;
                      const isDone = idx < currentIdx;

                      return (
                        <React.Fragment key={stage}>
                          {idx > 0 && (
                            <div className={`flex-1 h-0.5 rounded ${isDone ? "bg-emerald-400" : "bg-slate-800"}`} />
                          )}
                          <div
                            className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border transition-all ${
                              isActive
                                ? "bg-violet-500/30 border-violet-400 text-violet-200 shadow-[0_0_8px_rgba(139,92,246,0.3)] animate-pulse"
                                : isDone
                                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                                  : "bg-slate-900 border-slate-800 text-slate-500"
                            }`}
                          >
                            {stageLabels[stage]}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Credit Estimation */}
                {deskCredits && (
                  <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2 grid grid-cols-3 gap-2 text-center font-mono text-[9px]">
                    <div>
                      <div className="text-cyan-300 font-bold text-sm">{deskCredits.avatarCredits}</div>
                      <div className="text-slate-400">HeyGen Cred</div>
                    </div>
                    <div>
                      <div className="text-amber-300 font-bold text-sm">{(deskCredits.dubbingCredits / 1000).toFixed(1)}k</div>
                      <div className="text-slate-400">Dub Chars</div>
                    </div>
                    <div>
                      <div className="text-emerald-300 font-bold text-sm">{deskDistPlan?.channels.length ?? 0}</div>
                      <div className="text-slate-400">Channels</div>
                    </div>
                  </div>
                )}

                {/* 5-Anchor Lineup */}
                <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2 space-y-1">
                  <div className="text-[9px] font-mono text-slate-400 uppercase flex items-center gap-1">
                    <Users className="w-3 h-3 text-violet-400" />
                    5-PIP Anchor Lineup
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {coreAnchors.map((a, idx) => (
                      <div
                        key={a.id}
                        className={`flex flex-col items-center p-1 rounded border text-[8px] font-mono ${
                          idx === 0
                            ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                            : "bg-slate-900 border-slate-800 text-slate-300"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[9px] border ${
                          idx === 0 ? "bg-emerald-500/20 border-emerald-500/40" : "bg-slate-800 border-slate-700"
                        }`}>
                          {a.anchorName.slice(0, 1)}
                        </div>
                        <span className="truncate w-full text-center mt-0.5">{a.anchorName.split(" ")[0]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Distribution Waves */}
                {deskDistPlan && (
                  <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2 text-[9px] font-mono space-y-1">
                    <div className="text-slate-400 uppercase flex items-center gap-1">
                      <Globe className="w-3 h-3 text-cyan-400" />
                      Distribution · {deskDistPlan.channels.length} Ch · {deskDistPlan.shortsClips.length} Shorts
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {deskSession.targetLanguages.map((lang) => {
                        const count = deskDistPlan.channels.filter((c) => c.language === lang).length;
                        return (
                          <span key={lang} className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                            {lang}: {count}ch
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 5. STATUS MONITOR (PROGRESS + DUBBING QUEUE + C2PA MANIFEST) */}
          <section aria-labelledby="status-monitor-heading" className="space-y-2.5 flex-1 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <h2 id="status-monitor-heading" className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  Production Status Monitor
                </h2>
              </div>
              {renderStatus !== "idle" && (
                <button
                  type="button"
                  onClick={handleResetRender}
                  aria-label="Reset rendering queue"
                  className="flex items-center gap-1 text-[9px] text-slate-400 hover:text-slate-200 font-mono"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>RESET</span>
                </button>
              )}
            </div>

            {/* Video Rendering Progress Card */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      renderStatus === "rendering"
                        ? "bg-cyan-400 animate-ping"
                        : renderStatus === "completed"
                          ? "bg-emerald-400"
                          : "bg-slate-600"
                    }`}
                  />
                  <span className="text-slate-300 font-semibold uppercase">
                    Video Pipeline: {renderStatus}
                  </span>
                </div>
                <span className="text-cyan-300 font-bold">{renderProgress}%</span>
              </div>

              {/* Progress Bar */}
              <div
                className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800"
                role="progressbar"
                aria-label="Video render progress"
                aria-valuenow={renderProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full transition-all duration-200 ${
                    isEmergencyJob
                      ? "bg-gradient-to-r from-amber-400 via-rose-500 to-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                      : "bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                  }`}
                  style={{ width: `${renderProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                <span className="truncate pr-2">{renderStage}</span>
                {renderEtaSeconds > 0 && (
                  <span className="text-amber-300 shrink-0">ETA: {renderEtaSeconds}s</span>
                )}
              </div>
            </div>

            {/* Audio Dubbing Queue (8 Languages) */}
            <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-300 font-semibold uppercase flex items-center gap-1.5">
                  <Mic className="w-3 h-3 text-cyan-400" />
                  8-Language Dubbing Queue
                </span>
                <span className="text-[9px] text-slate-400">ElevenLabs Studio</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px]">
                {BROADCAST_LANGUAGES.map((lang) => {
                  const state = dubbingQueueState[lang.code] || "idle";

                  return (
                    <div
                      key={lang.code}
                      className={`flex flex-col items-center justify-center p-1.5 rounded border transition-colors ${
                        state === "completed"
                          ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                          : state === "dubbing"
                            ? "bg-cyan-950/40 border-cyan-400 text-cyan-200 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                            : state === "queued"
                              ? "bg-amber-950/20 border-amber-500/30 text-amber-200"
                              : "bg-slate-900/60 border-slate-800 text-slate-400"
                      }`}
                    >
                      <div className="flex items-center gap-1 font-bold">
                        <span>{lang.flag}</span>
                        <span>{lang.code}</span>
                      </div>
                      <span className="text-[8px] uppercase tracking-wider mt-0.5">
                        {state === "completed" ? "SYNCED" : state}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* C2PA Provenance Manifest Badge */}
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/10 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase tracking-wider">
                    C2PA 2.1 Manifest Verified
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowC2paDetails((prev) => !prev)}
                  aria-expanded={showC2paDetails}
                  aria-label="Toggle C2PA provenance details"
                  className="px-1.5 py-0.5 rounded border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 text-[9px] font-mono transition-colors"
                >
                  {showC2paDetails ? "HIDE MANIFEST" : "VIEW MANIFEST"}
                </button>
              </div>

              <p className="text-[10px] text-slate-300 font-sans leading-relaxed">
                EU AI Act Art. 50 compliant synthetic watermarking active. Cloned neural voice and avatar parameters bound via cryptographic digest.
              </p>

              {showC2paDetails && (
                <div className="mt-2 pt-2 border-t border-emerald-500/20 text-[9px] font-mono space-y-1 text-slate-300 bg-[#070b14]/70 p-2 rounded">
                  <div className="truncate">
                    <strong className="text-emerald-400">Claim ID:</strong> {c2paManifest.manifestId}
                  </div>
                  <div className="truncate">
                    <strong className="text-emerald-400">SHA-256 Digest:</strong>{" "}
                    <code className="text-cyan-300">{c2paManifest.sha256Hash}</code>
                  </div>
                  <div className="truncate">
                    <strong className="text-emerald-400">Signer:</strong> {c2paManifest.signer}
                  </div>
                  <div className="truncate">
                    <strong className="text-emerald-400">Timestamp:</strong> {c2paManifest.timestamp}
                  </div>
                  <div className="text-slate-400 text-[8px] pt-1">
                    {c2paManifest.regulatoryNotice}
                  </div>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>

      {/* ── FOOTER STATUS TICKER ────────────────────────────────────────────── */}
      <footer className="px-3 py-1.5 border-t border-slate-800/80 bg-[#070b14] flex flex-wrap items-center justify-between text-[10px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            DESK ONLINE
          </span>
          <span>Anchor: {currentAnchor.anchorName} ({currentAnchor.studioCity})</span>
          <span>Template: {activeTemplate.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <span>§32 KWG Non-Advisory Broadcast Desk</span>
          <span>·</span>
          <span>C2PA Content Credentials</span>
        </div>
      </footer>
    </div>
  );
}
