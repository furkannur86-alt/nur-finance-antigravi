"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  Activity,
  Cpu,
  ShieldCheck,
  TrendingUp,
  Landmark,
  Radio,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  LineChart,
} from "lucide-react";

interface SovereignV6TelemetryProps {
  symbol?: string;
}

export default function SovereignV6TelemetryPanel({ symbol = "BIST:THYAO" }: SovereignV6TelemetryProps) {
  const { locale } = useIDEStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<
    | "HAWKES_ALMGREN"
    | "TMS29_BIST"
    | "CBANK_ARB"
    | "VPIN_DARKPOOL"
    | "NSS_CONVEXITY"
    | "CLOUD_LOYALTY"
    | "REG_AUDIT"
  >("HAWKES_ALMGREN");

  const lang = (locale || "en").toLowerCase().slice(0, 2);

  const t = useMemo(() => {
    switch (lang) {
      case "de":
        return {
          loading: "Lade Sovereign v6.5 Quanten-Mikrostruktur, TMS 29, VPIN, NSS-Zinskurve und Multi-Jurisdiktions-Compliance...",
          title: "NUR SOVEREIGN v6.5 — 7-MODULE INSTITUTIONELLE TELEMETRIE-MATRIX",
          refresh: "Aktualisieren",
          tms: "TMS 29 Alpha",
          nss: "NSS Kurve & DV01",
          loyalty: "NCC Loyalität",
          audit: "2026 Regulierung",
        };
      case "tr":
        return {
          loading: "Sovereign v6.5 Kuantum Mikroyapı, TMS 29, VPIN, NSS Getiri Eğrisi ve Çoklu-Yargı Uyum Denetimi yükleniyor...",
          title: "NUR SOVEREIGN v6.5 — 7-MODÜL KURUMSAL TELEMETRİ MATRİSİ",
          refresh: "Yenile",
          tms: "TMS 29 Alfa",
          nss: "NSS Eğri & DV01",
          loyalty: "NCC Sadakat",
          audit: "2026 Regülasyon",
        };
      case "es":
        return {
          loading: "Cargando microestructura cuántica Sovereign v6.5, TMS 29, VPIN, curva NSS y auditoría regulatoria...",
          title: "NUR SOVEREIGN v6.5 — MATRIZ DE TELEMETRÍA INSTITUCIONAL DE 7 MÓDULOS",
          refresh: "Actualizar",
          tms: "TMS 29 Alfa",
          nss: "Curva NSS & DV01",
          loyalty: "Lealtad NCC",
          audit: "Regulación 2026",
        };
      default:
        return {
          loading: "Loading Sovereign v6.5 Microstructure, TMS 29, VPIN, NSS Yield Curve and Multi-Jurisdiction Compliance Audit...",
          title: "NUR SOVEREIGN v6.5 — 7-MODULE INSTITUTIONAL TELEMETRY MATRIX",
          refresh: "Refresh",
          tms: "TMS 29 Alpha",
          nss: "NSS Curve & DV01",
          loyalty: "NCC Loyalty",
          audit: "2026 Regulation",
        };
    }
  }, [lang]);

  const fetchTelemetry = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/quant/sovereign-v6?symbol=${encodeURIComponent(symbol || "THYAO")}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchTelemetry();
  }, [fetchTelemetry]);

  if (loading && !data) {
    return (
      <div className="bg-[#0B0F17] border border-slate-800 rounded p-3 text-xs text-slate-400 flex items-center gap-2">
        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
        <span>{t.loading}</span>
      </div>
    );
  }

  if (!data) return null;

  const hawkes = data.phase13_quantMicrostructure?.hawkes;
  const almgren = data.phase13_quantMicrostructure?.almgrenChriss;
  const tms29 = data.phase13_quantMicrostructure?.tms29;
  const loyalty = data.phase14_cloudLoyalty;
  const audit = data.phase15_regulatoryAudit;
  const macro = data.phase17_macroTaylorAndBasisArb;
  const vpinData = data.phase19_vpinAndDarkPool;
  const nssData = data.phase20_nssYieldCurveAndConvexity;
  const unbox = data.phase12_mediaUnboxing;

  return (
    <div className="bg-[#090D14] border border-slate-800/90 rounded-md p-3 text-slate-200 font-mono text-xs space-y-2.5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-[11px]">
            SOV6 &lt;GO&gt;
          </span>
          <span className="font-bold text-slate-100">
            {t.title} ({data.symbol})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "HAWKES_ALMGREN", label: "Hawkes & Almgren", icon: Activity },
            { id: "TMS29_BIST", label: t.tms, icon: TrendingUp },
            { id: "CBANK_ARB", label: "Taylor & Basis Arb", icon: Landmark },
            { id: "VPIN_DARKPOOL", label: "VPIN & Dark Pool", icon: Eye },
            { id: "NSS_CONVEXITY", label: t.nss, icon: LineChart },
            { id: "CLOUD_LOYALTY", label: t.loyalty, icon: Cpu },
            { id: "REG_AUDIT", label: t.audit, icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`px-2 py-1 rounded flex items-center gap-1 text-[10px] transition ${
                  active
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/50"
                    : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={fetchTelemetry}
            className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
            title={t.refresh}
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Tab 1: Hawkes & Almgren-Chriss */}
      {activeTab === "HAWKES_ALMGREN" && hawkes && almgren && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-400 flex items-center justify-between">
              <span>HAWKES ÖZ-UYARIMLI EMİR AKIŞ TOKSİSİTESİ λ(t)</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                {hawkes.regime}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/80">
                <div className="text-slate-400 text-[10px]">Yoğunluk λ(t)</div>
                <div className="text-slate-100 font-bold">{hawkes.intensityLambda}</div>
              </div>
              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/80">
                <div className="text-slate-400 text-[10px]">Dallanma Oranı (α/β)</div>
                <div className="text-slate-100 font-bold">{hawkes.branchingRatio}</div>
              </div>
              <div className="bg-slate-950 p-1.5 rounded border border-slate-800/80">
                <div className="text-slate-400 text-[10px]">Önerilen İcra Modu</div>
                <div className="text-cyan-300 font-bold">{hawkes.recommendedExecutionMode}</div>
              </div>
            </div>
            {unbox && (
              <div className="mt-2 p-2 rounded bg-indigo-950/30 border border-indigo-500/30 text-[10px] text-indigo-200 flex items-start gap-2">
                <Radio className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-indigo-300">12sn Canlı Bilanço TV Anonsu ({unbox.leadAnchor}): </span>
                  {unbox.broadcastScriptTr}
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-cyan-400 flex items-center justify-between">
              <span>ALMGREN-CHRISS HİPERBOLİK SİNÜS (sinh) İCRA YÖRÜNGESİ</span>
              <span className="text-slate-400 text-[10px]">κ = {almgren.urgencyKappa}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {almgren.slices?.slice(0, 8).map((s: any) => (
                <div key={s.step} className="bg-slate-950 p-1.5 rounded border border-slate-800 text-[10px]">
                  <div className="text-slate-400">Dilim #{s.step}</div>
                  <div className="text-emerald-300 font-bold">{Math.round(s.tradeSize).toLocaleString()} lot</div>
                  <div className="text-slate-500">Kalan: {Math.round(s.remainingInventory).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: TMS 29 BIST Inflation Accounting */}
      {activeTab === "TMS29_BIST" && tms29 && (
        <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-400">
              TMS 29 (IAS 29) ENFLASYON MUHASEBESİ &amp; NET PARASAL POZİSYON ARINDIRMA MOTORU ({tms29.symbol})
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px]">
              {tms29.earningsQualityVerdict}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Raporlanan F/K (Nominal)</div>
              <div className="text-slate-100 font-bold text-sm">{tms29.reportedPe}x</div>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">TMS 29 Gerçek Nakit F/K</div>
              <div className="text-amber-300 font-bold text-sm">{tms29.realCashFlowAdjustedPe}x</div>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Parasal Kazanç Oranı</div>
              <div className="text-cyan-300 font-bold text-sm">%{tms29.monetaryGainDistortionPct}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Gerçek Faaliyet Kârı (TRY M)</div>
              <div className="text-emerald-300 font-bold text-sm">
                {tms29.realOperatingCashProfitTryM?.toLocaleString()} M₺
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Central Bank Taylor Rule & Basis Arb */}
      {activeTab === "CBANK_ARB" && macro && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-400">
              FED / TCMB / ECB / BOJ ATALETLİ TAYLOR KURALI FAİZ PATİKASI
            </div>
            <div className="space-y-1.5">
              {macro.centralBanks?.map((cb: any) => (
                <div
                  key={cb.bankCode}
                  className="bg-slate-950 p-1.5 rounded border border-slate-800 flex items-center justify-between text-[10px]"
                >
                  <div>
                    <span className="font-bold text-slate-100">{cb.bankCode}</span>{" "}
                    <span className="text-slate-400">
                      Politika: %{cb.currentPolicyRatePct} | Taylor: %{cb.inertialSmoothedRatePct} | Piyasa 12A: %
                      {cb.marketImpliedRate12mPct}
                    </span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      cb.stanceSignal === "HAWKISH_SURPRISE_RISK"
                        ? "bg-rose-500/20 text-rose-300"
                        : cb.stanceSignal === "DOVISH_CUT_CYCLE"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {cb.policyDivergenceBps > 0 ? `+${cb.policyDivergenceBps}` : cb.policyDivergenceBps} bps
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-cyan-400">
              VİOP &amp; CME SPOT-VADELİ CASH-AND-CARRY ARBİTRAJ TARAYICISI
            </div>
            <div className="space-y-1.5">
              {macro.basisScanner?.map((b: any) => (
                <div key={b.instrument} className="bg-slate-950 p-2 rounded border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">
                      {b.instrument} ({b.venue})
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                      {b.arbitrageAction}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Brüt Basis: %{b.rawBasisPct} | Yıllıklandırılmış: %{b.impliedAnnualizedYieldPct} | Net Arbitraj
                    Marjı: <span className="text-amber-300 font-bold">%{b.netArbitrageSpreadAnnualPct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: VPIN & Dark Pool Block Reconstruction */}
      {activeTab === "VPIN_DARKPOOL" && vpinData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-400 flex items-center justify-between">
              <span>EASLEY-LÓPEZ DE PRADO-O&apos;HARA VPIN TOKSİSİTE MOTORU</span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px]">
                {vpinData.vpinToxicity?.informedFlowRegime}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">VPIN Skoru</div>
                <div className="text-amber-300 font-bold text-sm">{vpinData.vpinToxicity?.vpinScore}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">BVC Alım Oranı</div>
                <div className="text-emerald-300 font-bold text-sm">
                  %{Math.round((vpinData.vpinToxicity?.averageBuyRatio ?? 0.5) * 100)}
                </div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">Hacim Kovası</div>
                <div className="text-slate-100 font-bold text-sm">{vpinData.vpinToxicity?.bucketCount}</div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 pt-1">{vpinData.vpinToxicity?.marketMakerAction}</div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-cyan-400 flex items-center justify-between">
              <span>DARK POOL / KURUMSAL ÖZEL EMİR REKONSTRÜKSİYONU</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                {vpinData.darkPoolPrint?.inferredSide}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">Borsa Dışı Hacim</div>
                <div className="text-slate-100 font-bold">
                  {vpinData.darkPoolPrint?.notionalValue?.toLocaleString()} ₺
                </div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">Spread İçi Konum</div>
                <div className="text-cyan-300 font-bold">{vpinData.darkPoolPrint?.priceLocationInSpread}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">Güven Oranı</div>
                <div className="text-emerald-300 font-bold">%{vpinData.darkPoolPrint?.confidencePct}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Nelson-Siegel-Svensson Yield Curve & Bond Convexity */}
      {activeTab === "NSS_CONVEXITY" && nssData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-400 flex items-center justify-between">
              <span>6-PARAMETRELİ NELSON-SIEGEL-SVENSSON (NSS) GETİRİ EĞRİSİ</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                2s10s: {nssData.nssCurve?.spread2s10sBps} bps
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5 text-[10px]">
              {nssData.nssCurve?.points?.map((pt: any) => (
                <div key={pt.tenorLabel} className="bg-slate-950 p-1.5 rounded border border-slate-800 text-center">
                  <div className="text-slate-400">{pt.tenorLabel}</div>
                  <div className="text-emerald-300 font-bold">%{pt.zeroYieldPct}</div>
                  <div className="text-slate-500 text-[9px]">Fwd %{pt.instantaneousForwardPct}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-cyan-400">
              TAHVİL MODİFİYE SÜRE (DURATION), DV01 &amp; KONVEKSİTE ŞOK ANALİZİ (-100 bps)
            </div>
            <div className="grid grid-cols-4 gap-2 text-[10px]">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">Mod. Duration</div>
                <div className="text-slate-100 font-bold">{nssData.bondConvexity?.modifiedDurationYears} Yıl</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">Konveksite</div>
                <div className="text-cyan-300 font-bold">{nssData.bondConvexity?.convexity}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">DV01 ($1M)</div>
                <div className="text-amber-300 font-bold">${nssData.bondConvexity?.dv01Usd}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-slate-400">-100 bps P&amp;L</div>
                <div className="text-emerald-300 font-bold">
                  +${nssData.bondConvexity?.estimatedPnLUsd?.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Closed-Loop Cloud Loyalty Compliance (PSD2 Art. 3(k)) */}
      {activeTab === "CLOUD_LOYALTY" && loyalty && (
        <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-400">
              NCC KAPALI DEVRE BULUT SADAKAT KREDİLERİ (PSD2 ART. 3(k) — SIFIR MADENCİLİK)
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
              {loyalty.compliance?.compliant ? "PSD2_COMPLIANT" : "REVIEW"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px]">
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Hukuki Dayanak</div>
              <div className="text-cyan-300 font-mono truncate">{loyalty.compliance?.legalBasis}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400">İstemci Compute / Madencilik (§303a StGB)</div>
              <div className="text-emerald-300 font-bold">
                {loyalty.clientComputeEnabled ? "AKTİF" : "KALICI OLARAK KAPALI"}
              </div>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Transfer &amp; Nakit Çıkışı</div>
              <div className="text-amber-300 font-bold">YASAKLI (Yalnızca Abonelik İndirimi)</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 7: 2026 Multi-Jurisdiction Regulatory Audit */}
      {activeTab === "REG_AUDIT" && audit && (
        <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-400">
              2026 ÇOKLU-YARGI REGÜLASYON &amp; C2PA 2.1 DENETİM NÖBETÇİSİ
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] flex items-center gap-1">
              {audit.allCompliant ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
              {audit.allCompliant ? "5/5 TAM UYUMLU" : "İNCELEME GEREKLİ"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2 text-[10px]">
            {audit.checks?.map((c: any) => (
              <div key={c.id ?? c.framework} className="bg-slate-950 p-2 rounded border border-slate-800 space-y-0.5">
                <div className="font-bold text-slate-200">{c.regulation ?? c.framework}</div>
                <div className="text-emerald-400 font-bold">{(c.passed ?? c.compliant) ? "PASS" : "BLOCKED"}</div>
                <div className="text-slate-400 text-[9px] leading-tight">{c.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
