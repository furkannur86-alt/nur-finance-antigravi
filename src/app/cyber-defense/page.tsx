"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import {
  auditPortfolioExchangeExposure,
  evaluateExchangeSecurityScore,
  scanPhishingUrl,
  type CustodyAllocation,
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

const DEFAULT_ALLOCATIONS: CustodyAllocation[] = [
  { venue: "Primary CEX", type: "CEX", allocationPct: 45, proofOfReservesVerified: false },
  { venue: "Hardware Cold Vault", type: "HARDWARE_SELF_CUSTODY", allocationPct: 35, proofOfReservesVerified: true },
  { venue: "Tier-1 Regulated Broker", type: "TIER1_REGULATED_BROKER", allocationPct: 20, proofOfReservesVerified: true },
];

function parseSafePct(raw: string, fallback = 0): number {
  if (raw.trim() === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(0, Math.min(100, parsed));
}

export default function CyberDefenseHybridPage() {
  const [checklist, setChecklist] = useState<ExchangeSecurityChecklist>(DEFAULT_CHECKLIST);
  const [scanUrl, setScanUrl] = useState("https://binanse-login.xyz/auth");
  const [allocations, setAllocations] = useState<CustodyAllocation[]>(DEFAULT_ALLOCATIONS);

  // New custom venue form
  const [newVenueName, setNewVenueName] = useState("");
  const [newVenueType, setNewVenueType] = useState<CustodyAllocation["type"]>("CEX");
  const [newVenuePct, setNewVenuePct] = useState(10);
  const [newVenuePor, setNewVenuePor] = useState(false);

  // Institutional Assessment Intake State
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [assessmentScope, setAssessmentScope] = useState("BGP/RPKI + CISA KEV Feed");
  const [formError, setFormError] = useState<string | null>(null);
  const [intakeRefId, setIntakeRefId] = useState<string | null>(null);

  const securityAudit = useMemo(() => evaluateExchangeSecurityScore(checklist), [checklist]);
  const phishingResult = useMemo(() => scanPhishingUrl(scanUrl), [scanUrl]);
  const exposureAudit = useMemo(() => auditPortfolioExchangeExposure(allocations), [allocations]);

  const totalAllocationPct = useMemo(
    () => allocations.reduce((sum, item) => sum + (Number.isFinite(item.allocationPct) ? item.allocationPct : 0), 0),
    [allocations]
  );
  const allocationMismatch = Math.abs(totalAllocationPct - 100) > 0.01;

  const updateAllocation = (index: number, patch: Partial<CustodyAllocation>) => {
    setAllocations((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  };

  const handleAddVenue = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newVenueName.trim();
    if (!trimmed) return;
    setAllocations((prev) => [
      ...prev,
      {
        venue: trimmed,
        type: newVenueType,
        allocationPct: Math.max(0, Math.min(100, newVenuePct)),
        proofOfReservesVerified: newVenuePor,
      },
    ]);
    setNewVenueName("");
  };

  const handleAssessmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOrg = orgName.trim();
    const cleanEmail = contactEmail.trim();
    if (cleanOrg.length < 2) {
      setFormError("Lütfen geçerli bir kurum / masa adı girin.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError("Lütfen geçerli bir kurumsal e-posta adresi girin.");
      return;
    }
    setFormError(null);
    setIntakeRefId(`NUR-CD-${Date.now().toString(36).toUpperCase()}`);
  };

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
          <Link href="/terminal?view=cyber-radar" className="px-3 py-1 rounded bg-cyan-500 text-black font-bold">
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
              Kurumsal müşteriler için olay triyajı, BGP rota anomalisi takibi ve denizaltı fiber koridor izleme; bireysel yatırımcılar için ücretsiz anlık Borsa Güvenlik Puanı, Kimlik Avı Tarayıcı ve Karşı Taraf Yoğunlaşma Testi.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono text-xs shrink-0 w-full lg:w-auto">
            <div className="p-3 rounded-xl bg-black/50 border border-cyan-500/20">
              <div className="text-slate-400">TELEMETRİ</div>
              <div className="text-lg font-bold text-cyan-300">RIPE + KEV</div>
              <div className="text-[10px] text-slate-500">Kamusal + API Akışı</div>
            </div>
            <div className="p-3 rounded-xl bg-black/50 border border-amber-500/20">
              <div className="text-slate-400">KURUMSAL TRİYAJ</div>
              <div className="text-lg font-bold text-amber-300">24 Saat</div>
              <div className="text-[10px] text-slate-500">Öncelikli İnceleme</div>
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
                    setChecklist((prev) => ({
                      ...prev,
                      coldWalletAllocationPct: parseSafePct(e.target.value, 0),
                    }))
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
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold font-mono text-emerald-300">3. KARŞI TARAF BORSA YOĞUNLAŞMA DENETİMİ</h2>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className={allocationMismatch ? "text-rose-400" : "text-emerald-400"}>
                    Toplam: %{totalAllocationPct.toFixed(0)}
                  </span>
                  <span className="text-amber-300">Risk: {exposureAudit.concentrationRiskScore}/100</span>
                </div>
              </div>

              {allocationMismatch && (
                <div className="text-[11px] text-amber-300 bg-amber-950/30 border border-amber-500/30 rounded p-2 font-mono">
                  ⚠ Portföy dağılım toplamı %{totalAllocationPct.toFixed(1)} (hedef: %100). Tutarlı yoğunlaşma denetimi için payları %100&apos;e tamamlayın.
                </div>
              )}

              <div className="space-y-2 text-xs">
                {allocations.map((alloc, idx) => (
                  <div key={`${alloc.venue}-${idx}`} className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 space-y-2">
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <input
                        value={alloc.venue}
                        onChange={(e) => updateAllocation(idx, { venue: e.target.value })}
                        placeholder="Mekan / Borsa adı"
                        className="col-span-5 px-2 py-1 rounded bg-black border border-slate-700 font-mono text-xs"
                      />
                      <select
                        value={alloc.type}
                        onChange={(e) =>
                          updateAllocation(idx, { type: e.target.value as CustodyAllocation["type"] })
                        }
                        className="col-span-4 px-1.5 py-1 rounded bg-black border border-slate-700 font-mono text-[11px]"
                      >
                        <option value="CEX">CEX</option>
                        <option value="HOT_WALLET">Hot Wallet</option>
                        <option value="HARDWARE_SELF_CUSTODY">Cold Self-Custody</option>
                        <option value="TIER1_REGULATED_BROKER">Regulated Broker</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={alloc.allocationPct}
                        onChange={(e) =>
                          updateAllocation(idx, { allocationPct: parseSafePct(e.target.value, 0) })
                        }
                        className="col-span-2 px-1.5 py-1 rounded bg-black border border-slate-700 font-mono text-right"
                      />
                      <button
                        type="button"
                        disabled={allocations.length <= 1}
                        onClick={() => setAllocations((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-1 text-slate-500 hover:text-rose-400 disabled:opacity-30 font-mono text-xs"
                        title="Sil"
                      >
                        ✕
                      </button>
                    </div>
                    <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(alloc.proofOfReservesVerified)}
                        onChange={(e) =>
                          updateAllocation(idx, { proofOfReservesVerified: e.target.checked })
                        }
                        className="accent-emerald-400"
                      />
                      <span>Bağımsız Proof-of-Reserves (PoR) / Denetim Doğrulandı</span>
                    </label>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddVenue} className="pt-2 border-t border-white/10 grid grid-cols-12 gap-2 text-xs items-center">
                <input
                  value={newVenueName}
                  onChange={(e) => setNewVenueName(e.target.value)}
                  placeholder="Yeni Borsa / Cüzdan"
                  className="col-span-4 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono"
                />
                <select
                  value={newVenueType}
                  onChange={(e) => setNewVenueType(e.target.value as CustodyAllocation["type"])}
                  className="col-span-3 px-1.5 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-[11px]"
                >
                  <option value="CEX">CEX</option>
                  <option value="HOT_WALLET">Hot Wallet</option>
                  <option value="HARDWARE_SELF_CUSTODY">Cold Vault</option>
                  <option value="TIER1_REGULATED_BROKER">Broker</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={newVenuePct}
                  onChange={(e) => setNewVenuePct(parseSafePct(e.target.value, 0))}
                  className="col-span-2 px-1.5 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-right"
                />
                <label className="col-span-1 flex items-center justify-center text-[10px] text-slate-400" title="PoR Doğrulandı">
                  <input
                    type="checkbox"
                    checked={newVenuePor}
                    onChange={(e) => setNewVenuePor(e.target.checked)}
                    className="accent-emerald-400 mr-1"
                  />
                  PoR
                </label>
                <button
                  type="submit"
                  className="col-span-2 py-1.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold hover:bg-emerald-500/30"
                >
                  + Ekle
                </button>
              </form>

              {exposureAudit.warnings.map((w, i) => (
                <div key={i} className="text-[11px] text-rose-300 bg-rose-950/20 border border-rose-500/20 rounded p-2">
                  ⚠ {w}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Institutional Retainer CTA */}
        <section className="rounded-xl border border-cyan-500/25 bg-[#0b101b] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-mono text-white">
                KURUMSAL FİNANS SİBER GÜVENLİK &amp; TELEMETRİ DEĞERLENDİRMESİ
              </h3>
              <p className="text-xs text-slate-400">
                Bankalar, aracı kurumlar ve fon masaları için olay triyajı + canlı BGP/RPKI &amp; CISA KEV terminal entegrasyonu.
              </p>
            </div>
            {!intakeRefId && (
              <button
                type="button"
                onClick={() => setShowAssessmentForm((prev) => !prev)}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold shrink-0 cursor-pointer"
              >
                {showAssessmentForm ? "Formu Kapat" : "Kurumsal Değerlendirme Talep Et"}
              </button>
            )}
          </div>

          {intakeRefId ? (
            <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-emerald-300">
              <span>
                ✓ Kurumsal değerlendirme talebi kaydedildi (Ref: <strong>{intakeRefId}</strong> — {orgName}, {assessmentScope}).
              </span>
              <Link href="/terminal?view=cyber-radar" className="px-3 py-1 rounded bg-cyan-500 text-black font-bold">
                Live Cyber Radar&apos;ı Aç ➔
              </Link>
            </div>
          ) : (
            showAssessmentForm && (
              <form onSubmit={handleAssessmentSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-white/10 text-xs">
                <input
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Kurum / Masa Adı"
                  className="sm:col-span-4 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono"
                  required
                />
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="kurumsal@sirket.com"
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono"
                  required
                />
                <select
                  value={assessmentScope}
                  onChange={(e) => setAssessmentScope(e.target.value)}
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono"
                >
                  <option value="BGP/RPKI + CISA KEV Feed">BGP/RPKI + CISA KEV Feed</option>
                  <option value="DORA ICT Incident Triage">DORA ICT Incident Triage</option>
                  <option value="ISO 20022 / AI Firewall">ISO 20022 / AI Firewall</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold cursor-pointer"
                >
                  Talebi Gönder
                </button>
                {formError && (
                  <div className="sm:col-span-12 text-rose-400 font-mono text-[11px]">{formError}</div>
                )}
              </form>
            )
          )}
        </section>
      </main>
    </div>
  );
}

