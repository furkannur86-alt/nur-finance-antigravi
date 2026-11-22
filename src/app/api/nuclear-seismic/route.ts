import { NextResponse } from "next/server";

export interface SeismicNuclearEvent {
  id: string;
  timestamp: string;
  locationName: string;
  coordinates: [number, number];
  magnitudeMb: number;
  depthKm: number;
  pToSWaveSpectralRatio: number;
  ctbtoDiscriminatorScore: number; // > 1.5 triggers underground nuclear test suspicion
  classification: "TECTONIC_NATURAL" | "SHALLOW_ANOMALY_WATCH" | "NUCLEAR_TEST_SIGNATURE";
  nearestStrategicAsset: string;
  affectedTickers: string[];
  marketImpactNote: string;
}

export interface NukemapFinancialTarget {
  cityId: string;
  cityName: string;
  financialCenter: string;
  primaryExchange: string;
  simulatedYieldKt: number;
  empDisruptionRadiusKm: number;
  thermalRadiusKm: number;
  backupDataCenterFailover: string;
  safeHavenHedgeBasket: string[];
  estimatedGlobalLiquidityShockPct: number;
}

export interface ElectronicWarfareZone {
  zoneId: string;
  regionName: string;
  gpsJammingIntensityPct: number;
  aisSpoofingDetected: boolean;
  affectedAviationAndShippingTickers: string[];
  statusNote: string;
}

const NUKEMAP_TARGETS: NukemapFinancialTarget[] = [
  {
    cityId: "nyc",
    cityName: "New York (Lower Manhattan & NJ Mahwah)",
    financialCenter: "Wall Street / Fed NY / NYSE & NASDAQ Co-location",
    primaryExchange: "NYSE / NASDAQ / CME",
    simulatedYieldKt: 300,
    empDisruptionRadiusKm: 85.0,
    thermalRadiusKm: 7.4,
    backupDataCenterFailover: "Chicago CME Aurora & Dallas DR Vault (Automated 40ms Failover)",
    safeHavenHedgeBasket: ["XAUUSD", "CHF", "US10Y", "LMT", "NOC"],
    estimatedGlobalLiquidityShockPct: -24.5,
  },
  {
    cityId: "ldn",
    cityName: "London (Canary Wharf & City of London)",
    financialCenter: "LSE / LME / Global FX Clearing Hub (38% Global FX Volume)",
    primaryExchange: "LSE / ICE Europe",
    simulatedYieldKt: 250,
    empDisruptionRadiusKm: 78.0,
    thermalRadiusKm: 6.9,
    backupDataCenterFailover: "Zurich SIX & Frankfurt Equinix FR2",
    safeHavenHedgeBasket: ["XAUUSD", "USDCHF", "RHM.DE", "BA.L"],
    estimatedGlobalLiquidityShockPct: -19.2,
  },
  {
    cityId: "tai",
    cityName: "Hsinchu & Taipei (Taiwan Semiconductor Belt)",
    financialCenter: "TSMC 2nm/3nm Fab 12/18 & Global AI Chip Supply Core",
    primaryExchange: "TWSE / Global Tech Supply Chain",
    simulatedYieldKt: 150,
    empDisruptionRadiusKm: 62.0,
    thermalRadiusKm: 5.8,
    backupDataCenterFailover: "TSMC Arizona & Kumamoto Japan (Capacity Relief: 14%)",
    safeHavenHedgeBasket: ["XAUUSD", "INTC", "SOXS", "UVXY"],
    estimatedGlobalLiquidityShockPct: -31.0,
  },
  {
    cityId: "ist",
    cityName: "Istanbul (IFC Atasehir & Borsa Istanbul)",
    financialCenter: "Borsa Istanbul / Central Bank / Eurasian Energy Chokepoint",
    primaryExchange: "BIST / VIOP",
    simulatedYieldKt: 150,
    empDisruptionRadiusKm: 60.0,
    thermalRadiusKm: 5.7,
    backupDataCenterFailover: "Ankara CBRT / MKK Disaster Recovery Center (DRC)",
    safeHavenHedgeBasket: ["XAUUSD", "USDTRY", "ASELS", "GLDTR"],
    estimatedGlobalLiquidityShockPct: -8.4,
  },
];

const EW_GPS_ZONES: ElectronicWarfareZone[] = [
  {
    zoneId: "ew-emed",
    regionName: "Eastern Mediterranean & Red Sea Aviation/Maritime Corridor",
    gpsJammingIntensityPct: 84,
    aisSpoofingDetected: true,
    affectedAviationAndShippingTickers: ["THYAO", "PGSUS", "LHA.DE", "ZIM"],
    statusNote: "Civil aviation INS backup navigation active; container AIS position offset by 12 nm.",
  },
  {
    zoneId: "ew-baltic",
    regionName: "Baltic Sea & Kaliningrad Border Corridor",
    gpsJammingIntensityPct: 76,
    aisSpoofingDetected: true,
    affectedAviationAndShippingTickers: ["FINNAIR", "SAAB-B.ST", "RHM.DE", "KOG.OL"],
    statusNote: "High-power electronic jamming on GNSS L1/L2 bands; positive alpha in Nordic defense assets.",
  },
  {
    zoneId: "ew-hormuz",
    regionName: "Strait of Hormuz & Persian Gulf Tanker Route",
    gpsJammingIntensityPct: 79,
    aisSpoofingDetected: true,
    affectedAviationAndShippingTickers: ["BRENT", "FRO", "TUPRS", "XOM"],
    statusNote: "Spoofed AIS circular tracking signals detected across VLCC crude tankers.",
  },
];

