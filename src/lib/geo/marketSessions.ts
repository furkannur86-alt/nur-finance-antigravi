/**
 * NUR FINANCE — REAL-TIME GLOBAL EXCHANGE SESSION ENGINE & PHYSICAL WORLD MAP
 *
 * Single-model session state calculator (DST-aware via Intl.DateTimeFormat)
 * mapping every major global stock exchange to its physical country polygon
 * and unified visual color code:
 *   - OPEN        -> Emerald (#10b981)
 *   - PRE_MARKET  -> Amber   (#f59e0b)
 *   - AFTER_HOURS -> Violet  (#a855f7)
 *   - CLOSED      -> Slate   (#475569)
 */

import { COMPREHENSIVE_COUNTRY_BORDERS } from "@/lib/geo/countryBorders";

export type MarketSessionPhase = "OPEN" | "PRE_MARKET" | "AFTER_HOURS" | "CLOSED";

export interface SessionVisualStyle {
  phase: MarketSessionPhase;
  label: string;
  shortLabel: string;
  hex: string;
  fillRgba: string;
  strokeRgba: string;
  glowRgba: string;
  badgeClass: string;
}

export const SESSION_STYLES: Record<MarketSessionPhase, SessionVisualStyle> = {
  OPEN: {
    phase: "OPEN",
    label: "OPEN",
    shortLabel: "OPEN",
    hex: "#10b981",
    fillRgba: "rgba(16, 185, 129, 0.58)",
    strokeRgba: "rgba(52, 211, 153, 0.98)",
    glowRgba: "rgba(16, 185, 129, 0.45)",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/50",
  },
  PRE_MARKET: {
    phase: "PRE_MARKET",
    label: "PRE-MARKET",
    shortLabel: "PRE",
    hex: "#f59e0b",
    fillRgba: "rgba(245, 158, 11, 0.54)",
    strokeRgba: "rgba(251, 191, 36, 0.98)",
    glowRgba: "rgba(245, 158, 11, 0.42)",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-400/50",
  },
  AFTER_HOURS: {
    phase: "AFTER_HOURS",
    label: "AFTER-HOURS",
    shortLabel: "AFTER",
    hex: "#a855f7",
    fillRgba: "rgba(168, 85, 247, 0.54)",
    strokeRgba: "rgba(192, 132, 252, 0.98)",
    glowRgba: "rgba(168, 85, 247, 0.42)",
    badgeClass: "bg-purple-500/20 text-purple-300 border-purple-400/50",
  },
  CLOSED: {
    phase: "CLOSED",
    label: "CLOSED",
    shortLabel: "CLOSED",
    hex: "#64748b",
    fillRgba: "rgba(51, 65, 85, 0.55)",
    strokeRgba: "rgba(100, 116, 139, 0.55)",
    glowRgba: "rgba(100, 116, 139, 0.12)",
    badgeClass: "bg-slate-800/70 text-slate-400 border-slate-700/70",
  },
};

export interface ExchangeScheduleSpec {
  id: string;
  shortCode: string;
  name: string;
  countryCode: string; // matches physical polygon code
  countryName: string;
  city: string;
  lat: number;
  lon: number;
  timeZone: string;
  /** 0=Sun .. 6=Sat trading days */
  tradingDays: number[];
  /** Minutes from local midnight */
  preOpenMin: number;
  openMin: number;
  closeMin: number;
  afterCloseMin: number;
}

export interface LiveExchangeStatus extends ExchangeScheduleSpec {
  phase: MarketSessionPhase;
  localTime: string;
  localWeekday: string;
  style: SessionVisualStyle;
}

const MON_FRI = [1, 2, 3, 4, 5];
const SUN_THU = [0, 1, 2, 3, 4];

const hm = (h: number, m: number) => h * 60 + m;

