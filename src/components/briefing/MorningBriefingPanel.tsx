"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Globe,
  Headphones,
  Loader2,
  Pause,
  Play,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";
import {
  getRegionalComplianceNotice,
  type RegionalComplianceLocale,
} from "@/lib/compliance/disclaimers";
import { useIDEStore } from "@/stores/useIDEStore";

type BriefingEdition = "MORNING" | "CLOSING";
type BriefingDeskId = "en" | "de" | "ja" | "zh" | "ar" | "es" | "tr";

interface WordBoundary {
  offsetMs: number;
  durationMs: number;
  text: string;
}

interface BriefingApiResponse {
  timestamp: string;
  region: BriefingDeskId;
  edition: BriefingEdition;
  gender: "male" | "female";
  voiceName: string;
  headline: string;
  transcript: string;
  targetLanguageCode: string;
  suggestedDurationSeconds: number;
  hasAudio: boolean;
  audioBase64: string | null;
  wordBoundaries?: WordBoundary[];
  c2pa?: {
    verified: boolean;
    standard: string;
    disclaimer: string;
  };
  error?: string;
}

interface TtsApiResponse {
  success?: boolean;
  provider?: string;
  audioBase64?: string;
  audioUrl?: string;
  format?: string;
  voice?: string;
  voiceId?: string;
  rate?: string;
  wordBoundaries?: WordBoundary[];
  error?: string;
}

interface StudioVoiceOption {
  key: string;
  languageCode: string;
  languageLabel: string;
  isMale: boolean;
  anchorName: string;
  voiceId: string;
  deskFallback: BriefingDeskId;
  complianceLocale: RegionalComplianceLocale;
}

/**
 * Mirrors all 26 neural studio voices across 13 languages defined in `/api/ai/tts`.
 */
