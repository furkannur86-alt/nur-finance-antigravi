import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export const metadata: Metadata = {
  title: "AGB & Terms of Service",
  description: `SaaS Terms of Service (AGB) for ${LEGAL_ENTITY.brandName} (${LEGAL_ENTITY.canonicalOrigin}) including Stripe EUR/USD billing, §312k BGB cancellation, §32 KWG and §2 StBerG boundaries.`,
};

export default function AGBPage() {
  return (
    <div className="h-dvh overflow-y-auto overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="min-h-dvh max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-mono text-emerald-400 hover:underline">
            &larr; Return to {LEGAL_ENTITY.brandName}
          </Link>
          <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-400">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
              Impressum (§5 DDG)
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy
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
            Allgemeine Geschäftsbedingungen (AGB)
          </span>
          <h1 className="text-3xl font-extrabold text-white">
            SaaS Terms of Service &amp; Subscription Conditions
          </h1>
          <p className="text-xs text-slate-400">
            Provider: {LEGAL_ENTITY.legalName} · {LEGAL_ENTITY.city}, {LEGAL_ENTITY.countryLabel} ·{" "}
            {LEGAL_ENTITY.canonicalOrigin}
          </p>
        </header>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">§ 1 Scope &amp; SaaS Platform</h2>
          <p className="text-slate-200">
            These Terms govern access to the <strong>{LEGAL_ENTITY.brandName}</strong> Software-as-a-Service (SaaS)
            quantitative analytics, charting, geopolitical telemetry, and financial media platform operated at{" "}
            <code>{LEGAL_ENTITY.canonicalOrigin}</code>.
          </p>
          <p className="text-slate-300">{LEGAL_ENTITY.registrationNote}</p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            § 2 Subscription Tiers &amp; EU Geo-Blocking Compliance (Reg. (EU) 2018/302)
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              <strong>Observer (€0):</strong> Free research terminal, 3D globe preview, keyless delayed data,{" "}
              <code>/tools</code> educational calculators, and 5 free-tier AI queries per day.
            </li>
            <li>
              <strong>Pro Charting (€49/mo · €468/yr):</strong> Multi-chart terminal, 30 quant functions, OPS Paper Sandbox, BYOK market connector, and 100 AI queries per day.
            </li>
            <li>
              <strong>Quant &amp; Macro Pro (€149/mo · €1,188/yr or €99/mo billed annually):</strong> Full 32-panel workstation, IASAM Bayesian regimes, 100K Sobol CVaR, HRP, SEC XBRL forensics, and 500 AI queries per day (30/day frontier reasoning cap).
            </li>
            <li>
              <strong>Institutional (€449/mo · 3 seats), Enterprise Team (€999/mo · 5–10 seats) &amp; Sovereign B2B:</strong> Team workspaces, REST Signal API, and contracted B2B Sovereign OSINT / NUR-FCDS SLA deployments.
            </li>
          </ul>
          <p className="text-xs text-slate-400 pt-2">
            In compliance with Regulation (EU) 2018/302, all EU-27 and EEA member states receive a single uniform EUR pricing schedule. Non-EU localized Purchasing Power Parity (PPP) zones require a locally issued payment card BIN.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            § 3 Stripe EUR/USD Payment Rails &amp; BYOK Data Keys
          </h2>
          <p className="text-slate-200">{LEGAL_ENTITY.billingModelStatement}</p>
          <p className="text-slate-300">
            Paid plans support Bring-Your-Own-Key (BYOK) connectors for third-party market data providers (e.g., Finnhub, Polygon, Alpaca). Third-party exchange data subscriptions remain the sole responsibility of the user.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            § 4 Right of Cancellation (§312k BGB — Verträge hier kündigen)
          </h2>
          <p className="text-slate-200">
            Recurring monthly and annual subscriptions renew automatically at the end of the selected billing cycle unless cancelled beforehand. Customers may cancel at any time with immediate effect at the end of the active billing period via the statutory one-click cancellation page:{" "}
            <Link href={LEGAL_ENTITY.cancellationPath} className="text-amber-300 underline font-semibold">
              {LEGAL_ENTITY.cancellationPath} (Verträge hier kündigen)
            </Link>
            .
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            § 5 Non-Custodial Analytics &amp; Tax Boundary (§32 KWG / §2 StBerG)
          </h2>
          <p className="text-slate-200">{LEGAL_ENTITY.tradingSandboxNotice}</p>
          <p className="text-slate-200">{LEGAL_ENTITY.taxToolBoundaryNotice}</p>
          <p className="text-slate-300">{LEGAL_ENTITY.aiDisclosureNotice}</p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">
            § 6 Cloud Loyalty Credits (PSD2 Art. 3(k)) — Zero Cryptomining Policy
          </h2>
          <p className="text-slate-300">
            Platform loyalty credits (NCC) are strictly non-transferable, closed-loop SaaS tier discount credits under EU PSD2 Article 3(k). They have zero external fiat or crypto redemption value. NUR Finance strictly prohibits and never executes client-side cryptomining, PoUW hashing, or token minting on user devices.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#090d16] p-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-emerald-400">§ 7 Governing Law &amp; Contact</h2>
          <p className="text-slate-300">
            Subject to mandatory consumer protection laws in the user&apos;s EU Member State of residence, these terms are governed by the laws of the Federal Republic of Germany ({LEGAL_ENTITY.city}). Inquiries:{" "}
            <a href={`mailto:${LEGAL_ENTITY.supportEmail}`} className="text-emerald-300 underline">
              {LEGAL_ENTITY.supportEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
