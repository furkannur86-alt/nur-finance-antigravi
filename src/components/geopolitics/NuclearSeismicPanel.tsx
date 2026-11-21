"use client";

import React, { useEffect, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import type {
  SeismicNuclearEvent,
  NukemapFinancialTarget,
  ElectronicWarfareZone,
} from "@/app/api/nuclear-seismic/route";

export default function NuclearSeismicPanel() {
  const { executeOmniCommand, setActiveSymbol, locale } = useIDEStore();
  const [defcon, setDefcon] = useState(3);
  const [doomsdaySec, setDoomsdaySec] = useState(85);
  const [iaeaStatus, setIaeaStatus] = useState("NORMAL_BACKGROUND (0.11 µSv/h)");
  const [solarKp, setSolarKp] = useState(4.3);
  const [seismicEvents, setSeismicEvents] = useState<SeismicNuclearEvent[]>([]);
  const [nukemapTargets, setNukemapTargets] = useState<NukemapFinancialTarget[]>([]);
  const [ewZones, setEwZones] = useState<ElectronicWarfareZone[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>("tai");
  const [customYieldKt, setCustomYieldKt] = useState<number>(150);

  const lang = (locale || "en").toLowerCase().slice(0, 2);

  const t = React.useMemo(() => {
    switch (lang) {
      case "de":
        return {
          code: "CODE: NUKE / DEFCON / SOLAR / GPSJAM",
          liveStations: "● CTBTO IMS 337 STATIONEN + USGS + IAEA + NOAA SWPC LIVE",
          headline: "Globaler Frühwarnradar: CTBTO-Seismik, NUKEMAP EMP & Elektronische Kampfführung",
          subtitle: "Überwachung von Atomtest-Signaturen, EMP-Schock auf Börsen-Rechenzentren und GPSJAM-Hotspots.",
          globalDefcon: "GLOBALER DEFCON",
          highReadiness: "Erhöhte Bereitschaft",
          doomsday: "WELTUNTERGANGSUHR",
          toMidnight: "Bis Mitternacht",
          iaeaRad: "IAEA STRAHLUNG",
          normalBg: "Normaler Hintergrund",
          noaaKp: "NOAA SOLAR Kp",
          geomag: "G1 Geomagnetisch",
          ctbtoTitle: "CTBTO & USGS Seismischer Nukleardetonations-Diskriminator (D_nuke)",
          ctbtoDesc: "Überwacht geringe Herdtiefen (h < 5 km) und hochfrequente P/S-Wellen-Spektralverhältnisse zur Erkennung verdeckter Atomtests.",
          threshold: "Nukleartest-Schwelle: D_nuke > 1.50",
          alertNuke: "🚨 ATOMTEST-SIGNATUR-ALARM",
          alertWatch: "⚠️ SEICHTE ANOMALIE-BEOBACHTUNG",
          alertNatural: "✅ NATÜRLICHES TEKTONISCHES BEBEN",
          mag: "MAGNITUDE (m_b)",
          depth: "HERDTIEFE",
          psRatio: "P/S-WELLENVERHÄLTNIS",
          ctbtoScore: "CTBTO D_nuke SCORE",
          ewTitle: "Elektronische Kampfführung (EW) GPS/GNSS Störradar & AIS Spoofing (`GPSJAM`)",
          liveTelemetry: "LIVE-TELEMETRIE",
          jamming: "Störung",
          nukeStressTitle: "NUKEMAP & EMP FINANZMERKEZ-STRESS-SIMULATOR",
          drFailover: "Börsen-Rechenzentren EMP/Ausfall & DR-Failover-Analyse",
          drDesc: "Simuliert Notfall-Clearinghäuser und Safe-Haven-Körbe bei Ausfall primärer Finanz-Rechenzentren.",
          selectCity: "Finanz- / Tech-Zentrum wählen:",
          simYield: "Simulierte Explosionsstärke:",
          empDisruption: "EMP ELEKTRONISCHE STÖRUNG",
          thermalRadius: "THERMISCHER / DRUCK-RADIUS",
          radiusLabel: "Radius",
          drVault: "AUTOMATISCHER BÖRSEN-DR-FAILOVER-TRESOR:",
          safeHaven: "EMPFOHLENER SAFE-HAVEN-ABSICHERUNGSKORB:",
          openSym: "Öffnen",
        };
      case "tr":
        return {
          code: "KOD: NUKE / DEFCON / SOLAR / GPSJAM",
          liveStations: "● CTBTO IMS 337 İSTASYON + USGS + IAEA + NOAA SWPC CANLI",
          headline: "Küresel Erken Uyarı Radarı: CTBTO Sismik, NUKEMAP EMP & Elektronik Harp",
          subtitle: "Nükleer patlama ayrıştırıcıları, borsa veri merkezleri EMP stres testi ve GPS karıştırma noktaları.",
          globalDefcon: "KÜRESEL DEFCON",
          highReadiness: "Yüksek Hazırlık",
          doomsday: "KIYAMET SAATİ",
          toMidnight: "Gece Yarısına",
          iaeaRad: "IAEA RADYASYON",
          normalBg: "Normal Arka Plan",
          noaaKp: "NOAA GÜNEŞ Kp",
          geomag: "G1 Jeomanyetik",
          ctbtoTitle: "CTBTO & USGS Sismik Nükleer Patlama Ayrıştırıcısı (D_nuke)",
          ctbtoDesc: "Sığ odak derinliği (h < 5 km) ve yüksek frekanslı P/S dalga enerjisi oranı ile yer altı nükleer testleri ve çip fabrikası depremlerini anlık denetler.",
          threshold: "Nükleer Test Eşiği: D_nuke > 1.50",
          alertNuke: "🚨 NÜKLEER İMZA ALARMI",
          alertWatch: "⚠️ SIĞ ANOMALİ İZLEME",
          alertNatural: "✅ DOĞAL TEKTONİK DEPREM",
          mag: "BÜYÜKLÜK (m_b)",
          depth: "ODAK DERİNLİĞİ",
          psRatio: "P/S DALGA ORANI",
          ctbtoScore: "CTBTO D_nuke SKORU",
          ewTitle: "Elektronik Harp (EW) GPS/GNSS Karıştırma & Sahte AIS Konum Radarı (`GPSJAM`)",
          liveTelemetry: "CANLI TELEMETRİ",
          jamming: "Karıştırma",
          nukeStressTitle: "NUKEMAP & EMP FİNANS MERKEZİ STRES SİMÜLATÖRÜ",
          drFailover: "Borsa Veri Merkezleri EMP/Kesinti & Yedek Kasa (DR Failover) Analizi",
          drDesc: "Küresel bir tırmanışta ana borsa veri merkezlerinin etkilenmesi durumunda devreye girecek yedek takas merkezlerini ve güvenli liman sepetini simüle eder.",
          selectCity: "Finans / Teknoloji Merkezi Seçin:",
          simYield: "Simüle Edilen Şok Şiddeti:",
          empDisruption: "EMP ELEKTRONİK KESİNTİ",
          thermalRadius: "TERMAL / FİZİKSEL ETKİ",
          radiusLabel: "Yarıçap",
          drVault: "OTOMATİK BORSA VERİ MERKEZİ YEDEĞİ (DR VAULT):",
          safeHaven: "ÖNERİLEN GÜVENLİ LİMAN KORUMA SEPETİ:",
          openSym: "Aç",
        };
      case "es":
        return {
          code: "CÓDIGO: NUKE / DEFCON / SOLAR / GPSJAM",
          liveStations: "● CTBTO IMS 337 ESTACIONES + USGS + IAEA + NOAA SWPC EN VIVO",
          headline: "Radar de Alerta Temprana Global: Sísmica CTBTO, NUKEMAP EMP y Guerra Electrónica",
          subtitle: "Monitoreo de firmas de pruebas nucleares, estrés EMP en centros de datos financieros y puntos de interferencia GPS.",
          globalDefcon: "DEFCON GLOBAL",
          highReadiness: "Alta Preparación",
          doomsday: "RELOJ DEL JUICIO FINAL",
          toMidnight: "Para Medianoche",
          iaeaRad: "RADIACIÓN OIEA",
          normalBg: "Fondo Normal",
          noaaKp: "NOAA SOLAR Kp",
          geomag: "G1 Geomagnético",
          ctbtoTitle: "Discriminador Sísmico de Detonación Nuclear CTBTO y USGS (D_nuke)",
          ctbtoDesc: "Supervisa profundidad focal superficial (h < 5 km) y relación de ondas P/S para identificar pruebas nucleares clandestinas.",
          threshold: "Umbral de Prueba Nuclear: D_nuke > 1.50",
          alertNuke: "🚨 ALERTA DE FIRMA NUCLEAR",
          alertWatch: "⚠️ OBSERVACIÓN DE ANOMALÍA SUPERFICIAL",
          alertNatural: "✅ TERREMOTO TECTÓNICO NATURAL",
          mag: "MAGNITUD (m_b)",
          depth: "PROFUNDIDAD FOCAL",
          psRatio: "RELACIÓN ONDAS P/S",
          ctbtoScore: "PUNTAJE CTBTO D_nuke",
          ewTitle: "Guerra Electrónica (EW) Interferencia GPS/GNSS y Radar AIS Falso (`GPSJAM`)",
          liveTelemetry: "TELEMETRÍA EN VIVO",
          jamming: "Interferencia",
          nukeStressTitle: "SIMULADOR DE ESTRÉS DE CENTROS FINANCIEROS NUKEMAP & EMP",
          drFailover: "Análisis de Centros de Datos Bursátiles EMP/Interrupción & Failover DR",
          drDesc: "Simula cámaras de compensación de respaldo y cestas de refugio seguro en caso de interrupción de centros principales.",
          selectCity: "Seleccione Centro Financiero / Tecnológico:",
          simYield: "Rendimiento de Choque Simulado:",
          empDisruption: "DISRUPCIÓN ELECTRÓNICA EMP",
          thermalRadius: "RADIO TÉRMICO / EXPLOSIÓN",
          radiusLabel: "Radio",
          drVault: "BÓVEDA DE FAILOVER AUTOMÁTICO DR:",
          safeHaven: "CESTA DE COBERTURA DE REFUGIO SEGURO RECOMENDADA:",
          openSym: "Abrir",
        };
      default:
        return {
          code: "CODE: NUKE / DEFCON / SOLAR / GPSJAM",
          liveStations: "● CTBTO IMS 337 STATIONS + USGS + IAEA + NOAA SWPC LIVE",
          headline: "Global Early Warning Radar: CTBTO Seismic, NUKEMAP EMP & Electronic Warfare",
          subtitle: "Clandestine nuclear test discrimination, exchange datacenter EMP stress tests, and GPSJAM radar.",
          globalDefcon: "GLOBAL DEFCON",
          highReadiness: "High Readiness",
          doomsday: "DOOMSDAY CLOCK",
          toMidnight: "To Midnight",
          iaeaRad: "IAEA RADIATION",
          normalBg: "Normal Background",
          noaaKp: "NOAA SOLAR Kp",
          geomag: "G1 Geomagnetic",
          ctbtoTitle: "CTBTO & USGS Seismic Nuclear Detonation Discriminator (D_nuke)",
          ctbtoDesc: "Monitors shallow focal depth (h < 5 km) and high-frequency P/S wave spectral ratios to identify clandestine nuclear tests in real time.",
          threshold: "Nuclear Test Threshold: D_nuke > 1.50",
          alertNuke: "🚨 NUCLEAR TEST SIGNATURE ALERT",
          alertWatch: "⚠️ SHALLOW ANOMALY WATCH",
          alertNatural: "✅ NATURAL TECTONIC EARTHQUAKE",
          mag: "MAGNITUDE (m_b)",
          depth: "FOCAL DEPTH",
          psRatio: "P/S SPECTRAL RATIO",
          ctbtoScore: "CTBTO D_nuke SCORE",
          ewTitle: "Electronic Warfare (EW) GPS/GNSS Jamming & Spoofed AIS Radar (`GPSJAM`)",
          liveTelemetry: "LIVE TELEMETRY",
          jamming: "Jamming",
          nukeStressTitle: "NUKEMAP & EMP FINANCIAL CENTER STRESS SIMULATOR",
          drFailover: "Exchange Datacenters EMP/Outage & DR Failover Analysis",
          drDesc: "Simulates backup clearing houses and safe haven asset baskets if primary financial exchanges suffer EMP damage.",
          selectCity: "Select Financial / Tech Hub:",
          simYield: "Simulated Shock Yield:",
          empDisruption: "EMP ELECTRONIC DISRUPTION",
          thermalRadius: "THERMAL / BLAST RADIUS",
          radiusLabel: "Radius",
          drVault: "AUTOMATIC EXCHANGE DR FAILOVER VAULT:",
          safeHaven: "RECOMMENDED SAFE HAVEN HEDGE BASKET:",
          openSym: "Open",
        };
    }
  }, [lang]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/nuclear-seismic")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (data?.defconLevel) setDefcon(data.defconLevel);
        if (data?.doomsdayClockSecondsToMidnight) setDoomsdaySec(data.doomsdayClockSecondsToMidnight);
        if (data?.iaeaRadiationStatus) setIaeaStatus(data.iaeaRadiationStatus);
        if (data?.noaaSolarKpIndex) setSolarKp(data.noaaSolarKpIndex);
        if (data?.seismicEvents) setSeismicEvents(data.seismicEvents);
        if (data?.nukemapTargets) setNukemapTargets(data.nukemapTargets);
        if (data?.electronicWarfareZones) setEwZones(data.electronicWarfareZones);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const activeTarget =
    nukemapTargets.find((t) => t.cityId === selectedCityId) || nukemapTargets[0];

  const yieldMultiplier = activeTarget
    ? Math.pow(customYieldKt / activeTarget.simulatedYieldKt, 1 / 3)
    : 1;
  const scaledThermalKm = activeTarget
    ? (activeTarget.thermalRadiusKm * yieldMultiplier).toFixed(1)
    : "5.8";
  const scaledEmpKm = activeTarget
    ? (activeTarget.empDisruptionRadiusKm * yieldMultiplier).toFixed(1)
    : "62.0";

  return (
    <div className="h-full w-full overflow-y-auto bg-[#060911] text-slate-100 p-4 space-y-4 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101d] border border-amber-500/30 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-2xl">
            ☢️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                {t.code}
              </span>
              <span className="text-xs font-mono text-emerald-400">
                {t.liveStations}
              </span>
            </div>
            <h1 className="text-lg font-bold text-white mt-1">
              {t.headline}
            </h1>
            <p className="text-xs text-slate-400">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Status Gauges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black/40 border border-amber-500/40 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{t.globalDefcon}</div>
            <div className="text-lg font-black font-mono text-amber-400">DEFCON {defcon}</div>
            <div className="text-[10px] text-amber-200/80">{t.highReadiness}</div>
          </div>
          <div className="bg-black/40 border border-red-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{t.doomsday}</div>
            <div className="text-lg font-black font-mono text-red-400">{doomsdaySec} s</div>
            <div className="text-[10px] text-slate-400">{t.toMidnight}</div>
          </div>
          <div className="bg-black/40 border border-emerald-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{t.iaeaRad}</div>
            <div className="text-sm font-black font-mono text-emerald-400">0.11 µSv/h</div>
            <div className="text-[10px] text-slate-400">{t.normalBg}</div>
          </div>
          <div className="bg-black/40 border border-cyan-500/30 rounded-lg px-3 py-2 text-center">
            <div className="text-[10px] font-mono text-slate-400">{t.noaaKp}</div>
            <div className="text-lg font-black font-mono text-cyan-400">Kp {solarKp}</div>
            <div className="text-[10px] text-slate-400">{t.geomag}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Columns: CTBTO Seismic vs Nuclear Test Discriminator */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📡</span> {t.ctbtoTitle}
                </h2>
                <p className="text-xs text-slate-400">
                  {t.ctbtoDesc}
                </p>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {t.threshold}
              </span>
            </div>

            <div className="space-y-2.5">
              {seismicEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-black/40 border border-white/10 hover:border-amber-500/40 rounded-lg p-3.5 space-y-2 transition-all"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          ev.classification === "NUCLEAR_TEST_SIGNATURE"
                            ? "bg-red-500/20 text-red-300 border-red-500/50"
                            : ev.classification === "SHALLOW_ANOMALY_WATCH"
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                            : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        }`}
                      >
                        {ev.classification === "NUCLEAR_TEST_SIGNATURE"
                          ? t.alertNuke
                          : ev.classification === "SHALLOW_ANOMALY_WATCH"
                          ? t.alertWatch
                          : t.alertNatural}
                      </span>
                      <span className="text-sm font-bold text-white">{ev.locationName}</span>
                    </div>
                    <span className="text-xs font-mono text-slate-400">{ev.timestamp}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono bg-[#0d1424] rounded-lg p-2.5">
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.mag}</span>
                      <span className="text-white font-bold">{ev.magnitudeMb.toFixed(1)} mb</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.depth}</span>
                      <span className="text-white font-bold">{ev.depthKm.toFixed(1)} km</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.psRatio}</span>
                      <span className="text-amber-300 font-bold">{ev.pToSWaveSpectralRatio.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.ctbtoScore}</span>
                      <span className="text-emerald-400 font-bold">{ev.ctbtoDiscriminatorScore}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">{ev.marketImpactNote}</span>
                    <div className="flex items-center gap-1.5">
                      {ev.affectedTickers.map((sym) => (
                        <button
                          key={sym}
                          onClick={() => {
                            setActiveSymbol(sym);
                            executeOmniCommand(`${sym} GP`);
                          }}
                          className="px-2 py-0.5 rounded font-mono text-[11px] bg-white/5 hover:bg-amber-500/20 text-amber-300 border border-white/10"
                        >
                          ${sym} ↗
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Electronic Warfare GPS Jamming & AIS Spoofing */}
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>🛰️</span> {t.ewTitle}
              </h2>
              <span className="text-[10px] font-mono text-amber-400">{t.liveTelemetry}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ewZones.map((z) => (
                <div key={z.zoneId} className="bg-black/40 border border-white/10 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{z.regionName}</span>
                    <span className="text-xs font-mono font-bold text-red-400">
                      %{z.gpsJammingIntensityPct} {t.jamming}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-red-500"
                      style={{ width: `${z.gpsJammingIntensityPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{z.statusNote}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {z.affectedAviationAndShippingTickers.map((sym) => (
                      <button
                        key={sym}
                        onClick={() => executeOmniCommand(`${sym} GP`)}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-cyan-300"
                      >
                        ${sym}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive NUKEMAP Financial Center & EMP Failover Simulator */}
        <div className="bg-[#0b101d] border border-amber-500/30 rounded-xl p-4 space-y-4 h-fit">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
              {t.nukeStressTitle}
            </div>
            <h2 className="text-sm font-bold text-white mt-0.5">
              {t.drFailover}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {t.drDesc}
            </p>
          </div>

          {/* City Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono text-slate-400">{t.selectCity}</label>
            <div className="grid grid-cols-2 gap-1.5">
              {nukemapTargets.map((t) => (
                <button
                  key={t.cityId}
                  onClick={() => {
                    setSelectedCityId(t.cityId);
                    setCustomYieldKt(t.simulatedYieldKt);
                  }}
                  className={`px-2.5 py-2 rounded-lg text-left text-xs font-mono border transition-all ${
                    selectedCityId === t.cityId
                      ? "bg-amber-500/20 text-amber-200 border-amber-500/50 font-bold"
                      : "bg-black/40 text-slate-400 border-white/10 hover:text-white"
                  }`}
                >
                  {t.cityName.split("(")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Yield Slider */}
          <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-lg p-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{t.simYield}</span>
              <span className="text-amber-400 font-bold">{customYieldKt} kt</span>
            </div>
            <input
              type="range"
              min={20}
              max={1000}
              step={10}
              value={customYieldKt}
              onChange={(e) => setCustomYieldKt(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>20 kt (Taktik)</span>
              <span>150 kt</span>
              <span>300 kt</span>
              <span>1,000 kt (Stratejik)</span>
            </div>
          </div>

          {activeTarget && (
            <div className="space-y-3 bg-black/50 border border-amber-500/20 rounded-xl p-3.5">
              <div className="text-xs font-bold text-white">{activeTarget.financialCenter}</div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-[#0d1424] p-2 rounded">
                  <span className="text-[10px] text-slate-400 block">{t.empDisruption}</span>
                  <span className="text-amber-300 font-bold">{t.radiusLabel}: {scaledEmpKm} km</span>
                </div>
                <div className="bg-[#0d1424] p-2 rounded">
                  <span className="text-[10px] text-slate-400 block">{t.thermalRadius}</span>
                  <span className="text-red-400 font-bold">{t.radiusLabel}: {scaledThermalKm} km</span>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <div className="text-[10px] font-mono text-slate-400">{t.drVault}</div>
                <div className="text-emerald-300 font-mono text-xs">{activeTarget.backupDataCenterFailover}</div>
              </div>

              <div className="text-xs space-y-1.5 pt-2 border-t border-white/10">
                <div className="text-[10px] font-mono text-slate-400">{t.safeHaven}</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeTarget.safeHavenHedgeBasket.map((sym) => (
                    <button
                      key={sym}
                      onClick={() => executeOmniCommand(`${sym} GP + EMSX`)}
                      className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                    >
                      🛡️ {t.openSym} {sym}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
