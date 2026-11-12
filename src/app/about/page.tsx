import type { Metadata } from "next";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export const metadata: Metadata = {
  title: `About & Data Transparency — ${LEGAL_ENTITY.brandName}`,
  description: `Architecture, quantitative research methodology, public data transparency, and statutory compliance for ${LEGAL_ENTITY.brandName}.`,
};

export default function AboutPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 text-sm font-mono text-emerald-400 hover:underline">
            <EagleCrest size={24} />
            <span>&larr; {LEGAL_ENTITY.brandName}</span>
          </Link>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-400">
            <Link href="/earth" className="hover:text-white underline">
              3D Globe
            </Link>
            <Link href="/media" className="hover:text-white underline">
              Media
            </Link>
            <Link href="/reports" className="hover:text-white underline">
              Reports
            </Link>
            <Link href="/tools" className="hover:text-white underline">
              Tools
            </Link>
            <Link href="/cyber-defense" className="hover:text-white underline">
              Cyber Defense
            </Link>
            <Link href="/enterprise" className="hover:text-white underline">
              Enterprise
            </Link>
            <Link href="/status" className="hover:text-white underline">
              Status
            </Link>
            <Link href="/pricing" className="hover:text-white underline">
              Pricing
            </Link>
            <Link href="/terminal" className="text-emerald-400 hover:underline font-bold">
              Terminal →
            </Link>
          </div>
        </div>

        <header className="space-y-3 border-b border-slate-800 pb-6">
          <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
            {LEGAL_ENTITY.canonicalOrigin} · {LEGAL_ENTITY.countryLabel}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Institutional Decision Intelligence Without the $31,980/yr Gate
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {LEGAL_ENTITY.brandName} combines a 3D Geo-Financial Globe, deterministic quantitative risk engines, multi-lingual macro briefings, and non-custodial cybersecurity auditing in a single browser-native workspace.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2">
            <h2 className="text-base font-bold text-emerald-400">Quantitative &amp; Data Transparency</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Our baseline feeds aggregate public keyless institutions (ECB, FRED, BIS, SEC EDGAR, BoJ, TCMB EVDS, Yahoo Finance, CoinGecko, GDELT, USGS, ESA Copernicus). Real-time commercial feeds or personal broker keys are strictly client-supplied (BYOK AES-256-GCM vault).
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2">
            <h2 className="text-base font-bold text-emerald-400">Quark-19 Batch &amp; AI Transparency</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Our server-side compute worker (Quark-19) generates deterministic risk matrices, C2PA-signed media briefings, and local LLM inference with zero client-device mining or background PoUW. {LEGAL_ENTITY.aiDisclosureNotice}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">Statutory Status &amp; Boundaries</h2>
          <p className="text-slate-200">{LEGAL_ENTITY.registrationNote}</p>
          <p className="text-slate-300">{LEGAL_ENTITY.tradingSandboxNotice}</p>
          <p className="text-slate-300">{LEGAL_ENTITY.taxToolBoundaryNotice}</p>
          <p className="text-slate-300">{LEGAL_ENTITY.billingModelStatement}</p>
        </section>

        <footer className="border-t border-slate-800 pt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400">
          <span>
            Contact:{" "}
            <a href={`mailto:${LEGAL_ENTITY.supportEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.supportEmail}
            </a>
          </span>
          <div className="flex flex-wrap gap-4">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
              Impressum
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">
              AGB
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.disclaimer} className="hover:text-white underline">
              Disclaimer
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="text-amber-300 hover:underline">
              Verträge hier kündigen
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