const STUDIO_VOICE_OPTIONS: readonly StudioVoiceOption[] = [
  { key: "en", languageCode: "en", languageLabel: "English (US)", isMale: false, anchorName: "Elena Vance (US Broadcast Female)", voiceId: "en-US-AriaNeural", deskFallback: "en", complianceLocale: "en" },
  { key: "en_male", languageCode: "en", languageLabel: "English (US)", isMale: true, anchorName: "Marcus Sterling (UK Anchor Male)", voiceId: "en-US-ChristopherNeural", deskFallback: "en", complianceLocale: "en" },
  { key: "en-gb", languageCode: "en-gb", languageLabel: "English (UK)", isMale: false, anchorName: "Victoria Ashworth (London Royal)", voiceId: "en-GB-SoniaNeural", deskFallback: "en", complianceLocale: "uk" },
  { key: "tr", languageCode: "tr", languageLabel: "Turkish", isMale: false, anchorName: "Elif Nur Erdem (TR Studio Female)", voiceId: "tr-TR-EmelNeural", deskFallback: "tr", complianceLocale: "tr" },
  { key: "tr_male", languageCode: "tr", languageLabel: "Turkish", isMale: true, anchorName: "Kaan Selçuk Demir (TR Sovereign Male)", voiceId: "tr-TR-AhmetNeural", deskFallback: "tr", complianceLocale: "tr" },
  { key: "de", languageCode: "de", languageLabel: "German", isMale: false, anchorName: "Greta Lindemann (Frankfurt Female)", voiceId: "de-DE-KatjaNeural", deskFallback: "de", complianceLocale: "de" },
  { key: "de_male", languageCode: "de", languageLabel: "German", isMale: true, anchorName: "Heinrich von Berg (Prussian Male)", voiceId: "de-DE-ConradNeural", deskFallback: "de", complianceLocale: "de" },
  { key: "zh", languageCode: "zh", languageLabel: "Chinese", isMale: false, anchorName: "Lin Xiaoyu (Beijing Female)", voiceId: "zh-CN-XiaoxiaoNeural", deskFallback: "zh", complianceLocale: "zh" },
  { key: "zh_male", languageCode: "zh", languageLabel: "Chinese", isMale: true, anchorName: "Chen Weilin (Shanghai Male)", voiceId: "zh-CN-YunxiNeural", deskFallback: "zh", complianceLocale: "zh" },
  { key: "ja", languageCode: "ja", languageLabel: "Japanese", isMale: false, anchorName: "Aoi Morimoto (Tokyo Female)", voiceId: "ja-JP-NanamiNeural", deskFallback: "ja", complianceLocale: "ja" },
  { key: "ja_male", languageCode: "ja", languageLabel: "Japanese", isMale: true, anchorName: "Kenjiro Takahashi (Shinto Male)", voiceId: "ja-JP-KeitaNeural", deskFallback: "ja", complianceLocale: "ja" },
  { key: "fr", languageCode: "fr", languageLabel: "French", isMale: false, anchorName: "Camille Laurent (Paris Female)", voiceId: "fr-FR-DeniseNeural", deskFallback: "de", complianceLocale: "en" },
  { key: "fr_male", languageCode: "fr", languageLabel: "French", isMale: true, anchorName: "Antoine de Saint-Germain (Versailles Male)", voiceId: "fr-FR-HenriNeural", deskFallback: "de", complianceLocale: "en" },
  { key: "ru", languageCode: "ru", languageLabel: "Russian", isMale: false, anchorName: "Daria Volkova (Moscow Female)", voiceId: "ru-RU-SvetlanaNeural", deskFallback: "en", complianceLocale: "en" },
  { key: "ru_male", languageCode: "ru", languageLabel: "Russian", isMale: true, anchorName: "Viktor Morozov (Slavic Citadel Male)", voiceId: "ru-RU-DmitryNeural", deskFallback: "en", complianceLocale: "en" },
  { key: "ar", languageCode: "ar", languageLabel: "Arabic", isMale: false, anchorName: "Noor Al-Hassan (Riyadh Female)", voiceId: "ar-SA-ZariyahNeural", deskFallback: "ar", complianceLocale: "ar" },
  { key: "ar_male", languageCode: "ar", languageLabel: "Arabic", isMale: true, anchorName: "Tariq Al-Mansoor (Abbasid Wisdom Male)", voiceId: "ar-SA-HamedNeural", deskFallback: "ar", complianceLocale: "ar" },
  { key: "fa_male", languageCode: "fa", languageLabel: "Persian", isMale: true, anchorName: "Kourosh Rostami (Persepolis Male)", voiceId: "fa-IR-FaridNeural", deskFallback: "ar", complianceLocale: "en" },
  { key: "hi", languageCode: "hi", languageLabel: "Hindi", isMale: false, anchorName: "Priya Iyer (Vedic Female)", voiceId: "hi-IN-SwaraNeural", deskFallback: "en", complianceLocale: "hi" },
  { key: "hi_male", languageCode: "hi", languageLabel: "Hindi", isMale: true, anchorName: "Aarav Sharma (Maurya Vimana Male)", voiceId: "hi-IN-MadhurNeural", deskFallback: "en", complianceLocale: "hi" },
  { key: "es", languageCode: "es", languageLabel: "Spanish", isMale: false, anchorName: "Valentina Morales (Madrid Female)", voiceId: "es-ES-ElviraNeural", deskFallback: "es", complianceLocale: "es" },
  { key: "es_male", languageCode: "es", languageLabel: "Spanish", isMale: true, anchorName: "Santiago De La Vega (Habsburgo Galleon Male)", voiceId: "es-ES-AlvaroNeural", deskFallback: "es", complianceLocale: "es" },
  { key: "it", languageCode: "it", languageLabel: "Italian", isMale: false, anchorName: "Giulia Bellini (Rome Female)", voiceId: "it-IT-ElsaNeural", deskFallback: "de", complianceLocale: "en" },
  { key: "it_male", languageCode: "it", languageLabel: "Italian", isMale: true, anchorName: "Marco Aurelio Conti (Nova Roma Male)", voiceId: "it-IT-DiegoNeural", deskFallback: "de", complianceLocale: "en" },
  { key: "ko", languageCode: "ko", languageLabel: "Korean", isMale: false, anchorName: "Ji-won Kim (Seoul Female)", voiceId: "ko-KR-SunHiNeural", deskFallback: "ja", complianceLocale: "en" },
  { key: "ko_male", languageCode: "ko", languageLabel: "Korean", isMale: true, anchorName: "Min-jun Park (Goryeo Sovereign Male)", voiceId: "ko-KR-InJoonNeural", deskFallback: "ja", complianceLocale: "en" },
] as const;

