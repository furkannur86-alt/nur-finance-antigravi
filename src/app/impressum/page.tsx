import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export const metadata: Metadata = {
  title: "Impressum (§5 DDG)",
  description: `Statutory provider identification under §5 DDG for ${LEGAL_ENTITY.brandName} (${LEGAL_ENTITY.canonicalOrigin}).`,
};

export default function ImpressumPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="min-h-dvh max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-mono text-emerald-400 hover:underline">
            &larr; Return to {LEGAL_ENTITY.brandName}
          </Link>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-400">
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">
              AGB
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy (GDPR)
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.disclaimer} className="hover:text-white underline">
              Disclaimer
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="text-amber-300 hover:underline">
              Verträge hier kündigen (§312k BGB)
            </Link>
          </div>
        </div>

        <header className="space-y-2 border-b border-slate-800 pb-6">
          <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400">
            Angaben gemäß §5 DDG (Digitale-Dienste-Gesetz)
          </span>
          <h1 className="text-3xl font-extrabold text-white">Impressum &amp; Statutory Notice</h1>
        </header>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">1. Diensteanbieter / Service Provider (§5 DDG)</h2>
          <p>
            <strong>{LEGAL_ENTITY.brandName}</strong> — {LEGAL_ENTITY.legalName}
          </p>
          <p>{LEGAL_ENTITY.postalAddressPlaceholder}</p>
          <p>
            Location: {LEGAL_ENTITY.city}, {LEGAL_ENTITY.countryLabel} ({LEGAL_ENTITY.jurisdictionCountry})
          </p>
          <p className="text-slate-300">
            Tax Office / VKN: <strong className="text-white">{LEGAL_ENTITY.taxOffice}</strong> · VKN:{" "}
            <code className="text-emerald-300">{LEGAL_ENTITY.taxId}</code> · Est. {LEGAL_ENTITY.incorporationDate}
          </p>
          <p className="text-slate-300 text-xs">
            NACE {LEGAL_ENTITY.naceCode}: {LEGAL_ENTITY.naceDescription}
          </p>
          <p>
            Canonical Platform Domain:{" "}
            <code className="text-emerald-300">{LEGAL_ENTITY.canonicalOrigin}</code>
          </p>
          <p className="text-slate-300 pt-1">{LEGAL_ENTITY.registrationNote}</p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">2. Contact &amp; Compliance Channels</h2>
          <p>
            Customer &amp; Billing Support:{" "}
            <a href={`mailto:${LEGAL_ENTITY.supportEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.supportEmail}
            </a>
          </p>
          <p>
            Regulatory &amp; Legal Compliance:{" "}
            <a href={`mailto:${LEGAL_ENTITY.complianceEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.complianceEmail}
            </a>
          </p>
          <p>
            Security Disclosure:{" "}
            <a href={`mailto:${LEGAL_ENTITY.securityEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.securityEmail}
            </a>
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">3. Payment Rails &amp; Stripe SaaS Disclosure</h2>
          <p className="text-slate-200">{LEGAL_ENTITY.billingModelStatement}</p>
          <p className="text-xs text-slate-400 pt-1">
            Subscriptions may be cancelled directly online with one click via{" "}
            <Link href={LEGAL_ENTITY.cancellationPath} className="text-amber-300 underline">
              {LEGAL_ENTITY.cancellationPath} (Verträge hier kündigen — §312k BGB)
            </Link>
            .
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            4. Regulatory Boundaries (§32 KWG, §2 StBerG, EU AI Act Art. 50)
          </h2>
          <p className="text-slate-200">{LEGAL_ENTITY.tradingSandboxNotice}</p>
          <p className="text-slate-200">{LEGAL_ENTITY.taxToolBoundaryNotice}</p>
          <p className="text-slate-300">{LEGAL_ENTITY.aiDisclosureNotice}</p>
        </section>
      </div>
    </div>
  );
}
