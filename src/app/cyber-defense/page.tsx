"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import {
  auditPortfolioExchangeExposure,
  evaluateExchangeSecurityScore,
  scanPhishingUrl,
  type ExchangeSecurityChecklist,
} from "@/lib/security/retailShield";

const DEFAULT_CHECKLIST: ExchangeSecurityChecklist = {
  hardwareFido2Enforced: true,
  antiPhishingCodeSet: true,
  withdrawalAddressWhitelist: false,
  apiKeysReadOnlyAndIpBound: true,
  coldWalletAllocationPct: 60,
  uniquePasswordManagerUsed: true,
  dedicatedFinanceEmailAlias: false,
  sessionTimeoutUnder30Min: true,
};

export default function CyberDefenseHybridPage() {
  const [checklist, setChecklist] = useState<ExchangeSecurityChecklist>(DEFAULT_CHECKLIST);
  const [scanUrl, setScanUrl] = useState("https://binanse-login.xyz/auth");
  const [primaryCexPct, setPrimaryCexPct] = useState(45);
  const [coldPct, setColdPct] = useState(35);
  const [intakeSent, setIntakeSent] = useState(false);

  const securityAudit = useMemo(() => evaluateExchangeSecurityScore(checklist), [checklist]);
  const phishingResult = useMemo(() => scanPhishingUrl(scanUrl), [scanUrl]);
  const exposureAudit = useMemo(
    () =>
      auditPortfolioExchangeExposure([
        { venue: "Primary CEX", type: "CEX", allocationPct: primaryCexPct, proofOfReservesVerified: false },
        { venue: "Hardware Cold Vault", type: "HARDWARE_SELF_CUSTODY", allocationPct: coldPct, proofOfReservesVerified: true },
        {
          venue: "Tier-1 Regulated Broker",
          type: "TIER1_REGULATED_BROKER",
          allocationPct: Math.max(0, 100 - primaryCexPct - coldPct),
          proofOfReservesVerified: true,
        },
      ]),
    [primaryCexPct, coldPct]
  );

  return (
    <div className="min-h-screen bg-[#06080f] text-[#eef0f6] font-sans">
      <header className="border-b border-cyan-500/20 bg-[#080c15]/95 backdrop-blur px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-wider text-sm">
            <EagleCrest size={26} />
            <span>NUR CYBER DEFENSE</span>
          </Link>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
            FINTECH &amp; INSTITUTIONAL SECURITY
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <Link href="/tools" className="px-2.5 py-1 rounded border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10">
            Free Tools
          </Link>
          <Link href="/terminal/pro?view=cyber-radar" className="px-3 py-1 rounded bg-cyan-500 text-black font-bold">
            Live Cyber Radar ➔
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-8">
        {/* Hero */}
        <section className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#0b1324] via-[#070b14] to-[#0a0f1d] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-[11px] font-mono text-red-300">
              CISA KEV • RIPE ATLAS BGP • TELEGEOGRAPHY SUBMARINE CORRIDORS
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Finansal Kurumlar, Hedge Fonlar ve Kripto Yatırımcıları İçin Siber Savunma Merkezi
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Kurumsal müşteriler için 24 saat SLA&apos;lı olay analizi, BGP rota anomalisi takibi ve denizaltı fiber koridor izleme; bireysel yatırımcılar için ücretsiz anlık Borsa Güvenlik Puanı, Kimlik Avı Tarayıcı ve Karşı Taraf Yoğunlaşma Testi.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono text-xs shrink-0 w-full lg:w-auto">
            <div className="p-3 rounded-xl bg-black/50 border border-cyan-500/20">
              <div className="text-slate-400">TELEMETRİ</div>
              <div className="text-lg font-bold text-cyan-300">RIPE + KEV</div>
              <div className="text-[10px] text-slate-500">Kamusal + API Akışı</div>
            </div>
            <div className="p-3 rounded-xl bg-black/50 border border-amber-500/20">
              <div className="text-slate-400">KURUMSAL SLA</div>
              <div className="text-lg font-bold text-amber-300">24 Saat</div>
              <div className="text-[10px] text-slate-500">Best-Effort Öncelikli</div>
            </div>
          </div>
        </section>

        {/* Retail Security Shield Interactive Suite */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 1. Exchange Security Score */}
          <div className="lg:col-span-6 bg-[#0b101b] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold font-mono text-cyan-300">1. BORSA &amp; ARACI KURUM GÜVENLİK PUANI</h2>
                <p className="text-[11px] text-slate-400">8 katmanlı kurumsal saklama &amp; 2FA denetimi</p>
              </div>
              <div className="text-right font-mono">
                <div className="text-2xl font-extrabold text-white">
                  {securityAudit.score}/100 <span className="text-cyan-400">({securityAudit.grade})</span>
                </div>
                <div className="text-[10px] text-amber-300">{securityAudit.riskTier}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {(
                [
                  ["hardwareFido2Enforced", "Hardware FIDO2 / YubiKey 2FA"],
                  ["withdrawalAddressWhitelist", "24h Çekim Adresi Whitelist"],
                  ["apiKeysReadOnlyAndIpBound", "API Salt-Okunur + IP Kısıtı"],
                  ["antiPhishingCodeSet", "Anti-Phishing E-posta Kodu"],
                  ["uniquePasswordManagerUsed", "24+ Krk. Benzersiz Şifre"],
                  ["dedicatedFinanceEmailAlias", "İzole Finans E-posta Takma Adı"],
                  ["sessionTimeoutUnder30Min", "<30 dk Oturum Zaman Aşımı"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 p-2 rounded bg-slate-900/70 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(checklist[key])}
                    onChange={(e) => setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))}
                    className="accent-cyan-400"
                  />
                  <span>{label}</span>
                </label>
              ))}
              <label className="p-2 rounded bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2">
                <span>Soğuk Cüzdan %</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={checklist.coldWalletAllocationPct}
                  onChange={(e) =>
                    setChecklist((prev) => ({ ...prev, coldWalletAllocationPct: Number(e.target.value) }))
                  }
                  className="w-16 px-1.5 py-0.5 rounded bg-black border border-slate-700 font-mono text-right"
                />
              </label>
            </div>

            {securityAudit.remediationSteps.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/25 text-[11px] space-y-1 text-amber-200">
                <div className="font-mono font-bold">ÖNCELİKLİ SERTLEŞTİRME ADIMLARI:</div>
                {securityAudit.remediationSteps.map((s, i) => (
                  <div key={i}>• {s}</div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Phishing Scanner + Exposure */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-[#0b101b] border border-white/10 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold font-mono text-amber-300">2. KİMLİK AVI (PHISHING) &amp; TYPOSQUATTING TARAYICI</h2>
              <input
                value={scanUrl}
                onChange={(e) => setScanUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono text-xs text-white"
              />
              <div className="flex items-center justify-between text-xs font-mono">
                <span>
                  Sonuç:{" "}
                  <strong
                    className={
                      phishingResult.verdict === "SAFE_VERIFIED"
                        ? "text-emerald-400"
                        : phishingResult.verdict === "SUSPICIOUS"
                          ? "text-amber-300"
                          : "text-red-400"
                    }
                  >
                    {phishingResult.verdict}
                  </strong>
                </span>
                <span className="text-slate-400">Risk Puanı: {phishingResult.riskScore}/100</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1">
                {phishingResult.findings.map((f, i) => (
                  <li key={i}>• {f}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b101b] border border-white/10 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold font-mono text-emerald-300">3. KARŞI TARAF BORSA YOĞUNLAŞMA DENETİMİ</h2>
                <span className="font-mono text-xs text-amber-300">Risk: {exposureAudit.concentrationRiskScore}/100</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-400 block">Tek CEX Yoğunlaşma (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={primaryCexPct}
                    onChange={(e) => setPrimaryCexPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Donanım Soğuk Cüzdan (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={coldPct}
                    onChange={(e) => setColdPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
              </div>
              {exposureAudit.warnings.map((w, i) => (
                <div key={i} className="text-[11px] text-rose-300 bg-rose-950/20 border border-rose-500/20 rounded p-2">
                  ⚠ {w}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Institutional Retainer CTA */}
        <section className="rounded-xl border border-cyan-500/25 bg-[#0b101b] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold font-mono text-white">
              KURUMSAL FİNANS SİBER GÜVENLİK &amp; TELEDETEKTE PAKETİ
            </h3>
            <p className="text-xs text-slate-400">
              Bankalar, aracı kurumlar ve fon masaları için 24h SLA olay triyajı + canlı BGP &amp; CISA KEV terminal entegrasyonu.
            </p>
          </div>
          {intakeSent ? (
            <div className="px-3 py-1.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-xs font-mono text-emerald-300">
              ✓ Kurumsal triyaj talebi kaydedildi — Terminal Cyber Radar üzerinden canlı izleyebilirsiniz.
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIntakeSent(true)}
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold shrink-0"
            >
              Kurumsal Değerlendirme Talep Et
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
