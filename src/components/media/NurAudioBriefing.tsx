"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { RegionId, listAvailableRegionalDesks, detectUserRegion } from "@/lib/market/regional-desks";
import { cyberSound } from "@/lib/audio/sound-synth";
import { useIDEStore } from "@/stores/useIDEStore";

interface WordBoundary {
  offsetMs: number;
  durationMs: number;
  text: string;
}

interface BriefingData {
  region: RegionId;
  edition: "MORNING" | "CLOSING";
  gender: "female" | "male";
  voiceName: string;
  headline: string;
  transcript: string;
  targetLanguageCode: string;
  suggestedDurationSeconds: number;
  hasAudio: boolean;
  audioBase64: string | null;
  wordBoundaries: WordBoundary[];
  c2pa: {
    verified: boolean;
    standard: string;
    disclaimer: string;
  };
}

export default function NurAudioBriefing() {
  const ideLocale = useIDEStore((s) => s.locale);
  const [region, setRegion] = useState<RegionId>("en");
  const [gender, setGender] = useState<"female" | "male">("female");
  const [edition, setEdition] = useState<"MORNING" | "CLOSING">("MORNING");
  const [data, setData] = useState<BriefingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const availableDesks = listAvailableRegionalDesks();

  const lang = (ideLocale || "en").toLowerCase().slice(0, 2);

  // Sync region when IDE locale changes
  useEffect(() => {
    const target = ideLocale || (typeof window !== "undefined" && window.navigator ? window.navigator.language : "en");
    const detected = detectUserRegion(target);
    setRegion(detected);
  }, [ideLocale]);

  const t = useMemo(() => {
    switch (lang) {
      case "de":
        return {
          subtitle: "Perplexity & NotebookLM Audio-First tägliches Börsenbriefing",
          morning: "☀️ MORGENBRIEFING",
          closing: "🌙 ABENDSCHLUSS",
          female: "👩 WEIBLICHE STIMME",
          male: "👨 MÄNNLICHE STIMME",
          speed: "TEMPO:",
          loading: "Briefing wird geladen...",
          transcriptTitle: "SYNCHRONISIERTER BRIEFING-TEXT",
        };
      case "tr":
        return {
          subtitle: "Perplexity & NotebookLM modeli ses öncelikli günlük piyasa brifingi",
          morning: "☀️ SABAH BÜLTENİ",
          closing: "🌙 AKŞAM KAPANIŞ",
          female: "👩 KADIN SPİKER",
          male: "👨 ERKEK SPİKER",
          speed: "HIZ:",
          loading: "Brifing yükleniyor...",
          transcriptTitle: "SENKRONİZE BRİFİNG METNİ",
        };
      case "es":
        return {
          subtitle: "Briefing diario de mercado orientado a voz estilo Perplexity y NotebookLM",
          morning: "☀️ SESIÓN MATUTINA",
          closing: "🌙 CIERRE DE MERCADO",
          female: "👩 VOZ FEMENINA",
          male: "👨 VOZ MASCULINA",
          speed: "VELOCIDAD:",
          loading: "Cargando briefing...",
          transcriptTitle: "TRANSCRIPCIÓN SINCRONIZADA",
        };
      default:
        return {
          subtitle: "Perplexity & NotebookLM audio-first sovereign daily market briefing",
          morning: "☀️ MORNING BRIEF",
          closing: "🌙 MARKET CLOSE",
          female: "👩 FEMALE VOICE",
          male: "👨 MALE VOICE",
          speed: "SPEED:",
          loading: "Loading briefing...",
          transcriptTitle: "SYNCHRONIZED BRIEFING TRANSCRIPT",
        };
    }
  }, [lang]);

  const loadBriefing = useCallback(async (r: RegionId, g: "female" | "male", ed: "MORNING" | "CLOSING") => {
    setLoading(true);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setCurrentTimeMs(0);

    try {
      const res = await fetch(`/api/ai/briefing?region=${r}&gender=${g}&edition=${ed}&synthesize=true`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error("Failed to load briefing:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBriefing(region, gender, edition);
  }, [region, gender, edition, loadBriefing]);

  const togglePlay = () => {
    if (!audioRef.current || !data?.audioBase64) return;
    try {
      cyberSound?.playClick?.();
    } catch {}

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.warn("Audio play prevented:", err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const ms = audioRef.current.currentTime * 1000;
    setCurrentTimeMs(ms);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTimeMs(0);
  };

  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  // Find active word based on word boundaries
  const activeWordIndex = data?.wordBoundaries?.findIndex(
    (wb) => currentTimeMs >= wb.offsetMs && currentTimeMs <= wb.offsetMs + wb.durationMs
  ) ?? -1;

  // Split transcript into words for synchronized display
  const words = data?.transcript ? data.transcript.split(/\s+/) : [];

  return (
    <div
      className="p-4 rounded-xl border flex flex-col gap-4 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, rgba(13,17,23,0.95) 0%, rgba(17,24,39,0.95) 100%)",
        borderColor: "var(--ag-border, #30363d)",
      }}
    >
      {/* Hidden HTML Audio element */}
      {data?.audioBase64 && (
        <audio
          ref={audioRef}
          src={`data:audio/mp3;base64,${data.audioBase64}`}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />
      )}

      {/* Header Bar: Title & Sovereign Desks Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--ag-border)" }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-sm">
            🎙️
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-wide text-white flex items-center gap-2">
              <span>NUR AUDIO BRIEFING</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                AI NEURAL HD
              </span>
            </h3>
            <p className="text-[10px] text-muted-foreground" style={{ color: "var(--ag-muted)" }}>
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* 7 Sovereign Desks Pills */}
        <div className="flex items-center gap-1 flex-wrap">
          {availableDesks.map((d) => {
            const isActive = d.id === region;
            return (
              <button
                key={d.id}
                onClick={() => setRegion(d.id)}
                className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-all border flex items-center gap-1"
                style={{
                  background: isActive ? "var(--ag-accent, #6366f1)" : "rgba(255,255,255,0.03)",
                  borderColor: isActive ? "var(--ag-accent, #6366f1)" : "var(--ag-border)",
                  color: isActive ? "#ffffff" : "var(--ag-muted)",
                }}
              >
                <span>{d.flag}</span>
                <span>{d.id.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls Bar: Edition (Morning/Closing) & Anchor Voice (Kadın/Erkek) & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-black/30 border" style={{ borderColor: "var(--ag-border)" }}>
        {/* Edition Switcher */}
        <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded border" style={{ borderColor: "var(--ag-border)" }}>
          <button
            onClick={() => setEdition("MORNING")}
            className="px-2 py-1 rounded text-[10px] font-medium transition-colors"
            style={{
              background: edition === "MORNING" ? "var(--ag-accent, #6366f1)" : "transparent",
              color: edition === "MORNING" ? "#fff" : "var(--ag-muted)",
            }}
          >
            {t.morning}
          </button>
          <button
            onClick={() => setEdition("CLOSING")}
            className="px-2 py-1 rounded text-[10px] font-medium transition-colors"
            style={{
              background: edition === "CLOSING" ? "var(--ag-accent, #6366f1)" : "transparent",
              color: edition === "CLOSING" ? "#fff" : "var(--ag-muted)",
            }}
          >
            {t.closing}
          </button>
        </div>

        {/* Anchor Profile Switcher */}
        <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded border" style={{ borderColor: "var(--ag-border)" }}>
          <button
            onClick={() => setGender("female")}
            className="px-2 py-1 rounded text-[10px] font-medium transition-colors"
            style={{
              background: gender === "female" ? "rgba(236,72,153,0.3)" : "transparent",
              color: gender === "female" ? "#f472b6" : "var(--ag-muted)",
            }}
          >
            {t.female}
          </button>
          <button
            onClick={() => setGender("male")}
            className="px-2 py-1 rounded text-[10px] font-medium transition-colors"
            style={{
              background: gender === "male" ? "rgba(59,130,246,0.3)" : "transparent",
              color: gender === "male" ? "#60a5fa" : "var(--ag-muted)",
            }}
          >
            {t.male}
          </button>
        </div>

        {/* Speed Modifier */}
        <div className="flex items-center gap-1 text-[10px] font-mono">
          <span className="text-muted mr-1" style={{ color: "var(--ag-muted)" }}>{t.speed}</span>
          {[1.0, 1.25, 1.5].map((s) => (
            <button
              key={s}
              onClick={() => changeSpeed(s)}
              className="px-1.5 py-0.5 rounded border"
              style={{
                borderColor: playbackSpeed === s ? "var(--ag-accent, #6366f1)" : "var(--ag-border)",
                background: playbackSpeed === s ? "var(--ag-accent, #6366f1)" : "transparent",
                color: playbackSpeed === s ? "#fff" : "var(--ag-muted)",
              }}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Main Player Display: Big Headline, Waveform / Orb, Play Button */}
      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border bg-black/40" style={{ borderColor: "var(--ag-border)" }}>
        {/* Play / Pause Big Button */}
        <button
          onClick={togglePlay}
          disabled={loading || !data?.hasAudio}
          className="w-14 h-14 rounded-full flex items-center justify-center text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg flex-shrink-0 disabled:opacity-40"
          style={{
            background: isPlaying
              ? "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)"
              : "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
            boxShadow: isPlaying
              ? "0 0 20px rgba(239, 68, 68, 0.4)"
              : "0 0 20px rgba(99, 102, 241, 0.4)",
          }}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : isPlaying ? (
            <span className="text-lg">⏸</span>
          ) : (
            <span className="text-lg ml-1">▶</span>
          )}
        </button>

        {/* Center: Headline & Real-time Visualizer */}
        <div className="flex-1 w-full text-center sm:text-left">
          <div className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider mb-0.5">
            {data?.voiceName} • {data?.edition} EDITION
          </div>
          <div className="font-bold text-sm text-white line-clamp-1">
            {data?.headline || t.loading}
          </div>

          {/* Audio Scrubber & Waveform Simulation */}
          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
              {Math.floor(currentTimeMs / 1000)}s
            </span>
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden relative">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all"
                style={{
                  width: `${
                    data?.suggestedDurationSeconds
                      ? Math.min(100, (currentTimeMs / (data.suggestedDurationSeconds * 1000)) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            <span className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
              ~{data?.suggestedDurationSeconds ?? 40}s
            </span>
          </div>
        </div>

        {/* Visual Waveform Bars */}
        <div className="flex items-center gap-0.5 h-8">
          {[12, 24, 18, 30, 16, 28, 20, 14, 26, 18].map((h, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-150 ${
                isPlaying ? "bg-indigo-400 animate-pulse" : "bg-white/20"
              }`}
              style={{
                height: isPlaying ? `${Math.max(6, (h * (Math.sin(currentTimeMs / 200 + i) + 1.2)) / 2)}px` : "6px",
              }}
            />
          ))}
        </div>
      </div>

      {/* Transcript with Word-Level Synced Highlighting */}
      <div className="p-3 rounded-lg border bg-black/20 flex flex-col gap-2" style={{ borderColor: "var(--ag-border)" }}>
        <div className="text-[10px] font-bold uppercase tracking-wider text-muted flex items-center justify-between" style={{ color: "var(--ag-muted)" }}>
          <span>{t.transcriptTitle}</span>
          <span className="text-[9px] font-mono opacity-60">WORD-BY-WORD HIGHLIGHTING</span>
        </div>

        <div className="text-xs leading-relaxed max-h-36 overflow-y-auto pr-1">
          {data?.transcript ? (
            <p className="text-slate-300">
              {data.wordBoundaries && data.wordBoundaries.length > 0 ? (
                data.wordBoundaries.map((wb, idx) => {
                  const isActive = idx === activeWordIndex;
                  return (
                    <span
                      key={idx}
                      ref={isActive ? activeWordRef : null}
                      className={`inline-block mr-1 transition-colors duration-100 rounded px-0.5 ${
                        isActive
                          ? "bg-indigo-500 text-white font-bold shadow-sm"
                          : "text-slate-300"
                      }`}
                    >
                      {wb.text}
                    </span>
                  );
                })
              ) : (
                <span>{data.transcript}</span>
              )}
            </p>
          ) : (
            <p className="text-muted italic" style={{ color: "var(--ag-muted)" }}>
              Brifing hazırlanıyor...
            </p>
          )}
        </div>
      </div>

      {/* Footer: Legal EU AI Act Watermark */}
      <div className="flex items-center justify-between text-[9px] font-mono pt-1 text-muted opacity-70" style={{ color: "var(--ag-muted)" }}>
        <span>⚖️ {data?.c2pa.disclaimer || "EU AI Act Article 50 Compliant"}</span>
        <span>{data?.c2pa.standard}</span>
      </div>
    </div>
  );
}