export async function GET() {
  const seismicEvents: SeismicNuclearEvent[] = [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2200);
    const res = await fetch(
      "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=5&minmagnitude=4.4",
      { signal: controller.signal, next: { revalidate: 600 } }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const features = Array.isArray(data?.features) ? data.features.slice(0, 4) : [];
      for (const f of features) {
        const mag = Number(f?.properties?.mag || 4.6);
        const place = String(f?.properties?.place || "Pacific Rim Seismic Zone");
        const coords = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [121.0, 24.0, 12.0];
        const depthKm = Math.max(0.5, Number(coords[2] ?? 10));
        const isShallow = depthKm < 5.0;
        const pToSRatio = isShallow ? 2.15 : 0.78;
        const discScore = Number((Math.log10(pToSRatio) + (isShallow ? 0.95 : -0.2)).toFixed(2));

        seismicEvents.push({
          id: String(f?.id || `usgs-${Math.random()}`),
          timestamp: new Date(f?.properties?.time || Date.now()).toLocaleTimeString(),
          locationName: place,
          coordinates: [Number(coords[1] || 24.0), Number(coords[0] || 121.0)],
          magnitudeMb: mag,
          depthKm,
          pToSWaveSpectralRatio: pToSRatio,
          ctbtoDiscriminatorScore: discScore,
          classification:
            discScore > 1.5
              ? "NUCLEAR_TEST_SIGNATURE"
              : isShallow
              ? "SHALLOW_ANOMALY_WATCH"
              : "TECTONIC_NATURAL",
          nearestStrategicAsset: place.toLowerCase().includes("taiwan") || place.toLowerCase().includes("japan")
            ? "Asian Semiconductor & Nuclear Fleet Belt"
            : "Global Energy & Undersea Cable Fault Line",
          affectedTickers: ["TSM", "NVDA", "XAUUSD", "CCJ"],
          marketImpactNote: isShallow
            ? "Shallow focal depth (<5km) triggers CTBTO spectral discrimination filter."
            : "Natural tectonic signature (P/S < 1.0); no industrial facility damage reported.",
        });
      }
    }
  } catch {
    // Fallback below
  }

  // Always include strategic CTBTO monitoring reference stations
  seismicEvents.unshift(
    {
      id: "ctbto-punggyeri-watch",
      timestamp: "CTBTO IMS • Continuous Telemetry",
      locationName: "Kilju / Punggye-ri Nuclear Test Site Monitoring (North Korea)",
      coordinates: [41.28, 129.08],
      magnitudeMb: 2.1,
      depthKm: 1.2,
      pToSWaveSpectralRatio: 1.42,
      ctbtoDiscriminatorScore: 0.65,
      classification: "SHALLOW_ANOMALY_WATCH",
      nearestStrategicAsset: "East Asian Defense & Seoul/Tokyo Capital Markets",
      affectedTickers: ["LMT", "RTX", "XAUUSD", "USDJPY"],
      marketImpactNote: "Tunnel excavation/maintenance micro-seismic activity; below active nuclear explosion threshold (D > 1.50).",
    },
    {
      id: "ctbto-hsinchu-fab",
      timestamp: "TSMC Seismic Shield • Live",
      locationName: "Hsinchu Science Park (Taiwan 2nm/3nm Semiconductor Hub)",
      coordinates: [24.78, 121.0],
      magnitudeMb: 3.4,
      depthKm: 18.5,
      pToSWaveSpectralRatio: 0.68,
      ctbtoDiscriminatorScore: -0.35,
      classification: "TECTONIC_NATURAL",
      nearestStrategicAsset: "TSMC Fab 12 / Fab 18 EUV Lithography Clusters",
      affectedTickers: ["TSM", "NVDA", "ASML", "AMD"],
      marketImpactNote: "Automated seismic damping engaged on EUV systems; wafer production loss 0.0%.",
    }
  );

  return NextResponse.json({
    status: "OK",
    defconLevel: 3,
    doomsdayClockSecondsToMidnight: 85,
    iaeaRadiationStatus: "NORMAL_BACKGROUND (0.11 µSv/h — Zaporizhzhia & Bushehr Monitored)",
    noaaSolarKpIndex: 4.3,
    solarStormAlert: "G1_MINOR_GEOMAGNETIC_WATCH (Satellite & HF Radio Monitored)",
    seismicEvents,
    nukemapTargets: NUKEMAP_TARGETS,
    electronicWarfareZones: EW_GPS_ZONES,
    timestamp: new Date().toISOString(),
  });
}

