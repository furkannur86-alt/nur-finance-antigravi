"use client";

import React, { useEffect, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import type { CyberThreatEvent, SubmarineCableStatus } from "@/app/api/cyber-threats/route";
import GlobeWidget from "@/components/geo/GlobeWidget";
import type { GlobeHeadline } from "@/components/geo/MetallicGlobe";

const CYBER_GLOBE_HEADLINES: GlobeHeadline[] = [
  { title: "APT29 Foreign Intelligence Active Reconnaissance on NATO Allied Networks", source: "CISA / NATO", impact: "CRITICAL", location: "Brussels / Berlin" },
  { title: "Lazarus Group Targeted Spearfishing on Cross-Border SWIFT Settlement Gateways", source: "FinCEN Telemetry", impact: "HIGH", location: "Singapore / Seoul" },
  { title: "Sandworm Threat Cluster Probing European High-Voltage Grid SCADA Controllers", source: "ENISA", impact: "CRITICAL", location: "Frankfurt / Kyiv" },
  { title: "Red Sea Submarine Cable Segment Optical Degradation Induces +18ms Routing Latency", source: "TeleGeography", impact: "HIGH", location: "Suez / Bab-el-Mandeb" },
  { title: "SEC 8-K Pre-Disclosure Leak Detected on Tier-1 Defense Contractor Darknet Repository", source: "DarkOwl Intel", impact: "HIGH", location: "Washington DC" },
];

export default function CyberThreatRadarPanel() {
  const { executeOmniCommand, setActiveSymbol, locale: currentLocale } = useIDEStore();
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [cyberDefcon, setCyberDefcon] = useState(2);
  const [riskScore, setRiskScore] = useState(78.4);
  const [bgpCount, setBgpCount] = useState(14);
  const [ransomCount, setRansomCount] = useState(6);
  const [ddosPeak, setDdosPeak] = useState(4.8);
  const [events, setEvents] = useState<CyberThreatEvent[]>([]);
  const [cables, setCables] = useState<SubmarineCableStatus[]>([]);

  const loc = currentLocale.slice(0, 2);
  const cyberTitles = {
    de: {
      headline: "Globale Cyber-Kriegsführung, BGP-Routen-Hijacking & Finanz-Bedrohungsradar",
      subtitle: "Fängt Cyberangriffe auf Börsen, SWIFT-Netzwerke und börsennotierte Unternehmen vor Nachrichten und SEC 8-K-Mitteilungen ab.",
      defcon: "CYBER DEFCON",
      defconLvl: "STUFE",
      score: "Score:",
      bgp: "BGP-ANOMALIE (24H)",
      bgpSub: "Börsen-/Banken-Routen",
      leaks: "VOR-8-K-LEAKS",
      leaksSub: "Darknet-Monitor",
      ddos: "PEAK DDoS-VOLUMEN",
      ddosSub: "Cloudflare / IODA",
      tabs: [
        { id: "ALL", label: "Alle Cyberangriffe" },
        { id: "CISA_0DAY_KEV", label: "🔥 CISA Aktive 0-Day (KEV)" },
        { id: "BGP_HIJACK", label: "🌐 BGP-Routen-Hijacking" },
        { id: "RANSOMWARE_8K_EARLY", label: "💀 Ransomware (Vor-8-K)" },
        { id: "FIN_DDOS", label: "⚡ Banken / SWIFT DDoS" },
        { id: "SUBMARINE_CABLE", label: "🌊 Seekabel-Glasfaser" },
      ],
      cmdNuke: "☢️ Nuklear-/Seismik-Radar öffnen (CYBER + NUKE)",
      cmdDebate: "⚖️ Cyber-Security-Aktien-Debatte (DEBATE CRWD)",
    },
    tr: {
      headline: "Küresel Siber Savaş, BGP Rota Ele Geçirme & Kurumsal Hacker Saldırı Radarı",
      subtitle: "Borsalara, SWIFT ağlarına ve halka açık şirketlere yapılan siber saldırıları haber bültenlerinden ve SEC 8-K bildirimlerinden önce yakalayıp finansal koruma emrine dönüştürür.",
      defcon: "SİBER DEFCON",
      defconLvl: "SEVİYE",
      score: "Skor:",
      bgp: "BGP ANOMALİ (24S)",
      bgpSub: "Borsa/Banka Rotası",
      leaks: "8-K ÖNCESİ SIZINTI",
      leaksSub: "Darknet İzleyici",
      ddos: "PİK DDoS HACMİ",
      ddosSub: "Cloudflare / IODA",
      tabs: [
        { id: "ALL", label: "Tüm Siber Saldırılar" },
        { id: "CISA_0DAY_KEV", label: "🔥 CISA Aktif 0-Day (KEV)" },
        { id: "BGP_HIJACK", label: "🌐 BGP Rota Ele Geçirme" },
        { id: "RANSOMWARE_8K_EARLY", label: "💀 Ransomware (8-K Öncesi)" },
        { id: "FIN_DDOS", label: "⚡ Banka / SWIFT DDoS" },
        { id: "SUBMARINE_CABLE", label: "🌊 Denizaltı Fiber Kablo" },
      ],
      cmdNuke: "☢️ Yan Ekrana Nükleer/Sismik Radar Ekle (CYBER + NUKE)",
      cmdDebate: "⚖️ Siber Savunma Hissesi Münazarası (DEBATE CRWD)",
    },
    es: {
      headline: "Guerra Cibernética Global, Secuestro de Rutas BGP y Radar de Amenazas Financieras",
      subtitle: "Intercepta ciberataques contra bolsas, redes SWIFT y empresas cotizadas antes que las noticias y los informes SEC 8-K.",
      defcon: "DEFCON CIBERNÉTICO",
      defconLvl: "NIVEL",
      score: "Puntuación:",
      bgp: "ANOMALÍA BGP (24H)",
      bgpSub: "Rutas Bancarias/Bursátiles",
      leaks: "FILTRACIONES PRE-8-K",
      leaksSub: "Monitor Darknet",
      ddos: "PICO DE VOLUMEN DDoS",
      ddosSub: "Cloudflare / IODA",
      tabs: [
        { id: "ALL", label: "Todos los Ciberataques" },
        { id: "CISA_0DAY_KEV", label: "🔥 0-Day Activo CISA (KEV)" },
        { id: "BGP_HIJACK", label: "🌐 Secuestro de Rutas BGP" },
        { id: "RANSOMWARE_8K_EARLY", label: "💀 Ransomware (Pre-8-K)" },
        { id: "FIN_DDOS", label: "⚡ DDoS a Bancos / SWIFT" },
        { id: "SUBMARINE_CABLE", label: "🌊 Cable de Fibra Submarino" },
      ],
      cmdNuke: "☢️ Añadir Radar Nuclear/Sísmico (CYBER + NUKE)",
      cmdDebate: "⚖️ Debate Acciones Ciberdefensa (DEBATE CRWD)",
    },
    en: {
      headline: "Global Cyber Warfare, BGP Route Hijacking & Financial Threat Radar",
      subtitle: "Intercepts cyberattacks against exchanges, SWIFT networks, and public companies before news outlets and SEC 8-K filings.",
      defcon: "CYBER DEFCON",
      defconLvl: "LEVEL",
      score: "Score:",
      bgp: "BGP ANOMALY (24H)",
      bgpSub: "Exchange/Bank Routes",
      leaks: "PRE-8-K LEAKS",
      leaksSub: "Darknet Monitor",
      ddos: "PEAK DDoS VOLUME",
      ddosSub: "Cloudflare / IODA",
      tabs: [
        { id: "ALL", label: "All Cyber Attacks" },
        { id: "CISA_0DAY_KEV", label: "🔥 CISA Active 0-Day (KEV)" },
        { id: "BGP_HIJACK", label: "🌐 BGP Route Hijacking" },
        { id: "RANSOMWARE_8K_EARLY", label: "💀 Ransomware (Pre-8-K)" },
        { id: "FIN_DDOS", label: "⚡ Bank / SWIFT DDoS" },
        { id: "SUBMARINE_CABLE", label: "🌊 Subsea Fiber Cable" },
      ],
      cmdNuke: "☢️ Open Split Nuclear/Seismic Radar (CYBER + NUKE)",
      cmdDebate: "⚖️ Cyber Defense Equity Debate (DEBATE CRWD)",
    },
  };
  const ct = (cyberTitles as any)[loc] || cyberTitles.en;

  useEffect(() => {
    let mounted = true;
    fetch("/api/cyber-threats")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (data?.events) setEvents(data.events);
        if (data?.submarineCables) setCables(data.submarineCables);
        if (data?.globalCyberDefconLevel) setCyberDefcon(data.globalCyberDefconLevel);
        if (data?.globalCyberRiskScore) setRiskScore(data.globalCyberRiskScore);
        if (data?.activeBgpAnomalies24h) setBgpCount(data.activeBgpAnomalies24h);
        if (data?.ransomwarePre8kAlerts24h) setRansomCount(data.ransomwarePre8kAlerts24h);
        if (data?.ddosPeakTbps) setDdosPeak(data.ddosPeakTbps);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredEvents =
    filterCat === "ALL" ? events : events.filter((e) => e.category === filterCat);

  const categoryBadge = (cat: CyberThreatEvent["category"]) => {
    switch (cat) {
      case "BGP_HIJACK":
        return { label: "BGP ROTA ELE GEÇİRME", color: "bg-red-500/20 text-red-400 border-red-500/40" };
      case "CISA_0DAY_KEV":
        return { label: "CISA 0-DAY AKTİF SÖMÜRÜ", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
      case "RANSOMWARE_8K_EARLY":
        return { label: "RANSOMWARE (SEC 8-K ÖNCESİ)", color: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40" };
      case "FIN_DDOS":
        return { label: "BANKA / SWIFT L7 DDoS", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" };
      case "SUBMARINE_CABLE":
        return { label: "DENİZALTI FİBER KESİNTİSİ", color: "bg-orange-500/20 text-orange-300 border-orange-500/40" };
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-[#060911] text-slate-100 p-4 space-y-4 font-sans">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101d] border border-red-500/30 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-500/15 border border-red-500/40 flex items-center justify-center text-2xl">
            🛡️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 font-bold">
                KOD: CYBER • F7 GTCRA
              </span>
              <span className="text-xs font-mono text-emerald-400">
                ● CISA KEV + RIPE BGP + RANSOMWARE.LIVE + TELEGEOGRAPHY CANLI
              </span>
            </div>
            <h1 className="text-lg font-bold text-white mt-1">
              {ct.headline}
            </h1>
            <p className="text-xs text-slate-400">
              {ct.subtitle}
            </p>
          </div>
        </div>

        {/* Live Telemetry Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black/40 border border-red-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{ct.defcon}</div>
            <div className="text-lg font-black font-mono text-red-400">{ct.defconLvl} {cyberDefcon}</div>
            <div className="text-[10px] text-red-300/80">{ct.score} {riskScore}/100</div>
          </div>
          <div className="bg-black/40 border border-amber-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{ct.bgp}</div>
            <div className="text-lg font-black font-mono text-amber-400">{bgpCount} ASN</div>
            <div className="text-[10px] text-slate-400">{ct.bgpSub}</div>
          </div>
          <div className="bg-black/40 border border-fuchsia-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{ct.leaks}</div>
            <div className="text-lg font-black font-mono text-fuchsia-400">{ransomCount}</div>
            <div className="text-[10px] text-slate-400">{ct.leaksSub}</div>
          </div>
          <div className="bg-black/40 border border-cyan-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{ct.ddos}</div>
            <div className="text-lg font-black font-mono text-cyan-400">{ddosPeak} Tbps</div>
            <div className="text-[10px] text-slate-400">{ct.ddosSub}</div>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {ct.tabs.map((tab: { id: string; label: string }) => (
            <button
              key={tab.id}
              onClick={() => setFilterCat(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all border ${
                filterCat === tab.id
                  ? "bg-red-500/20 text-red-300 border-red-500/50"
                  : "bg-[#0d1322] text-slate-400 border-white/10 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => executeOmniCommand("CYBER + NUKE")}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-all"
          >
            {ct.cmdNuke}
          </button>
          <button
            onClick={() => executeOmniCommand("DEBATE CRWD")}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-all"
          >
            {ct.cmdDebate}
          </button>
        </div>
      </div>

      {/* Main Threat Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Columns: Live Cyber Attack & Stock Impact Feed */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>CANLI SİBER TAARRUZ & HİSSE FİYATLAMA ETKİSİ (β_cyber)</span>
            <span>{loading ? "Taranıyor..." : `${filteredEvents.length} Aktif Olay`}</span>
          </div>

          {filteredEvents.map((ev) => {
            const badge = categoryBadge(ev.category);
            return (
              <div
                key={ev.id}
                className="bg-[#0b101d] border border-white/10 hover:border-red-500/40 rounded-xl p-4 transition-all space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{ev.cveOrReference}</span>
                    <span className="text-xs font-mono text-slate-500">• {ev.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30">
                      Beklenen Şok Etkisi: {ev.financialShockBetaPct}%
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-white">{ev.targetEntity}</div>
                  <p className="text-xs text-slate-300 mt-0.5">{ev.headline}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono text-slate-400">Etkilenen Hisseler:</span>
                    {ev.affectedTickers.map((sym) => (
                      <button
                        key={sym}
                        onClick={() => {
                          setActiveSymbol(sym);
                          executeOmniCommand(`${sym} GP + OVME`);
                        }}
                        className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-white/5 hover:bg-emerald-500/20 text-emerald-300 border border-white/10 hover:border-emerald-500/40 transition-all"
                        title={`${sym} Grafik ve Opsiyon Zincirini Aç`}
                      >
                        ${sym} ↗
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => executeOmniCommand(ev.shortcutCommand)}
                    className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 transition-all"
                  >
                    🛡️ Koruma / İşlem Aç ({ev.shortcutCommand}) →
                  </button>
                </div>

                <div className="text-[11px] font-mono text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
                  💡 <strong>NUR-MacroGeo Tavsiyesi:</strong> {ev.suggestedHedgeAction}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Globe Intelligence, Submarine Fiber Cables & Financial Backbone */}
        <div className="space-y-4">
          <GlobeWidget
            title="CYBER DEFCON SATELLITE MONITOR"
            headlines={CYBER_GLOBE_HEADLINES}
            rotationSpeed={0.035}
            size={190}
            themeColor="#ff4d6a"
          />

          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>🌊</span> Okyanus Altı Finansal Fiber Kablo Durumu
              </h2>
              <span className="text-[10px] font-mono text-cyan-400">KOD: CABLE</span>
            </div>
            <p className="text-xs text-slate-400">
              Kıtalararası borsa arbitrajı ve SWIFT mesajlaşmasını taşıyan denizaltı fiber hatlarının fiziksel kesinti ve gecikme (latency) telemetrisi.
            </p>

            <div className="space-y-2.5">
              {cables.map((c) => (
                <div
                  key={c.id}
                  className="bg-black/40 border border-white/10 rounded-lg p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{c.name}</span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        c.status === "OPERATIONAL"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {c.status === "OPERATIONAL" ? "AKTİF (0ms Kayıp)" : `YEDEK ROTA (+${c.financialLatencyImpactMs}ms)`}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{c.corridor}</div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                    <span>Kapasite: {c.capacityTbps} Tbps</span>
                    <span>Borsalar: {c.affectedMarkets.join(", ")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cyber Beta Formula Box */}
          <div className="bg-[#0b101d] border border-emerald-500/25 rounded-xl p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-emerald-400">
              📐 GTCRA SİBER ŞOK FİYATLAMA MODELİ
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Her siber olay; hedef şirketin gelir ağırlığı, aktif CISA 0-day sömürü katsayısı ve BGP otonom sistem (ASN) kesinti süresine göre anlık beklenen fiyat şokuna (E[Δr_i]) çevrilir.
            </p>
            <div className="bg-black/50 rounded-lg p-2.5 font-mono text-[11px] text-emerald-300">
              E[Δr_i] = β_cyber · Severity + β_bgp · Latency_ms + γ · ΔVIX
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
