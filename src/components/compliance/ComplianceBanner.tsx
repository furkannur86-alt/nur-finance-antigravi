"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  MANDATORY_DISCLAIMER_EN,
  MANDATORY_DISCLAIMER_DE,
  MANDATORY_DISCLAIMER_TR,
  DisclaimerLocale,
} from "@/lib/compliance/disclaimers";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

interface ComplianceBannerProps {
  compact?: boolean;
  defaultDismissed?: boolean;
  className?: string;
}

const STORAGE_KEY = "nur_compliance_banner_dismissed_v2026";

export default function ComplianceBanner({ compact = false, defaultDismissed = false, className = "" }: ComplianceBannerProps) {
  const [dismissed, setDismissed] = useState(true); // default true to avoid hydration flicker
  const [locale, setLocale] = useState<DisclaimerLocale>("en");
  const [expandedDetails, setExpandedDetails] = useState(false);

  useEffect(() => {
    if (defaultDismissed) return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setDismissed(false);
      }
    } catch {
      setDismissed(false);
    }
  }, [defaultDismissed]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore storage error
    }
  };

  const handleRestore = () => {
    setDismissed(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const disclaimers: Record<DisclaimerLocale, string> = {
    en: MANDATORY_DISCLAIMER_EN,
    de: MANDATORY_DISCLAIMER_DE,
    tr: MANDATORY_DISCLAIMER_TR,
  };

  if (dismissed) {
    return (
      <button
        onClick={handleRestore}
        title="View BaFin §32 KWG / MiFID II / §2 StBerG Non-Custodial Regulatory Compliance Notice"
        className="fixed bottom-2 right-2 z-40 flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono rounded-full bg-[#0a0e17]/90 hover:bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 backdrop-blur-md shadow-lg transition-all hover:scale-105"
      >
        <span>🛡️</span>
        <span className="hidden sm:inline">BaFin §32 KWG / MiFID II Notice</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Institutional Regulatory Notice"
      className={`relative z-30 border-b border-emerald-500/30 bg-[#070b12]/95 backdrop-blur-md text-slate-300 text-xs shadow-md transition-all ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2.5 flex-1 min-w-0">
          <span className="text-emerald-400 text-sm mt-0.5 sm:mt-0 shrink-0">🛡️</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <span className="font-mono font-bold text-[10px] tracking-wider uppercase px-1.5 py-0.2 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded">
                BaFin §32 KWG • MiFID II • §2 StBerG • EU AI Act Art. 50
              </span>
              <span className="text-[10px] font-mono text-slate-400">Non-Custodial Financial Analytics Software</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300 font-sans line-clamp-2 sm:line-clamp-none">
              {disclaimers[locale]}
            </p>

            {expandedDetails && (
              <div className="mt-2 pt-2 border-t border-white/5 text-[10px] text-slate-400 space-y-1 font-mono">
                <p>
                  • <strong>OPS &amp; Paper Sandbox Only (§32 KWG):</strong> {LEGAL_ENTITY.tradingSandboxNotice}
                </p>
                <p>
                  • <strong>Educational Calculators (§2 StBerG) &amp; Stripe Billing:</strong> {LEGAL_ENTITY.taxToolBoundaryNotice} {LEGAL_ENTITY.billingModelStatement}
                </p>
                <p>
                  • <strong>EU AI Act Article 50:</strong> {LEGAL_ENTITY.aiDisclosureNotice}
                </p>
                <div className="flex flex-wrap gap-3 pt-1 text-emerald-400">
                  <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:underline">Impressum (§5 DDG)</Link>
                  <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:underline">Privacy (GDPR)</Link>
                  <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:underline">AGB / Terms</Link>
                  <Link href={LEGAL_ENTITY.legalRoutes.disclaimer} className="hover:underline">Disclaimer</Link>
                  <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="hover:underline text-amber-300">Verträge hier kündigen (§312k BGB)</Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {/* Language Switcher */}
          <div className="flex items-center rounded border border-white/10 bg-black/40 text-[10px] font-mono">
            {(["en", "de", "tr"] as DisclaimerLocale[]).map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`px-2 py-0.5 uppercase transition-colors ${
                  locale === l ? "bg-emerald-500/30 text-emerald-300 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            onClick={() => setExpandedDetails(!expandedDetails)}
            className="text-[10px] font-mono text-slate-400 hover:text-emerald-300 px-1.5 py-0.5 rounded border border-white/10 hover:border-emerald-500/30 transition-colors"
          >
            {expandedDetails ? "Less ▲" : "Details ▼"}
          </button>

          <button
            onClick={handleDismiss}
            aria-label="Acknowledge and dismiss notice"
            className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition-colors"
          >
            Acknowledge ✕
          </button>
        </div>
      </div>
    </aside>
  );
}

