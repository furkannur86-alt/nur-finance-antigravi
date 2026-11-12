"use client";

/**
 * /pricing pazarlama sayfasi.
 * PricingPanel SSOT bilesenini sarmalar, Stripe checkout linklerini icerir,
 * ve §312k BGB geregi /cancel-subscription sayfasina link verir.
 */

import Link from "next/link";
import PricingPanel from "@/components/pricing/PricingPanel";

export default function PricingPageClient() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      {/* Basit navigasyon */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#06080d]/95 backdrop-blur-md px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono font-black text-sm tracking-widest text-emerald-400 group-hover:text-emerald-300 transition-colors">
            NUR FINANCE
          </span>
        </Link>
        <div className="flex items-center gap-4 text-xs font-mono">
          <Link href="/terminal" className="text-slate-400 hover:text-white transition-colors">
            Terminal
          </Link>
          <Link href="/auth/login" className="px-3 py-1.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors">
            Login
          </Link>
        </div>
      </nav>

      {/* PricingPanel SSOT bileiseni */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <PricingPanel />
      </main>

      {/* Yasal footer: §312k BGB iptal linki ve feragatname */}
      <footer className="border-t border-white/10 bg-[#05070b] px-6 py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/cancel-subscription" className="hover:text-white transition-colors">
              Abonnement kuendigen (§312k BGB)
            </Link>
            <Link href="/agb" className="hover:text-white transition-colors">
              AGB
            </Link>
            <Link href="/datenschutz" className="hover:text-white transition-colors">
              Datenschutz
            </Link>
            <Link href="/impressum" className="hover:text-white transition-colors">
              Impressum
            </Link>
            <Link href="/widerruf" className="hover:text-white transition-colors">
              Widerrufsbelehrung
            </Link>
          </div>
          <p className="text-slate-600 text-center sm:text-right max-w-md">
            NUR Finance uebermittelt keine Anlageberatung. Alle Daten dienen ausschliesslich Informationszwecken.
          </p>
        </div>
      </footer>
    </div>
  );
}
