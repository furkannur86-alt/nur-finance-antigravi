"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo } from "react";
import EagleCrest from "@/components/ui/EagleCrest";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import { buildGeoFinancialSignals } from "@/lib/geo/geoFinancialBridge";
import { useIDEStore } from "@/stores/useIDEStore";

const NurEarth3DGlobe = dynamic(() => import("@/components/geopolitics/NurEarth3DGlobe"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[540px] flex items-center justify-center bg-[#04070f] text-xs font-mono text-emerald-400">
      Initializing 3D Geo-Financial Globe (Three.js + 16 Sensor Layers)...
    </div>
  ),
});

export default function EarthDemoPage() {
  const { setActiveGeoEvent } = useIDEStore();
  const topSignals = useMemo(() => buildGeoFinancialSignals().slice(0, 6), []);

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#030712] text-slate-100">
      <header className="border-b border-slate-800 bg-[#060a14]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <EagleCrest size={26} />
            <span className="font-mono font-black tracking-wider text-white text-sm">
              NUR <span className="text-emerald-400">EARTH 3D</span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-300">
            <Link href="/media" className="hover:text-emerald-400">
              Media
            </Link>
            <Link href="/reports" className="hover:text-emerald-400">
              Reports
            </Link>
            <Link href="/tools" className="hover:text-emerald-400">
              Free Tools
            </Link>
            <Link href="/cyber-defense" className="hover:text-emerald-400">
              RetailShield
            </Link>
            <Link href="/pricing" className="hover:text-emerald-400">
              Pricing
            </Link>
            <Link
              href="/terminal"
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
            >
              Launch Terminal →
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
              LIVE UNREGISTERED PREVIEW · TRIPLE-SYNC GEO-FINANCIAL ENGINE
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Interactive 3D Geo-Financial Globe
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Explore live maritime chokepoints, energy corridors, seismic/nuclear telemetry, and sovereign risk arcs. Click any signal below to launch Triple-Sync inside the full terminal.
            </p>
          </div>
          <Link
            href="/terminal?view=geopolitics"
            className="px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-mono font-bold text-emerald-300"
          >
            Open Full Terminal War Room →
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-800 overflow-hidden bg-[#04070f] h-[540px] sm:h-[620px]">
          <NurEarth3DGlobe />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-400">
              Priority GeoFinancialSignal Arcs (Click to Fly &amp; Open in Terminal)
            </h2>
            <span className="text-[11px] font-mono text-slate-500">
              PriorityScore = 0.45·Risk + 0.30·VolShock + 0.25·Recency
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topSignals.map((sig) => (
              <div
                key={sig.id}
                className="rounded-xl border border-slate-800 bg-[#090d16] p-4 flex flex-col justify-between gap-3 hover:border-emerald-500/40 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
                      {sig.assetCategory} · SEV {sig.severity}
                    </span>
                    <span className="text-emerald-400 font-bold">{sig.primaryTicker}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{sig.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{sig.causalMechanism}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setActiveGeoEvent(sig)}
                    className="text-cyan-300 hover:underline"
                  >
                    Fly Globe Here
                  </button>
                  <Link
                    href={`/terminal?arc=${encodeURIComponent(sig.id)}&symbol=${encodeURIComponent(sig.primaryTicker)}`}
                    className="text-emerald-400 font-bold hover:underline"
                  >
                    Open Triple-Sync →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-slate-800 pt-5 pb-8 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-3">
          <span>{LEGAL_ENTITY.tradingSandboxNotice}</span>
          <div className="flex gap-4 font-mono">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-slate-300">
              Impressum
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-slate-300">
              Privacy
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-slate-300">
              AGB
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}

