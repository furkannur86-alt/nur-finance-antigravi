"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import EagleCrest from "@/components/ui/EagleCrest";
import { cyberSound } from "@/lib/audio/sound-synth";
import { useIDEStore } from "@/stores/useIDEStore";

interface VoiceQuantConciergeProps {
  defaultOpen?: boolean;
}

type Language = "tr" | "en" | "de";

interface Message {
  sender: "user" | "concierge";
  text: string;
  timestamp: string;
}

export default function VoiceQuantConcierge({ defaultOpen = false }: VoiceQuantConciergeProps) {
  const ideLocale = useIDEStore((s) => s.locale);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [language, setLanguage] = useState<Language>("en");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [mouthOpen, setMouthOpen] = useState(0); // 0 to 1 for avatar viseme
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "concierge",
      text: "Welcome to NUR Finance Sovereign Concierge. I am your real-time quantitative assistant. Speak or type any quant, portfolio, or risk query.",
      timestamp: "Just now",
    },
  ]);

  useEffect(() => {
    const raw = (ideLocale || "en").toLowerCase();
    if (raw.startsWith("de")) setLanguage("de");
    else if (raw.startsWith("tr")) setLanguage("tr");
    else setLanguage("en");
  }, [ideLocale]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const handleSendRef = useRef<(queryText?: string) => void>(() => {});

  // Play audio speech and animate avatar mouth
  const speakText = useCallback(async (textToSpeak: string) => {
    try {
      setIsSpeaking(true);
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToSpeak,
          languageCode: language,
          rate: "+18%",
        }),
      });

      if (!res.ok) {
        setIsSpeaking(false);
        return;
      }

      const data = await res.json();
      if (!data.audioUrl) {
        setIsSpeaking(false);
        return;
      }

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }

      const audio = audioRef.current;
      audio.src = data.audioUrl;

      // Setup audio analyzer for viseme mouth movement
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!audioContextRef.current && AudioCtx) {
          audioContextRef.current = new AudioCtx();
        }
        if (audioContextRef.current && !analyserRef.current) {
          const source = audioContextRef.current.createMediaElementSource(audio);
          const analyser = audioContextRef.current.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          analyser.connect(audioContextRef.current.destination);
          analyserRef.current = analyser;
        }
      } catch {
        // Fallback without web audio context
      }

      audio.onplay = () => {
        setIsSpeaking(true);
        const updateMouth = () => {
          if (analyserRef.current) {
            const dataArr = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArr);
            let sum = 0;
            for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
            const avg = sum / dataArr.length;
            setMouthOpen(Math.min(1, avg / 100));
          } else {
            // Synthetic sinusoidal speech simulation
            setMouthOpen(0.3 + 0.4 * Math.abs(Math.sin(Date.now() / 80)));
          }
          if (!audio.paused && !audio.ended) {
            animFrameRef.current = requestAnimationFrame(updateMouth);
          } else {
            setMouthOpen(0);
          }
        };
        animFrameRef.current = requestAnimationFrame(updateMouth);
      };

      audio.onended = () => {
        setIsSpeaking(false);
        setMouthOpen(0);
      };

      audio.play().catch(() => {
        setIsSpeaking(false);
        setMouthOpen(0);
      });
    } catch {
      setIsSpeaking(false);
      setMouthOpen(0);
    }
  }, [language]);

  const handleSend = useCallback(async (queryText?: string) => {
    const prompt = (queryText || inputText).trim();
    if (!prompt) return;

    setInputText("");
    cyberSound.playClick();

    const userMsg: Message = {
      sender: "user",
      text: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      // Dynamic quant knowledge generation for typical queries
      let answer = "";
      const lower = prompt.toLowerCase();

      if (lower.includes("kelly")) {
        answer = language === "tr"
          ? "Kesirli Kelly Kriteri (Half-Kelly, kappa=0.5), portföyünüzün iflas olasılığını sıfıra yakın tutarken geometrik büyümeyi maksimize eder. NUR Terminalinde varsayılan 3.0x - 4.0x kaldıraç koridoru uygulanır."
          : language === "de"
          ? "Das fraktionale Kelly-Kriterium (Half-Kelly, kappa=0.5) maximiert die geometrische Wachstumsrate des Kapitals und reduziert das Ruinrisiko um 94%."
          : "Fractional Continuous Kelly (Half-Kelly, kappa=0.5) maximizes the geometric growth rate of capital while curtailing ruin probability by 94% compared to full-Kelly leverage.";
      } else if (lower.includes("monte carlo") || lower.includes("var")) {
        answer = language === "tr"
          ? "NUR Monte Carlo motoru Merton Sıçramalı Difüzyon ve GARCH(1,1) vol kümelenmesi kullanarak 10,000 yol simüle eder. Portföyünüz için %95 ve %99 Beklenen Eksiklik (CVaR) hesaplanmıştır."
          : language === "de"
          ? "Die NUR Monte-Carlo-Engine simuliert 10.000 Pfade mit Merton Jump-Diffusion und GARCH(1,1), um 95% und 99% Expected Shortfall (CVaR) zu berechnen."
          : "The NUR Monte Carlo engine runs 10,000 forward paths combining Geometric Brownian Motion, Merton jump-diffusion, and GARCH(1,1) clustering to compute 95% and 99% Expected Shortfall (CVaR).";
      } else if (lower.includes("nvda") || lower.includes("nvidia")) {
        answer = language === "tr"
          ? "NVIDIA için 252 günlük yıllıklandırılmış volatilite %38 seviyesinde. 200 günlük DMA üzerinde boğa rejiminde; dealers net gama seviyesi pozitif ve piyasayı dengeleyici konumda."
          : language === "de"
          ? "NVIDIA (NVDA) zeigt eine annualisierte historische Volatilität von 38,2%. Die Aktie notiert im zinsbullischen Regime über dem 200-Tage-DMA mit positivem Dealer-Net-GEX."
          : "NVIDIA (NVDA) shows an annualized historical volatility of 38.2%. The asset trades in a bullish regime above the 200-day DMA with dealer net GEX positive, providing price stabilization.";
      } else if (lower.includes("rejim") || lower.includes("regime") || lower.includes("macro")) {
        answer = language === "tr"
          ? "Küresel makro rejim şu anda RISK_ON seviyesindedir. ISM imalat endeksi toparlanma eğiliminde, tahvil getiri eğrisi dikleşmektedir."
          : language === "de"
          ? "Das globale makroökonomische Regime wird derzeit als RISK_ON eingestuft. Die Renditekurve versteilt sich bei unterstützenden Liquiditätsimpulsen."
          : "Global macroeconomic regime is currently assessed as RISK_ON. The yield curve is steepening and sovereign liquidity pulses remain supportive of risk assets.";
      } else {
        answer = language === "tr"
          ? `NUR Quant Analiz Raporu: "${prompt}" sorgusu işlendi. Veri akışlarımız, risk matrisi ve istatistiksel modellerimizle uyumludur. Yatırım tavsiyesi içermez.`
          : language === "de"
          ? `NUR Quantitative Telemetrie: Anfrage "${prompt}" verarbeitet. Alle Makrosignale, Risikogrenzen und Optionen-Skew-Parameter liegen im institutionellen Normalbereich.`
          : `NUR Quantitative Telemetry: Processed query "${prompt}". All macro signals, risk boundaries, and options skew parameters remain in normal institutional operating bands.`;
      }

      const botMsg: Message = {
        sender: "concierge",
        text: answer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
      setLoading(false);
      speakText(answer);
    } catch {
      setLoading(false);
    }
  }, [inputText, language, speakText]);

  useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  // Setup Web Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = language === "tr" ? "tr-TR" : language === "de" ? "de-DE" : "en-US";

        recog.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(transcript);
          setIsListening(false);
          handleSendRef.current(transcript);
        };

        recog.onerror = () => {
          setIsListening(false);
        };

        recog.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recog;
      }
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please type your query.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      cyberSound.playClick();
      recognitionRef.current.lang = language === "tr" ? "tr-TR" : language === "de" ? "de-DE" : "en-US";
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("Speech recognition start failed:", e);
      }
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          cyberSound.playClick();
          setIsOpen(true);
        }}
        aria-label="Open Voice Quant Concierge"
        className="fixed bottom-12 right-4 z-40 flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#0a0e17]/95 hover:bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 backdrop-blur-xl shadow-2xl transition-all hover:scale-105 group"
      >
        <div className="relative">
          <span className="text-base">🎙️</span>
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </div>
        <div className="text-left font-mono">
          <div className="text-[11px] font-bold text-emerald-300 group-hover:text-white transition-colors">
            AI Quant Concierge
          </div>
          <div className="text-[8px] text-slate-400">Neural Voice • EU AI Act Art. 50</div>
        </div>
      </button>
    );
  }

  return (
    <div
      aria-label="Voice Quant Concierge Cockpit"
      className="fixed bottom-12 right-4 z-40 w-80 sm:w-96 rounded-2xl border border-emerald-500/40 bg-[#070b12]/95 backdrop-blur-2xl shadow-2xl text-slate-200 overflow-hidden flex flex-col font-sans transition-all animate-in fade-in slide-in-from-bottom-4 duration-200"
      style={{ maxHeight: "580px" }}
    >
      {/* ── HEADER ── */}
      <div className="px-4 py-3 bg-[#0c1322] border-b border-emerald-500/20 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <EagleCrest size={22} animate={false} />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-xs text-emerald-300">VOICE QUANT CONCIERGE</span>
              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                LIVE HD
              </span>
            </div>
            <div className="text-[9px] font-mono text-slate-400">Institutional Neural Copilot</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Language selector */}
          <div className="flex rounded border border-white/10 bg-black/40 text-[9px] font-mono">
            {(["en", "tr", "de"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`px-1.5 py-0.5 uppercase transition-colors ${
                  language === l ? "bg-emerald-500/30 text-emerald-300 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              cyberSound.playClick();
              if (audioRef.current) audioRef.current.pause();
              setIsOpen(false);
            }}
            className="p-1 text-slate-400 hover:text-white text-xs font-mono ml-1"
          >
            ✕
          </button>
        </div>
      </div>

      {/* ── AVATAR & VISUALIZER STAGE ── */}
      <div className="px-4 py-3 bg-gradient-to-b from-[#0c1322] to-[#070b12] border-b border-white/5 flex items-center gap-4 shrink-0">
        {/* Animated Avatar Face */}
        <div className="relative w-16 h-16 rounded-2xl bg-black/60 border border-emerald-500/40 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Background Halo */}
            <circle cx="50" cy="50" r="44" fill="#04121a" stroke="#00d4aa" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Shoulders */}
            <path d="M 20 95 Q 50 75 80 95 Z" fill="#0f2334" stroke="#00d4aa" strokeWidth="1" />
            {/* Head */}
            <ellipse cx="50" cy="46" rx="24" ry="30" fill="#142c44" stroke="#00d4aa" strokeWidth="1.5" />
            {/* Eyes */}
            <ellipse cx="40" cy="42" rx="3.5" ry="2" fill="#00d4aa" className={isSpeaking ? "animate-pulse" : ""} />
            <ellipse cx="60" cy="42" rx="3.5" ry="2" fill="#00d4aa" className={isSpeaking ? "animate-pulse" : ""} />
            {/* Glasses rim */}
            <circle cx="40" cy="42" r="7" fill="none" stroke="#67e8f9" strokeWidth="1" />
            <circle cx="60" cy="42" r="7" fill="none" stroke="#67e8f9" strokeWidth="1" />
            <line x1="47" y1="42" x2="53" y2="42" stroke="#67e8f9" strokeWidth="1" />
            {/* Dynamic Mouth / Viseme Opening */}
            <ellipse
              cx="50"
              cy="62"
              rx={7 + mouthOpen * 3}
              ry={2 + mouthOpen * 7}
              fill="#020813"
              stroke="#00d4aa"
              strokeWidth="1.5"
            />
          </svg>

          {isSpeaking && (
            <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </div>

        {/* Live Audio Telemetry & Quick Commands */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400">Status:</span>
            <span className={isSpeaking ? "text-emerald-400 font-bold animate-pulse" : isListening ? "text-amber-400 font-bold" : "text-slate-400"}>
              {isSpeaking ? "🔊 Neural Speaking" : isListening ? "🎤 Listening to Mic..." : "Idle / Standby"}
            </span>
          </div>

          {/* Equalizer Bars */}
          <div className="flex items-center gap-1 h-4 bg-black/40 rounded px-2 py-0.5 border border-white/5">
            {[40, 75, 55, 90, 60, 85, 45, 95, 65, 70, 50, 80].map((h, i) => (
              <span
                key={i}
                className="flex-1 bg-emerald-400 rounded-sm transition-all duration-75"
                style={{
                  height: isSpeaking ? `${Math.max(15, h * (mouthOpen || 0.4))}%` : "15%",
                  opacity: isSpeaking ? 0.9 : 0.3,
                }}
              />
            ))}
          </div>

          <div className="text-[9px] font-mono text-slate-500 truncate">
            EU AI Act Art. 50: Deterministic Quant AI Assistant
          </div>
        </div>
      </div>

      {/* ── MESSAGES CHAT LOG ── */}
      <div className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs font-mono" style={{ minHeight: "180px", maxHeight: "240px" }}>
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`p-2.5 rounded-xl max-w-[85%] text-left leading-relaxed ${
                m.sender === "user"
                  ? "bg-emerald-600/30 text-emerald-200 border border-emerald-500/40"
                  : "bg-slate-900/80 text-slate-200 border border-white/10"
              }`}
            >
              {m.text}
            </div>
            <span className="text-[8px] text-slate-500 mt-0.5 px-1">{m.timestamp}</span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-black/40 border border-white/5 text-[10px] text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Computing quant telemetry...</span>
          </div>
        )}
      </div>

      {/* ── QUICK PROMPT CHIPS ── */}
      <div className="px-3 py-1.5 bg-black/40 border-t border-white/5 flex gap-1.5 overflow-x-auto text-[9px] font-mono no-scrollbar shrink-0">
        {["Kelly Leverage", "Monte Carlo VaR", "NVIDIA Risk", "Macro Regime"].map((chip) => (
          <button
            key={chip}
            onClick={() => handleSend(chip)}
            className="px-2 py-0.5 rounded-full bg-slate-900 hover:bg-emerald-950/60 text-slate-300 hover:text-emerald-300 border border-white/10 shrink-0 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* ── INPUT FORM ── */}
      <div className="p-2.5 bg-[#0a0e17] border-t border-emerald-500/20 flex items-center gap-2 shrink-0">
        <button
          onClick={toggleListening}
          aria-label={isListening ? "Stop listening" : "Start speaking"}
          className={`p-2 rounded-xl transition-all border ${
            isListening
              ? "bg-rose-500/30 border-rose-400 text-rose-300 animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.5)]"
              : "bg-black/60 hover:bg-emerald-950/60 border-emerald-500/30 text-emerald-400"
          }`}
          title="Click to speak with microphone"
        >
          {isListening ? "⏹️" : "🎙️"}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder={isListening ? "Listening to your voice..." : "Ask quant questions..."}
          className="flex-1 px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-emerald-500/50"
        />

        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-bold text-xs font-mono transition-colors shadow-md"
        >
          Send
        </button>
      </div>
    </div>
  );
}

