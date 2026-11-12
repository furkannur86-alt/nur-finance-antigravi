import Link from "next/link";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function WiderrufPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="min-h-dvh max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-mono text-emerald-400 hover:underline">
            &larr; Return to {LEGAL_ENTITY.brandName}
          </Link>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-400">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
              Impressum (§5 DDG)
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">
              AGB
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy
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
            Widerrufsbelehrung &amp; Kündigungsrecht · §§ 355, 312g, 312k BGB
          </span>
          <h1 className="text-3xl font-extrabold text-white">
            Statutory Right of Withdrawal &amp; Subscription Cancellation
          </h1>
          <p className="text-xs text-slate-400">
            Provider: {LEGAL_ENTITY.legalName} · {LEGAL_ENTITY.city}, {LEGAL_ENTITY.countryLabel} ·{" "}
            {LEGAL_ENTITY.canonicalOrigin}
          </p>
        </header>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            1. Widerrufsrecht / Statutory Right of Withdrawal (§ 355 BGB)
          </h2>
          <p className="text-slate-200">
            If you conclude a paid SaaS subscription contract with{" "}
            <strong>{LEGAL_ENTITY.brandName}</strong> as a consumer within the meaning of § 13 BGB,
            you have the statutory right to withdraw from this contract within{" "}
            <strong>fourteen (14) days</strong> without giving any reason.
          </p>
          <p className="text-slate-300">
            The withdrawal period is fourteen days from the day of the conclusion of the contract. To
            exercise your right of withdrawal, you must inform us ({LEGAL_ENTITY.legalName},{" "}
            {LEGAL_ENTITY.postalAddressPlaceholder}, Support:{" "}
            <a href={`mailto:${LEGAL_ENTITY.supportEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.supportEmail}
            </a>
            , Compliance:{" "}
            <a
              href={`mailto:${LEGAL_ENTITY.complianceEmail}`}
              className="text-emerald-300 underline"
            >
              {LEGAL_ENTITY.complianceEmail}
            </a>
            ) of your decision to withdraw from this contract by an unequivocal statement (e.g., an
            email or postal letter). You may use the model withdrawal form below, though it is not
            obligatory.
          </p>
          <p className="text-xs text-slate-400">
            To meet the withdrawal deadline, it is sufficient for you to send your communication
            concerning your exercise of the right of withdrawal before the withdrawal period has
            expired.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            2. Consequences of Withdrawal &amp; Digital Service Provision (§§ 357, 356 Abs. 5, 312g BGB)
          </h2>
          <p className="text-slate-200">
            If you withdraw from this contract in accordance with § 355 BGB, we shall reimburse to you
            all payments received from you without undue delay and in any event not later than
            fourteen (14) days from the day on which we are informed about your decision to withdraw.
            We will carry out such reimbursement via Stripe using the same means of payment as you
            used for the initial transaction, without charging any reimbursement fees.
          </p>
          <p className="text-slate-300">
            <strong>Notice on Immediate Digital Provision (§ 356 Abs. 5 &amp; § 312g BGB):</strong>{" "}
            For contracts involving the immediate supply of digital analytics content or SaaS access
            before the expiry of the withdrawal period, the statutory right of withdrawal may expire
            early where the consumer has expressly consented to immediate performance prior to expiry
            of the withdrawal period and acknowledged the loss of the right of withdrawal upon
            complete or commenced performance, or where statutory exceptions under § 312g Abs. 2 BGB
            apply. Commercial / B2B agreements (§ 14 BGB, including Institutional &amp; Sovereign B2B
            contracts) are not subject to consumer withdrawal rights under § 355 BGB.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            3. Direct Online Cancellation (§ 312k BGB — Verträge hier kündigen)
          </h2>
          <p className="text-slate-200">
            Independently of the 14-day statutory withdrawal right, you may terminate your recurring
            Stripe EUR/USD SaaS subscription at any time without login barriers via our statutory
            cancellation flow:
          </p>
          <div className="pt-1">
            <Link
              href={LEGAL_ENTITY.cancellationPath}
              className="inline-block px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Verträge hier kündigen ({LEGAL_ENTITY.cancellationPath})
            </Link>
          </div>
          <p className="text-slate-300">
            Ordinary cancellations take effect at the close of the current paid billing cycle;
            extraordinary cancellations for statutory cause take effect immediately upon notice.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            4. Model Withdrawal Form (Muster-Widerrufsformular)
          </h2>
          <div className="rounded-lg bg-[#050811] border border-slate-800 p-4 text-xs text-slate-300 space-y-2 font-mono">
            <p>
              To: {LEGAL_ENTITY.legalName}, {LEGAL_ENTITY.postalAddressPlaceholder} (Email:{" "}
              {LEGAL_ENTITY.supportEmail})
            </p>
            <p>
              I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract for the
              provision of the following NUR Finance SaaS subscription service:
            </p>
            <p>— Ordered on (*) / Received on (*):</p>
            <p>— Name of consumer(s):</p>
            <p>— Account / Stripe Billing Email:</p>
            <p>— Date &amp; Signature (only if notified on paper):</p>
            <p className="text-slate-500">(*) Delete as appropriate.</p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-xs text-slate-300 leading-relaxed">
          <h2 className="text-sm font-bold text-emerald-400">
            5. Payment Rails &amp; Regulatory Scope
          </h2>
          <p>{LEGAL_ENTITY.billingModelStatement}</p>
          <p>{LEGAL_ENTITY.tradingSandboxNotice}</p>
          <p>{LEGAL_ENTITY.taxToolBoundaryNotice}</p>
        </section>
      </div>
    </div>
  );
}
