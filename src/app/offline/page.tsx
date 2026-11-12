import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function OfflineFallbackPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#030712] text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-[#090d16] p-6 text-center space-y-4">
        <div className="flex justify-center">
          <EagleCrest size={34} />
        </div>
        <span className="inline-block px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono text-amber-300 uppercase">
          Offline Snapshot Mode
        </span>
        <h1 className="text-xl font-extrabold text-white">
          Network Connection Interrupted
        </h1>
        <p className="text-xs text-slate-400 leading-relaxed">
          {LEGAL_ENTITY.brandName} requires an active network connection for live market feeds and Stripe billing synchronization. Reconnect and reload to resume real-time terminal streaming.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link
            href="/terminal"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
          >
            Retry Terminal
          </Link>
          <Link
            href="/tools"
            className="px-4 py-2 rounded-xl border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-semibold"
          >
            Open Local Calculators
          </Link>
        </div>
      </div>
    </div>
  );
}

