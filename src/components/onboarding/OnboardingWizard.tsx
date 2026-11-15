"use client";

import React, { useState } from "react";

export interface OnboardingResult {
  locale: string;
  level: "beginner" | "intermediate" | "pro";
  interests: string[];
  suggestedPreset: string;
}

interface Props {
  onComplete: (result: OnboardingResult) => void;
}

const LANGUAGES = [
  { code: "en", label: "English", flag: "🌍" },
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "ar", label: "العربية", flag: "🇦🇪" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "es", label: "Español", flag: "🇪🇸" },
];

const LEVELS = [
  { id: "beginner" as const, label: "Beginner", desc: "New to markets and trading" },
  { id: "intermediate" as const, label: "Intermediate", desc: "Active trader, familiar with technicals" },
  { id: "pro" as const, label: "Professional", desc: "Institutional-grade analysis and quant tools" },
];

const INTERESTS = [
  { id: "stocks", label: "Stocks & ETFs", icon: "📈" },
  { id: "crypto", label: "Crypto & DeFi", icon: "₿" },
  { id: "fx", label: "FX & Commodities", icon: "💱" },
  { id: "macro", label: "Macro & Rates", icon: "🏦" },
  { id: "geopolitics", label: "Geopolitics", icon: "🌍" },
  { id: "quant", label: "AI & Quant", icon: "🤖" },
];

function suggestPreset(level: string, interests: string[]): string {
  if (interests.includes("geopolitics")) return "War-Room";
  if (interests.includes("quant")) return "Research";
  if (level === "pro") return "Trading";
  return "Trading";
}

export default function OnboardingWizard({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [locale, setLocale] = useState("en");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "pro">("intermediate");
  const [interests, setInterests] = useState<string[]>([]);

  const toggleInterest = (id: string) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const preset = suggestPreset(level, interests);

  const handleComplete = () => {
    onComplete({ locale, level, interests, suggestedPreset: preset });
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
      {/* Progress */}
      <div className="flex gap-1 mb-6">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`flex-1 h-1 rounded-full transition-colors ${
              i <= step ? "bg-emerald-500" : "bg-zinc-700"
            }`}
          />
        ))}
      </div>

      {/* Step 0: Language */}
      {step === 0 && (
        <div>
          <h3 className="text-lg font-bold text-zinc-100 mb-1">Welcome to NUR Finance</h3>
          <p className="text-zinc-400 text-sm mb-4">Choose your preferred language</p>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLocale(lang.code)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  locale === lang.code
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 1: Level */}
      {step === 1 && (
        <div>
          <h3 className="text-lg font-bold text-zinc-100 mb-1">Your Experience</h3>
          <p className="text-zinc-400 text-sm mb-4">We&apos;ll tailor the terminal complexity</p>
          <div className="space-y-2">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLevel(l.id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  level === l.id
                    ? "bg-emerald-600/20 border border-emerald-500 text-zinc-100"
                    : "bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <div className="font-medium text-sm">{l.label}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{l.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Interests */}
      {step === 2 && (
        <div>
          <h3 className="text-lg font-bold text-zinc-100 mb-1">Your Interests</h3>
          <p className="text-zinc-400 text-sm mb-4">Select all that apply</p>
          <div className="grid grid-cols-2 gap-2">
            {INTERESTS.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleInterest(item.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  interests.includes(item.id)
                    ? "bg-emerald-600/20 border border-emerald-500 text-zinc-100"
                    : "bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Summary */}
      {step === 3 && (
        <div>
          <h3 className="text-lg font-bold text-zinc-100 mb-1">You&apos;re Ready!</h3>
          <p className="text-zinc-400 text-sm mb-4">Your personalized terminal awaits</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between px-3 py-2 bg-zinc-800 rounded-lg">
              <span className="text-zinc-400">Language</span>
              <span className="text-zinc-200">{LANGUAGES.find((l) => l.code === locale)?.label}</span>
            </div>
            <div className="flex justify-between px-3 py-2 bg-zinc-800 rounded-lg">
              <span className="text-zinc-400">Level</span>
              <span className="text-zinc-200 capitalize">{level}</span>
            </div>
            <div className="flex justify-between px-3 py-2 bg-zinc-800 rounded-lg">
              <span className="text-zinc-400">Interests</span>
              <span className="text-zinc-200">{interests.length > 0 ? interests.join(", ") : "All"}</span>
            </div>
            <div className="flex justify-between px-3 py-2 bg-emerald-900/30 border border-emerald-800 rounded-lg">
              <span className="text-emerald-400">Suggested Layout</span>
              <span className="text-emerald-300 font-medium">{preset}</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
            step === 0
              ? "invisible"
              : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
          }`}
        >
          Back
        </button>
        {step < 3 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            className="px-6 py-2 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
          >
            Continue
          </button>
        ) : (
          <button
            onClick={handleComplete}
            className="px-6 py-2 rounded-lg text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/30"
          >
            Launch Terminal
          </button>
        )}
      </div>
    </div>
  );
}