export const GLOBAL_EXCHANGE_SCHEDULES: ExchangeScheduleSpec[] = [
  {
    id: "nyse",
    shortCode: "NYSE",
    name: "NYSE / NASDAQ",
    countryCode: "USA",
    countryName: "United States",
    city: "New York",
    lat: 40.71,
    lon: -74.01,
    timeZone: "America/New_York",
    tradingDays: MON_FRI,
    preOpenMin: hm(4, 0),
    openMin: hm(9, 30),
    closeMin: hm(16, 0),
    afterCloseMin: hm(20, 0),
  },
  {
    id: "tsx",
    shortCode: "TSX",
    name: "Toronto Stock Exchange",
    countryCode: "CAN",
    countryName: "Canada",
    city: "Toronto",
    lat: 43.65,
    lon: -79.38,
    timeZone: "America/Toronto",
    tradingDays: MON_FRI,
    preOpenMin: hm(7, 0),
    openMin: hm(9, 30),
    closeMin: hm(16, 0),
    afterCloseMin: hm(17, 0),
  },
  {
    id: "bmv",
    shortCode: "BMV",
    name: "Bolsa Mexicana",
    countryCode: "MEX",
    countryName: "Mexico",
    city: "Mexico City",
    lat: 19.43,
    lon: -99.13,
    timeZone: "America/Mexico_City",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 0),
    openMin: hm(8, 30),
    closeMin: hm(15, 0),
    afterCloseMin: hm(16, 0),
  },
  {
    id: "b3",
    shortCode: "B3",
    name: "B3 São Paulo",
    countryCode: "BRA",
    countryName: "Brazil",
    city: "São Paulo",
    lat: -23.55,
    lon: -46.63,
    timeZone: "America/Sao_Paulo",
    tradingDays: MON_FRI,
    preOpenMin: hm(9, 30),
    openMin: hm(10, 0),
    closeMin: hm(17, 0),
    afterCloseMin: hm(18, 0),
  },
  {
    id: "lse",
    shortCode: "LSE",
    name: "London Stock Exchange",
    countryCode: "GBR",
    countryName: "United Kingdom",
    city: "London",
    lat: 51.51,
    lon: -0.1,
    timeZone: "Europe/London",
    tradingDays: MON_FRI,
    preOpenMin: hm(5, 5),
    openMin: hm(8, 0),
    closeMin: hm(16, 30),
    afterCloseMin: hm(17, 30),
  },
  {
    id: "xetra",
    shortCode: "DAX",
    name: "Deutsche Börse XETRA",
    countryCode: "DEU",
    countryName: "Germany",
    city: "Frankfurt",
    lat: 50.11,
    lon: 8.68,
    timeZone: "Europe/Berlin",
    tradingDays: MON_FRI,
    preOpenMin: hm(7, 30),
    openMin: hm(9, 0),
    closeMin: hm(17, 30),
    afterCloseMin: hm(20, 0),
  },
  {
    id: "epa",
    shortCode: "CAC",
    name: "Euronext Paris",
    countryCode: "FRA",
    countryName: "France",
    city: "Paris",
    lat: 48.86,
    lon: 2.35,
    timeZone: "Europe/Paris",
    tradingDays: MON_FRI,
    preOpenMin: hm(7, 15),
    openMin: hm(9, 0),
    closeMin: hm(17, 30),
    afterCloseMin: hm(18, 30),
  },
  {
    id: "six",
    shortCode: "SIX",
    name: "SIX Swiss Exchange",
    countryCode: "CHE",
    countryName: "Switzerland",
    city: "Zurich",
    lat: 47.37,
    lon: 8.54,
    timeZone: "Europe/Zurich",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 30),
    openMin: hm(9, 0),
    closeMin: hm(17, 30),
    afterCloseMin: hm(18, 0),
  },
  {
    id: "bit",
    shortCode: "MIB",
    name: "Borsa Italiana",
    countryCode: "ITA",
    countryName: "Italy",
    city: "Milan",
    lat: 45.46,
    lon: 9.19,
    timeZone: "Europe/Rome",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 0),
    openMin: hm(9, 0),
    closeMin: hm(17, 30),
    afterCloseMin: hm(20, 30),
  },
  {
    id: "bme",
    shortCode: "IBEX",
    name: "Bolsa de Madrid",
    countryCode: "ESP",
    countryName: "Spain",
    city: "Madrid",
    lat: 40.42,
    lon: -3.7,
    timeZone: "Europe/Madrid",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 30),
    openMin: hm(9, 0),
    closeMin: hm(17, 30),
    afterCloseMin: hm(18, 0),
  },
  {
    id: "bist",
    shortCode: "BIST",
    name: "Borsa İstanbul",
    countryCode: "TUR",
    countryName: "Türkiye",
    city: "Istanbul",
    lat: 41.01,
    lon: 28.98,
    timeZone: "Europe/Istanbul",
    tradingDays: MON_FRI,
    preOpenMin: hm(9, 40),
    openMin: hm(10, 0),
    closeMin: hm(18, 0),
    afterCloseMin: hm(18, 30),
  },
  {
    id: "tadawul",
    shortCode: "TASI",
    name: "Saudi Exchange (Tadawul)",
    countryCode: "SAU",
    countryName: "Saudi Arabia",
    city: "Riyadh",
    lat: 24.71,
    lon: 46.67,
    timeZone: "Asia/Riyadh",
    tradingDays: SUN_THU,
    preOpenMin: hm(9, 30),
    openMin: hm(10, 0),
    closeMin: hm(15, 0),
    afterCloseMin: hm(15, 30),
  },
  {
    id: "dfm",
    shortCode: "DFM",
    name: "Dubai / Abu Dhabi Exchange",
    countryCode: "ARE",
    countryName: "UAE",
    city: "Dubai",
    lat: 25.2,
    lon: 55.27,
    timeZone: "Asia/Dubai",
    tradingDays: MON_FRI,
    preOpenMin: hm(9, 30),
    openMin: hm(10, 0),
    closeMin: hm(15, 0),
    afterCloseMin: hm(15, 30),
  },
  {
    id: "jse",
    shortCode: "JSE",
    name: "Johannesburg Stock Exchange",
    countryCode: "ZAF",
    countryName: "South Africa",
    city: "Johannesburg",
    lat: -26.2,
    lon: 28.04,
    timeZone: "Africa/Johannesburg",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 30),
    openMin: hm(9, 0),
    closeMin: hm(17, 0),
    afterCloseMin: hm(17, 30),
  },
  {
    id: "nse",
    shortCode: "NSE",
    name: "National Stock Exchange India",
    countryCode: "IND",
    countryName: "India",
    city: "Mumbai",
    lat: 19.07,
    lon: 72.88,
    timeZone: "Asia/Kolkata",
    tradingDays: MON_FRI,
    preOpenMin: hm(9, 0),
    openMin: hm(9, 15),
    closeMin: hm(15, 30),
    afterCloseMin: hm(16, 0),
  },
  {
    id: "sse",
    shortCode: "SSE",
    name: "Shanghai Stock Exchange",
    countryCode: "CHN",
    countryName: "China",
    city: "Shanghai",
    lat: 31.23,
    lon: 121.47,
    timeZone: "Asia/Shanghai",
    tradingDays: MON_FRI,
    preOpenMin: hm(9, 15),
    openMin: hm(9, 30),
    closeMin: hm(15, 0),
    afterCloseMin: hm(15, 30),
  },
  {
    id: "twse",
    shortCode: "TWSE",
    name: "Taiwan Stock Exchange",
    countryCode: "TWN",
    countryName: "Taiwan",
    city: "Taipei",
    lat: 25.03,
    lon: 121.56,
    timeZone: "Asia/Taipei",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 30),
    openMin: hm(9, 0),
    closeMin: hm(13, 30),
    afterCloseMin: hm(14, 30),
  },
  {
    id: "krx",
    shortCode: "KRX",
    name: "Korea Exchange",
    countryCode: "KOR",
    countryName: "South Korea",
    city: "Seoul",
    lat: 37.56,
    lon: 126.98,
    timeZone: "Asia/Seoul",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 30),
    openMin: hm(9, 0),
    closeMin: hm(15, 30),
    afterCloseMin: hm(18, 0),
  },
  {
    id: "tse",
    shortCode: "TSE",
    name: "Tokyo Stock Exchange",
    countryCode: "JPN",
    countryName: "Japan",
    city: "Tokyo",
    lat: 35.68,
    lon: 139.77,
    timeZone: "Asia/Tokyo",
    tradingDays: MON_FRI,
    preOpenMin: hm(8, 0),
    openMin: hm(9, 0),
    closeMin: hm(15, 30),
    afterCloseMin: hm(16, 30),
  },
  {
    id: "asx",
    shortCode: "ASX",
    name: "Australian Securities Exchange",
    countryCode: "AUS",
    countryName: "Australia",
    city: "Sydney",
    lat: -33.87,
    lon: 151.21,
    timeZone: "Australia/Sydney",
    tradingDays: MON_FRI,
    preOpenMin: hm(7, 0),
    openMin: hm(10, 0),
    closeMin: hm(16, 0),
    afterCloseMin: hm(16, 30),
  },
];

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function evaluateExchangeSession(
  spec: ExchangeScheduleSpec,
  now: Date = new Date()
): LiveExchangeStatus {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: spec.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hourRaw = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const dayNum = WEEKDAY_MAP[weekdayStr] ?? 1;
  const mins = hour * 60 + minute;

  let phase: MarketSessionPhase = "CLOSED";
  if (spec.tradingDays.includes(dayNum)) {
    if (mins >= spec.openMin && mins < spec.closeMin) {
      phase = "OPEN";
    } else if (mins >= spec.preOpenMin && mins < spec.openMin) {
      phase = "PRE_MARKET";
    } else if (mins >= spec.closeMin && mins < spec.afterCloseMin) {
      phase = "AFTER_HOURS";
    }
  }

  return {
    ...spec,
    phase,
    localTime: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    localWeekday: weekdayStr,
    style: SESSION_STYLES[phase],
  };
}

