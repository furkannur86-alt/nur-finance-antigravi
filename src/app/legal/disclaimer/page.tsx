import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import {
  MANDATORY_DISCLAIMER_EN,
  MANDATORY_DISCLAIMER_DE,
} from "@/lib/compliance/disclaimers";

export const metadata: Metadata = {
  title: "Regulatory & Risk Disclaimer",
  description: `BaFin §32 KWG, MiFID II, §2 StBerG, and EU AI Act Art. 50 regulatory boundary disclosures for ${LEGAL_ENTITY.brandName}.`,
};

export default function DisclaimerPage() {
  return (
    <div className="h-dvh overflow-y-auto overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="min-h-dvh max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-mono text-emerald-400 hover:underline">
            &larr; Return to {LEGAL_ENTITY.brandName}
          </Link>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-400">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
              Impressum
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">
              AGB
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="text-amber-300 hover:underline">
              Verträge hier kündigen
            </Link>
          </div>
        </div>

        <header className="space-y-2 border-b border-slate-800 pb-6">
          <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
            BaFin §32 KWG • MiFID II • §2 StBerG • EU AI Act Art. 50
          </span>
          <h1 className="text-3xl font-extrabold text-white">
            Regulatory Risk &amp; Software Boundary Disclaimer
          </h1>
        </header>

        <section className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-amber-300">
            1. Non-Custodial Analytics &amp; Order Preparation System (§32 KWG / MiFID II)
          </h2>
          <p className="text-slate-200">{LEGAL_ENTITY.tradingSandboxNotice}</p>
          <p className="text-xs text-slate-300 pt-1">{MANDATORY_DISCLAIMER_EN}</p>
          <p className="text-xs text-slate-400 italic">{MANDATORY_DISCLAIMER_DE}</p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            2. Educational Tax &amp; Retirement Tools Boundary (§2 StBerG)
          </h2>
          <p className="text-slate-200">{LEGAL_ENTITY.taxToolBoundaryNotice}</p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            3. AI Synthesis Transparency (EU AI Act Art. 50)
          </h2>
          <p className="text-slate-200">{LEGAL_ENTITY.aiDisclosureNotice}</p>
          <p className="text-slate-300">
            Quantitative outputs (including IASAM regime probabilities, Sobol Monte Carlo simulations, and HRP weights) are informational research metrics and never constitute a solicitation or guarantee of returns.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            4. No Client Cryptomining &amp; Stripe EUR/USD Billing
          </h2>
          <p className="text-slate-300">{LEGAL_ENTITY.billingModelStatement}</p>
        </section>
      </div>
    </div>
  );
}
