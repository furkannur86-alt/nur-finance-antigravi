"use client";

import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { REGIONAL_DISTRIBUTION_MATRIX } from "@/lib/media/omnichannelCatalog";

const PIPELINE_STEPS = [
  { step: "01", title: "Zero-Key Veri Çekimi (06:00 UTC)", detail: "Frankfurter ECB FX, Binance Public, Yahoo Chart v8, World Bank & Mathematica 13.2 latest.json" },
  { step: "02", title: "Google Flow B-Roll + Pillow Sayısal Kilitleme", detail: "Değişmeli stüdyo planları üzerinde %100 deterministik fiyat ve endeks overlay grafikleri" },
  { step: "03", title: "8 Bölgesel Seslendirme (edge-tts) + FFmpeg Çoklu Format", detail: "Tek üretimden 1080×1920 (9:16), 1920×1080 (16:9) ve 1080×1080 (1:1) çıktı + QR/URL /reports yönlendirmesi" },
  { step: "04", title: "Çoklu Platform Dağıtımı + Günlük PDF Üretimi", detail: "YouTube, TikTok, LinkedIn, Reels, X, Douyin/Bilibili, ShareChat/Moj, LINE VOOM & Snapchat + /api/reports/daily PDF" },
];

export default function InternalMediaPipelineAdminPage() {
  return (
    <div className="min-h-screen bg-[#05070b] text-[#eef0f6] font-mono p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <EagleCrest size={28} />
            <div>
              <h1 className="text-lg font-extrabold text-amber-300">
                INTERNAL STUDIO PIPELINE — /admin/media-pipeline
              </h1>
              <p className="text-xs text-slate-400">
                Müşteriye kapalı teknik üretim mutfağı. Müşteri galerisi: /tv &amp; /media | Raporlar: /reports
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Link href="/tv" className="px-3 py-1.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
              📺 Müşteri Görünümü (/tv)
            </Link>
            <Link href="/reports" className="px-3 py-1.5 rounded bg-amber-400 text-black font-bold">
              📥 /reports
            </Link>
          </div>
        </header>

        <section className="rounded-xl border border-white/10 bg-[#0a0f1a] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">quark19 Üretim Hattı (daily_shorts.py)</h2>
            <span className="text-xs text-emerald-400">scripts/quark19-media/daily_shorts.py --aspect 9:16|16:9|1:1</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {PIPELINE_STEPS.map((s) => (
              <div key={s.step} className="p-3.5 rounded-lg bg-[#060a12] border border-white/10 space-y-1.5">
                <div className="text-xs text-emerald-400 font-bold">STEP {s.step}</div>
                <div className="text-xs font-bold text-white">{s.title}</div>
                <div className="text-[11px] text-slate-400 leading-relaxed">{s.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#0a0f1a] p-5 space-y-4 overflow-x-auto">
          <h2 className="text-sm font-bold text-white">8 Bölgesel Pazar Çoklu Platform &amp; Ses Matrisi</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 pr-4">Pazar</th>
                <th className="py-2 pr-4">Dil</th>
                <th className="py-2 pr-4">Yerel Varlıklar</th>
                <th className="py-2 pr-4">Dağıtım Platformları</th>
                <th className="py-2 pr-4">Formatlar</th>
                <th className="py-2">Dahili Ses Motoru (edge-tts)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {REGIONAL_DISTRIBUTION_MATRIX.map((r) => (
                <tr key={r.region}>
                  <td className="py-2.5 pr-4 font-bold text-white">{r.flag} {r.marketName}</td>
                  <td className="py-2.5 pr-4 text-cyan-300">{r.language}</td>
                  <td className="py-2.5 pr-4 text-slate-300">{r.localAssets.join(", ")}</td>
                  <td className="py-2.5 pr-4 text-emerald-300">{r.platforms.join(", ")}</td>
                  <td className="py-2.5 pr-4 text-amber-300">{r.aspectFormats.join(" · ")}</td>
                  <td className="py-2.5 text-slate-400">{r.voiceProfileInternal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