export function getAllLiveExchangeSessions(now: Date = new Date()): LiveExchangeStatus[] {
  return GLOBAL_EXCHANGE_SCHEDULES.map((spec) => evaluateExchangeSession(spec, now));
}

export interface PhysicalLandPolygon {
  code: string;
  name: string;
  points: [number, number][]; // [lat, lon]
}

/**
 * Supplemental physical world landmasses so the entire Earth (Africa, South America,
 * Nordics, Greenland, South Korea, South Africa, Southeast Asia, New Zealand)
 * is drawn accurately alongside COMPREHENSIVE_COUNTRY_BORDERS.
 */
const SUPPLEMENTAL_PHYSICAL_LANDMASSES: PhysicalLandPolygon[] = [
  {
    code: "KOR",
    name: "SOUTH KOREA",
    points: [
      [38.3, 126.5], [38.2, 128.4], [35.1, 129.2], [34.6, 126.4], [37.5, 126.2], [38.3, 126.5],
    ],
  },
  {
    code: "ZAF",
    name: "SOUTH AFRICA",
    points: [
      [-22.2, 29.5], [-26.8, 32.8], [-34.0, 25.6], [-34.8, 20.0], [-33.9, 18.4],
      [-28.6, 16.5], [-24.8, 20.0], [-22.2, 29.5],
    ],
  },
  {
    code: "AFRICA_BASE",
    name: "AFRICA",
    points: [
      [35.8, -5.6], [37.1, 10.2], [32.5, 15.0], [31.5, 25.0], [22.0, 37.0],
      [11.8, 51.3], [2.0, 45.3], [-10.5, 40.5], [-26.0, 33.0], [-22.2, 29.5],
      [-24.8, 20.0], [-28.6, 16.5], [-17.0, 11.8], [-6.0, 12.2], [4.0, 9.5],
      [5.0, -4.0], [4.5, -8.0], [14.7, -17.4], [21.0, -17.0], [31.0, -9.8], [35.8, -5.6],
    ],
  },
  {
    code: "SA_WEST",
    name: "SOUTH AMERICA",
    points: [
      [11.0, -75.0], [10.0, -62.0], [5.0, -60.0], [0.0, -67.0], [-10.0, -69.0],
      [-25.0, -54.0], [-33.5, -53.0], [-42.0, -63.0], [-54.8, -68.0], [-46.0, -75.0],
      [-33.0, -71.6], [-18.0, -70.5], [-5.0, -81.2], [2.0, -79.0], [11.0, -75.0],
    ],
  },
  {
    code: "NORDICS",
    name: "SCANDINAVIA",
    points: [
      [55.4, 13.0], [59.3, 18.5], [65.5, 22.0], [70.5, 28.0], [69.0, 18.0],
      [62.0, 5.0], [58.0, 7.0], [59.8, 10.7], [55.4, 13.0],
    ],
  },
  {
    code: "GREENLAND",
    name: "GREENLAND",
    points: [
      [60.0, -44.0], [68.0, -28.0], [79.0, -18.0], [82.5, -35.0], [76.0, -68.0],
      [66.0, -53.0], [60.0, -44.0],
    ],
  },
  {
    code: "SE_ASIA",
    name: "SOUTHEAST ASIA",
    points: [
      [21.5, 100.0], [21.0, 107.0], [12.0, 109.2], [8.6, 105.0], [13.5, 100.5],
      [1.3, 103.8], [6.5, 99.5], [16.5, 96.2], [21.5, 100.0],
    ],
  },
  {
    code: "INDONESIA",
    name: "INDONESIA",
    points: [
      [5.5, 95.3], [-6.0, 105.8], [-8.5, 115.0], [-7.5, 119.0], [-6.0, 112.0],
      [-1.0, 104.0], [5.5, 95.3],
    ],
  },
  {
    code: "NZL",
    name: "NEW ZEALAND",
    points: [
      [-34.5, 173.0], [-38.0, 178.5], [-41.5, 175.0], [-46.5, 168.0], [-43.0, 170.0], [-34.5, 173.0],
    ],
  },
  {
    code: "MADAGASCAR",
    name: "MADAGASCAR",
    points: [
      [-12.2, 49.2], [-18.0, 49.4], [-25.2, 46.8], [-25.0, 44.0], [-16.0, 45.0], [-12.2, 49.2],
    ],
  },
];

export const ALL_PHYSICAL_POLYGONS: PhysicalLandPolygon[] = [
  ...SUPPLEMENTAL_PHYSICAL_LANDMASSES,
  ...COMPREHENSIVE_COUNTRY_BORDERS.map((c) => ({
    code: c.code === "USA_AK" ? "USA" : c.code,
    name: c.name,
    points: c.points,
  })),
];

/**
 * Returns a Date representing a realistic weekday UTC snapshot so users inspecting
 * on weekends can preview all 4 session colors (OPEN / PRE / AFTER / CLOSED) at once.
 * Example: Wednesday 13:00 UTC -> Europe & BIST OPEN, US PRE-MARKET, Asia AFTER/CLOSED.
 */
export function getWeekdayPreviewDate(utcHour: number): Date {
  // 2026-12-09 is a Wednesday
  const d = new Date(Date.UTC(2026, 11, 9, utcHour, 15, 0));
  return d;
}
