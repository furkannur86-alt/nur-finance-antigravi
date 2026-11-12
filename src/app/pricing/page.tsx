import type { Metadata } from "next";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import PricingPanel from "@/components/pricing/PricingPanel";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export const metadata: Metadata = {
  title: "Pricing & Plans — Sovereign Hybrid SaaS",
  description:
    "Transparent EUR/USD SaaS plans for NUR Finance: Observer (€0), Pro Charting (€49/mo), Quant & Macro Pro Hero (€99/mo billed annually), Institutional, and Sovereign B2B.",
};

export default function PricingPage() {
  return (
    <div className="h-dvh overflow-y-auto overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="min-h-dvh flex flex-col">
        <ComplianceBanner compact defaultDismissed />

        <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050811]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <EagleCrest size={28} />
              <span className="font-extrabold tracking-wider text-sm sm:text-base text-white">
                {LEGAL_ENTITY.brandName.toUpperCase()}
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-400">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <Link href="/terminal" className="hover:text-emerald-300 transition-colors">
                Terminal
              </Link>
              <Link href="/tools" className="hover:text-emerald-300 transition-colors">
                Free Tax &amp; Retirement Tools
              </Link>
              <Link href="/cyber-defense" className="hover:text-cyan-300 transition-colors">
                RetailShield
              </Link>
              <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="hover:text-amber-300 transition-colors">
                Cancel Subscription
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/terminal"
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors"
              >
                Launch Free
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <PricingPanel standalone />
        </main>

        <footer className="border-t border-slate-800/80 bg-[#04070e] py-6 px-4 sm:px-6 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p>
              © 2026 {LEGAL_ENTITY.legalName} ({LEGAL_ENTITY.canonicalOrigin}) · {LEGAL_ENTITY.city}
            </p>
            <div className="flex flex-wrap gap-4 font-mono text-[11px]">
              <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
                Impressum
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
              <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="text-amber-300 hover:text-amber-200 underline">
                Verträge hier kündigen
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
