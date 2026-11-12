import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export const metadata: Metadata = {
  title: "Privacy Policy (GDPR / DSGVO)",
  description: `GDPR / DSGVO privacy policy for ${LEGAL_ENTITY.brandName} (${LEGAL_ENTITY.canonicalOrigin}).`,
};

export default function PrivacyPage() {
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
            <Link href={LEGAL_ENTITY.legalRoutes.disclaimer} className="hover:text-white underline">
              Disclaimer
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="text-amber-300 hover:underline">
              Verträge hier kündigen
            </Link>
          </div>
        </div>

        <header className="space-y-2 border-b border-slate-800 pb-6">
          <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400">
            Datenschutzerklärung / GDPR (EU) 2016/679
          </span>
          <h1 className="text-3xl font-extrabold text-white">Privacy Policy</h1>
        </header>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">1. Data Controller (Art. 4(7) GDPR)</h2>
          <p className="text-slate-200">
            <strong>{LEGAL_ENTITY.brandName}</strong> — {LEGAL_ENTITY.legalName}
          </p>
          <p className="text-slate-300">{LEGAL_ENTITY.postalAddressPlaceholder}</p>
          <p className="text-slate-300">
            Privacy &amp; Compliance Contact:{" "}
            <a href={`mailto:${LEGAL_ENTITY.complianceEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.complianceEmail}
            </a>
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">2. Categories of Data &amp; Legal Bases (Art. 6 GDPR)</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              <strong>Account Authentication (Art. 6(1)(b) GDPR):</strong> Email address and session tokens processed via Supabase Authentication to provide terminal workspace access.
            </li>
            <li>
              <strong>Subscription Billing (Art. 6(1)(b) &amp; (c) GDPR):</strong> EUR/USD SaaS payments, VAT/country parity metadata, and invoices are processed by Stripe. Payment card numbers are tokenized directly by Stripe and are never stored on NUR Finance servers.
            </li>
            <li>
              <strong>BYOK API Keys &amp; Local Calculations (Art. 25 GDPR — Privacy by Design):</strong> User-supplied market data keys (Finnhub, Polygon, Alpaca) and backtesting scripts remain local to your browser runtime or encrypted vault and are never used to harvest strategy alpha.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">3. Your GDPR Rights (Art. 15–21 &amp; Art. 77 GDPR)</h2>
          <p className="text-slate-300">
            You have the right to request access (Art. 15), rectification (Art. 16), erasure / account deletion (Art. 17), restriction of processing (Art. 18), data portability (Art. 20), and objection (Art. 21), as well as the right to lodge a complaint with a supervisory data protection authority.
          </p>
          <p className="text-slate-300 pt-1">
            To exercise any data rights or request immediate account erasure, email{" "}
            <a href={`mailto:${LEGAL_ENTITY.complianceEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.complianceEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