const BRIEFING_DESKS: ReadonlyArray<{ id: BriefingDeskId; label: string; hub: string }> = [
  { id: "en", label: "Global / NY", hub: "NYSE · Macro" },
  { id: "de", label: "Frankfurt", hub: "DAX · ECB" },
  { id: "tr", label: "Istanbul", hub: "BIST · CBRT" },
  { id: "ja", label: "Tokyo", hub: "Nikkei · BoJ" },
  { id: "zh", label: "Shanghai", hub: "SSE · PBoC" },
  { id: "ar", label: "Riyadh / MENA", hub: "Tadawul · Energy" },
  { id: "es", label: "Madrid / LatAm", hub: "IBEX · LatAm" },
];

const PLAYBACK_SPEEDS = [1.0, 1.15, 1.25, 1.5] as const;

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function MorningBriefingPanel() {
  const currentLocale = useIDEStore((s) => s.locale);
  const targetDesk: BriefingDeskId = ["de", "tr", "es", "ja", "zh", "ar"].includes(currentLocale)
    ? (currentLocale as BriefingDeskId)
    : "en";

  const [desk, setDesk] = useState<BriefingDeskId>(targetDesk);
  const [edition, setEdition] = useState<BriefingEdition>("MORNING");
  const [voiceKey, setVoiceKey] = useState<string>(targetDesk);
  const [speed, setSpeed] = useState<number>(1.0);

  useEffect(() => {
    setDesk(targetDesk);
    setVoiceKey(targetDesk);
  }, [targetDesk]);

  const [headline, setHeadline] = useState<string>("NUR Sovereign Morning Wake-Up");
  const [transcript, setTranscript] = useState<string>("");
  const [editableText, setEditableText] = useState<string>("");
  const [isEditingDigest, setIsEditingDigest] = useState<boolean>(false);
  const [generatedAt, setGeneratedAt] = useState<string>("");
  const [c2paStandard, setC2paStandard] = useState<string>(
    "C2PA v2.1 (EU AI Act Art. 50 Synthetic Voice Disclosure)",
  );
  const [ttsProvider, setTtsProvider] = useState<string>("ms_edge_neural_hd");

  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [wordBoundaries, setWordBoundaries] = useState<WordBoundary[]>([]);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);

  const [loadingBriefing, setLoadingBriefing] = useState<boolean>(false);
  const [synthesizingTts, setSynthesizingTts] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [durationSec, setDurationSec] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const selectedVoice = useMemo(
    () =>
      STUDIO_VOICE_OPTIONS.find((v) => v.key === voiceKey) ??
      STUDIO_VOICE_OPTIONS[0],
    [voiceKey],
  );

  const complianceBanner = useMemo(
    () => getRegionalComplianceNotice(selectedVoice.complianceLocale),
    [selectedVoice.complianceLocale],
  );

  const stopAllPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setCurrentTimeSec(0);
    setActiveWordIdx(-1);
  }, []);

  const loadAudioIntoElement = useCallback((url: string, playbackRate: number) => {
    if (!audioRef.current) return;
    audioRef.current.src = url;
    audioRef.current.playbackRate = playbackRate;
    audioRef.current.load();
  }, []);

  const synthesizeViaTtsApi = useCallback(
    async (textToSpeak: string, voice: StudioVoiceOption, rateMultiplier: number) => {
      if (!textToSpeak.trim()) return null;
      setSynthesizingTts(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/ai/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: textToSpeak,
            languageCode: voice.languageCode,
            isMale: voice.isMale,
            anchorName: voice.anchorName,
            speed: rateMultiplier,
          }),
        });
        const data = (await res.json()) as TtsApiResponse;
        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || "TTS synthesis failed");
        }
        const url = data.audioUrl || `data:audio/mp3;base64,${data.audioBase64}`;
        setAudioDataUrl(url);
        setWordBoundaries(Array.isArray(data.wordBoundaries) ? data.wordBoundaries : []);
        setTtsProvider(data.provider || "ms_edge_neural_hd");
        loadAudioIntoElement(url, rateMultiplier);
        return url;
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? `${err.message} — Browser speech fallback remains ready.`
            : "TTS synthesis unavailable — browser speech fallback ready.",
        );
        return null;
      } finally {
        setSynthesizingTts(false);
      }
    },
    [loadAudioIntoElement],
  );

  const fetchBriefing = useCallback(
    async (targetDesk: BriefingDeskId, targetEdition: BriefingEdition, voice: StudioVoiceOption) => {
      stopAllPlayback();
      setLoadingBriefing(true);
      setErrorMsg(null);

      try {
        const gender = voice.isMale ? "male" : "female";
        // Synthesize directly via /api/ai/briefing when the voice matches the 7 desk scripts;
        // otherwise fetch the script digest cleanly and synthesize in the chosen 13-lang studio voice.
        const matchesDeskLang = voice.languageCode === targetDesk;
        const params = new URLSearchParams({
          region: targetDesk,
          edition: targetEdition,
          gender,
          synthesize: matchesDeskLang ? "true" : "false",
        });

        const res = await fetch(`/api/ai/briefing?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as BriefingApiResponse;
        if (!res.ok) {
          throw new Error(data.error || "Failed to load morning briefing");
        }

        setHeadline(data.headline || "NUR Morning Wake-Up Briefing");
        setTranscript(data.transcript || "");
        setEditableText(data.transcript || "");
        setGeneratedAt(data.timestamp || new Date().toISOString());
        if (data.c2pa?.standard) {
          setC2paStandard(data.c2pa.standard);
        }
        setDurationSec(data.suggestedDurationSeconds || 0);

        if (matchesDeskLang && data.hasAudio && data.audioBase64) {
          const url = `data:audio/mp3;base64,${data.audioBase64}`;
          setAudioDataUrl(url);
          setWordBoundaries(Array.isArray(data.wordBoundaries) ? data.wordBoundaries : []);
          setTtsProvider("ms_edge_neural_hd");
          loadAudioIntoElement(url, speed);
        } else {
          setAudioDataUrl(null);
          setWordBoundaries([]);
          await synthesizeViaTtsApi(data.transcript, voice, speed);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Unable to load morning briefing.",
        );
      } finally {
        setLoadingBriefing(false);
      }
    },
    [loadAudioIntoElement, speed, stopAllPlayback, synthesizeViaTtsApi],
  );

  useEffect(() => {
    void fetchBriefing(desk, edition, selectedVoice);
    return () => {
      stopAllPlayback();
    };
    // Initial mount load; subsequent reloads are triggered by user controls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrentTimeSec(audio.currentTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setDurationSec(audio.duration);
    }
    if (wordBoundaries.length > 0) {
      const ms = audio.currentTime * 1000;
      const idx = wordBoundaries.findIndex(
        (wb) => ms >= wb.offsetMs && ms <= wb.offsetMs + wb.durationMs + 90,
      );
      if (idx >= 0) {
        setActiveWordIdx(idx);
      }
    }
  };

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (audio && audioDataUrl) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
        return;
      }
      try {
        audio.playbackRate = speed;
        await audio.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fall through to Web Speech API fallback if autoplay/codec fails.
      }
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(
        (isEditingDigest ? editableText : transcript) || headline,
      );
      utterance.lang = selectedVoice.languageCode;
      utterance.rate = speed;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  const handleVoiceChange = async (newKey: string) => {
    setVoiceKey(newKey);
    const nextVoice =
      STUDIO_VOICE_OPTIONS.find((v) => v.key === newKey) ?? STUDIO_VOICE_OPTIONS[0];
    stopAllPlayback();
    const activeScript = isEditingDigest ? editableText : transcript;
    if (activeScript.trim()) {
      await synthesizeViaTtsApi(activeScript, nextVoice, speed);
    } else {
      await fetchBriefing(nextVoice.deskFallback, edition, nextVoice);
    }
  };

  const handleDeskSelect = (nextDesk: BriefingDeskId) => {
    setDesk(nextDesk);
    const matchingVoice =
      STUDIO_VOICE_OPTIONS.find(
        (v) => v.languageCode === nextDesk && v.isMale === selectedVoice.isMale,
      ) ??
      STUDIO_VOICE_OPTIONS.find((v) => v.languageCode === nextDesk) ??
      selectedVoice;
    setVoiceKey(matchingVoice.key);
    void fetchBriefing(nextDesk, edition, matchingVoice);
  };

  const handleEditionChange = (nextEdition: BriefingEdition) => {
    setEdition(nextEdition);
    void fetchBriefing(desk, nextEdition, selectedVoice);
  };

  const handleSynthesizeCustom = async () => {
    stopAllPlayback();
    setTranscript(editableText);
    setIsEditingDigest(false);
    const url = await synthesizeViaTtsApi(editableText, selectedVoice, speed);
    if (url && audioRef.current) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        // User can press Play manually if browser blocks autoplay.
      }
    }
  };

  const progressPct =
    durationSec > 0 ? Math.min(100, (currentTimeSec / durationSec) * 100) : 0;

  return (
    <div className="flex flex-col h-full w-full bg-[#04070d] text-slate-100 overflow-hidden select-text">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
          setIsPlaying(false);
          setActiveWordIdx(-1);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        className="hidden"
      />

      {/* Bloomberg Morning Wake-up Top Masthead */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-amber-500/20 bg-gradient-to-r from-[#0a101d] via-[#070b14] to-[#0a101d]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400 shrink-0">
            <Radio className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-amber-400 font-semibold">
                NUR MORNING WAKE-UP BRIEFING
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                C2PA ART. 50
              </span>
            </div>
            <h1 className="text-sm md:text-base font-semibold text-white truncate">
              {headline}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex rounded-md border border-slate-700/80 bg-slate-900/90 p-0.5">
            {(["MORNING", "CLOSING"] as const).map((ed) => (
              <button
                key={ed}
                type="button"
                onClick={() => handleEditionChange(ed)}
                className={`px-2.5 py-1 text-[11px] font-mono rounded transition ${
                  edition === ed
                    ? "bg-amber-500 text-slate-950 font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {ed}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void fetchBriefing(desk, edition, selectedVoice)}
            disabled={loadingBriefing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-mono disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingBriefing ? "animate-spin" : ""}`}
            />
            Refresh Desk
          </button>
        </div>
      </div>

      {/* Regional Desk Bar + 13-Language / 26 Neural Studio Voice Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-800/90 bg-[#070b12]">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 mr-1">
            <Globe className="w-3 h-3 text-cyan-400" />
            Desks:
          </span>
          {BRIEFING_DESKS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => handleDeskSelect(d.id)}
              className={`px-2 py-1 rounded text-[11px] font-mono border transition ${
                desk === d.id
                  ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200"
              }`}
              title={d.hub}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <label
            htmlFor="nur-studio-voice-select"
            className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1"
          >
            <Headphones className="w-3 h-3 text-amber-400" />
            26 Studio Voices (13 Langs):
          </label>
          <select
            id="nur-studio-voice-select"
            value={voiceKey}
            onChange={(e) => void handleVoiceChange(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs font-mono text-slate-100 focus:outline-none focus:border-amber-400 max-w-[280px]"
          >
            {STUDIO_VOICE_OPTIONS.map((v) => (
              <option key={v.key} value={v.key}>
                {v.languageLabel} · {v.anchorName}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center rounded border border-slate-800 bg-slate-900/80">
            {PLAYBACK_SPEEDS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSpeed(r)}
                className={`px-2 py-1 text-[10px] font-mono transition ${
                  speed === r
                    ? "bg-slate-700 text-amber-300 font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {r.toFixed(2).replace(/\.00$/, ".0")}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 8 Cols: Broadcast Audio Deck + Synced Digest */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Audio Player Card */}
          <div className="rounded-xl border border-amber-500/25 bg-[#090f1a] p-4 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void togglePlayPause()}
                  disabled={loadingBriefing || synthesizingTts}
                  className="flex items-center justify-center w-11 h-11 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 transition disabled:opacity-50 shrink-0"
                  aria-label={isPlaying ? "Pause briefing" : "Play briefing"}
                >
                  {loadingBriefing || synthesizingTts ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>
                <div>
                  <div className="text-xs font-mono text-amber-300 flex items-center gap-2">
                    <span>{selectedVoice.anchorName}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                      {selectedVoice.voiceId}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-2">
                    <Volume2 className="w-3 h-3 text-emerald-400" />
                    <span>
                      {synthesizingTts
                        ? "Synthesizing neural broadcast..."
                        : audioDataUrl
                          ? `Ready · ${ttsProvider}`
                          : "Web Speech fallback ready"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs font-mono text-slate-300 tabular-nums">
                {formatClock(currentTimeSec)} / {formatClock(durationSec)}
              </div>
            </div>

            {/* Scrubber Bar */}
            <div className="mt-3">
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {errorMsg && (
              <div className="mt-3 px-3 py-2 rounded border border-amber-500/30 bg-amber-500/10 text-[11px] font-mono text-amber-200">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Text Digest / Karaoke Word-Synced Transcript */}
          <div className="rounded-xl border border-slate-800 bg-[#080d16] p-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200 font-semibold">
                  Morning Digest Transcript
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingDigest((prev) => !prev)}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-mono text-slate-300"
                >
                  {isEditingDigest ? "View Synced Digest" : "Custom Digest / Edit"}
                </button>
                {isEditingDigest && (
                  <button
                    type="button"
                    onClick={() => void handleSynthesizeCustom()}
                    disabled={synthesizingTts || !editableText.trim()}
                    className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-mono font-semibold disabled:opacity-50"
                  >
                    Synthesize Studio Voice
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex-1">
              {loadingBriefing ? (
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400 py-8">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  Generating regional morning wake-up briefing...
                </div>
              ) : isEditingDigest ? (
                <textarea
                  value={editableText}
                  onChange={(e) => setEditableText(e.target.value)}
                  rows={8}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed text-slate-100 font-sans focus:outline-none focus:border-amber-400"
                  placeholder="Enter custom market digest to synthesize in any of the 26 neural studio voices..."
                />
              ) : wordBoundaries.length > 0 ? (
                <p className="text-sm leading-7 text-slate-200 font-sans">
                  {wordBoundaries.map((wb, idx) => (
                    <span
                      key={`${wb.offsetMs}-${idx}`}
                      className={`inline-block mr-1 px-0.5 rounded transition-colors ${
                        idx === activeWordIdx
                          ? "bg-amber-500/30 text-amber-200 font-medium"
                          : idx < activeWordIdx
                            ? "text-slate-400"
                            : "text-slate-200"
                      }`}
                    >
                      {wb.text}
                    </span>
                  ))}
                </p>
              ) : (
                <p className="text-sm leading-7 text-slate-200 whitespace-pre-line font-sans">
                  {transcript || "Select a regional desk or refresh to generate the morning wake-up digest."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Desk Telemetry & Provenance */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-xl border border-slate-800 bg-[#080d16] p-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
              Broadcast Metadata
            </h3>
            <dl className="space-y-2 text-xs font-mono">
              <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1.5">
                <dt className="text-slate-400">Desk</dt>
                <dd className="text-slate-100 uppercase">{desk}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1.5">
                <dt className="text-slate-400">Edition</dt>
                <dd className="text-amber-300">{edition}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1.5">
                <dt className="text-slate-400">Language</dt>
                <dd className="text-slate-100">{selectedVoice.languageLabel}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1.5">
                <dt className="text-slate-400">Voice Profile</dt>
                <dd className="text-cyan-300 text-right">{selectedVoice.voiceId}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1.5">
                <dt className="text-slate-400">C2PA Provenance</dt>
                <dd className="text-emerald-300 text-right">{c2paStandard}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Updated</dt>
                <dd className="text-slate-300">
                  {generatedAt ? new Date(generatedAt).toLocaleTimeString() : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080d16] p-4 space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
              Quick Voice Check (13 Languages)
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Switch any studio anchor in the selector above to re-synthesize the
              current digest across English (US/UK), Turkish, German, Chinese,
              Japanese, French, Russian, Arabic, Persian, Hindi, Spanish,
              Italian, or Korean neural voices.
            </p>
          </div>
        </div>
      </div>

      {/* Mandatory Compliance Disclaimer Banner */}
      <div className="px-4 py-2.5 border-t border-amber-500/20 bg-[#070a10] flex items-start gap-2.5 text-[11px] text-slate-300">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-snug">{complianceBanner}</p>
      </div>
    </div>
  );
}
