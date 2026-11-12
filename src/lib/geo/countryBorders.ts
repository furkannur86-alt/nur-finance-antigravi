/**
 * NUR EARTH 3D — Global Country Borders, Distinct Physical Map Colors & Cultural Identities
 * Shared SSOT for Three.js 3D Globe (NurEarth3DGlobe) and MapLibre 3D Globe (GoogleEarth3DMapLibre).
 */

export interface CountryPolyline {
  name: string;
  code: string;
  region: "EUROPE" | "ASIA" | "AMERICAS" | "AFRICA" | "OCEANIA" | "MIDDLE_EAST";
  colorHex: string;
  colorNumeric: number;
  culturalIcon: string;
  points: [number, number][]; // [lat, lon]
}

export const COMPREHENSIVE_COUNTRY_BORDERS: CountryPolyline[] = [
  {
    name: "TURKEY",
    code: "TUR",
    region: "MIDDLE_EAST",
    colorHex: "#ef4444",
    colorNumeric: 0xef4444,
    culturalIcon: "🕌 Galata & Bosphorus",
    points: [
      [42.10, 27.90], [41.75, 26.60], [40.85, 26.10], [40.10, 26.20],
      [38.40, 26.20], [36.70, 27.40], [36.10, 29.60], [36.50, 31.00],
      [36.00, 33.00], [36.80, 35.80], [35.90, 36.00], [36.70, 37.00],
      [37.10, 42.40], [37.30, 44.50], [39.00, 44.30], [39.65, 44.80],
      [41.00, 43.60], [41.50, 41.50], [41.35, 36.30], [41.80, 34.00],
      [42.00, 32.00], [41.20, 29.00], [42.10, 27.90],
    ],
  },
  {
    name: "GREECE",
    code: "GRC",
    region: "EUROPE",
    colorHex: "#38bdf8",
    colorNumeric: 0x38bdf8,
    culturalIcon: "🏛️ Parthenon",
    points: [
      [41.75, 26.60], [40.80, 24.00], [39.00, 23.50], [37.50, 23.50],
      [36.50, 22.00], [38.00, 21.00], [39.50, 20.00], [40.50, 21.00],
      [41.20, 23.00], [41.75, 26.60],
    ],
  },
  {
    name: "CYPRUS",
    code: "CYP",
    region: "MIDDLE_EAST",
    colorHex: "#f59e0b",
    colorNumeric: 0xf59e0b,
    culturalIcon: "🫒 Mediterranean",
    points: [
      [35.70, 34.60], [35.00, 34.00], [34.60, 33.00], [35.10, 32.30],
      [35.30, 33.30], [35.70, 34.60],
    ],
  },
  {
    name: "UKRAINE",
    code: "UKR",
    region: "EUROPE",
    colorHex: "#eab308",
    colorNumeric: 0xeab308,
    culturalIcon: "🌾 Golden Steppe",
    points: [
      [52.38, 33.20], [50.80, 35.00], [50.00, 38.00], [48.00, 38.50],
      [47.00, 37.50], [46.50, 35.00], [44.50, 34.00], [45.20, 36.50],
      [46.50, 32.00], [46.50, 30.00], [45.30, 29.60], [48.00, 24.00],
      [51.00, 24.00], [52.00, 30.00], [52.38, 33.20],
    ],
  },
  {
    name: "RUSSIA",
    code: "RUS",
    region: "EUROPE",
    colorHex: "#a855f7",
    colorNumeric: 0xa855f7,
    culturalIcon: "🏰 Kremlin",
    points: [
      [69.00, 33.00], [67.00, 44.00], [68.00, 74.00], [73.00, 80.00],
      [76.00, 112.00], [72.0, 140.0], [66.0, 170.0], [60.0, 163.0],
      [53.0, 142.0], [43.0, 132.0], [48.0, 135.0], [50.0, 120.0],
      [51.0, 88.0], [55.0, 60.0], [51.0, 46.0], [44.0, 47.0],
      [43.5, 40.0], [47.0, 39.0], [50.0, 36.0], [56.0, 31.0],
      [60.0, 28.0], [69.00, 33.00],
    ],
  },
  {
    name: "GERMANY",
    code: "DEU",
    region: "EUROPE",
    colorHex: "#f59e0b",
    colorNumeric: 0xf59e0b,
    culturalIcon: "🐻 Berlin Bear & Eurotower",
    points: [
      [54.90, 8.50], [54.50, 10.00], [54.00, 14.20], [51.00, 15.00],
      [48.60, 13.80], [47.50, 10.50], [47.60, 7.60], [49.00, 8.00],
      [50.30, 6.00], [53.50, 7.00], [54.90, 8.50],
    ],
  },
  {
    name: "SWITZERLAND",
    code: "CHE",
    region: "EUROPE",
    colorHex: "#f43f5e",
    colorNumeric: 0xf43f5e,
    culturalIcon: "🏔️ Matterhorn & Swiss Vault",
    points: [
      [47.80, 8.60], [47.50, 9.60], [46.60, 10.40], [46.00, 9.00],
      [45.80, 7.20], [46.20, 6.00], [47.40, 7.00], [47.80, 8.60],
    ],
  },
  {
    name: "AUSTRIA",
    code: "AUT",
    region: "EUROPE",
    colorHex: "#fb7185",
    colorNumeric: 0xfb7185,
    culturalIcon: "🎻 Hofburg & Vienna",
    points: [
      [49.00, 15.00], [48.60, 17.00], [47.00, 16.50], [46.50, 13.70],
      [47.00, 10.40], [47.60, 12.90], [48.60, 13.80], [49.00, 15.00],
    ],
  },
  {
    name: "FRANCE",
    code: "FRA",
    region: "EUROPE",
    colorHex: "#3b82f6",
    colorNumeric: 0x3b82f6,
    culturalIcon: "🗼 Eiffel Tower",
    points: [
      [51.05, 2.50], [49.00, 6.00], [48.00, 7.50], [46.00, 6.00],
      [43.50, 7.00], [43.00, 3.00], [42.40, 3.15], [43.30, -1.80],
      [46.00, -1.20], [48.50, -4.50], [49.70, -1.90], [50.00, 1.50], [51.05, 2.50],
    ],
  },
  {
    name: "SPAIN",
    code: "ESP",
    region: "EUROPE",
    colorHex: "#f97316",
    colorNumeric: 0xf97316,
    culturalIcon: "☀️ Palacio Real & Madrid Bull",
    points: [
      [43.70, -7.90], [43.30, -1.80], [42.40, 3.15], [40.00, 0.20],
      [36.70, -4.40], [36.00, -5.60], [37.20, -7.40], [41.80, -8.90],
      [43.70, -7.90],
    ],
  },
  {
    name: "UNITED KINGDOM",
    code: "GBR",
    region: "EUROPE",
    colorHex: "#6366f1",
    colorNumeric: 0x6366f1,
    culturalIcon: "🦁 Royal Lion & Big Ben",
    points: [
      [58.60, -3.00], [57.50, -1.80], [53.50, 0.10], [51.00, 1.40],
      [50.00, -5.70], [51.70, -5.00], [54.00, -3.00], [55.00, -5.00],
      [58.50, -5.00], [58.60, -3.00],
    ],
  },
  {
    name: "ITALY",
    code: "ITA",
    region: "EUROPE",
    colorHex: "#10b981",
    colorNumeric: 0x10b981,
    culturalIcon: "🏛️ Colosseum & Duomo",
    points: [
      [46.50, 12.00], [45.50, 13.50], [44.00, 12.50], [41.00, 16.00],
      [40.00, 18.50], [38.00, 15.50], [37.50, 14.00], [40.50, 14.00],
      [44.00, 10.00], [44.30, 8.50], [46.00, 7.00], [46.50, 12.00],
    ],
  },
  {
    name: "IRAN",
    code: "IRN",
    region: "MIDDLE_EAST",
    colorHex: "#d946ef",
    colorNumeric: 0xd946ef,
    culturalIcon: "🏺 Persepolis",
    points: [
      [39.70, 44.80], [38.00, 48.50], [37.00, 54.00], [37.50, 59.00],
      [34.00, 60.50], [31.50, 61.80], [25.30, 61.50], [25.50, 57.00],
      [27.00, 56.50], [29.00, 50.50], [30.00, 48.50], [33.50, 46.00],
      [36.50, 45.00], [39.70, 44.80],
    ],
  },
  {
    name: "SAUDI ARABIA",
    code: "SAU",
    region: "MIDDLE_EAST",
    colorHex: "#22c55e",
    colorNumeric: 0x22c55e,
    culturalIcon: "🌴 Golden Palm & Kingdom Tower",
    points: [
      [31.50, 38.00], [30.00, 48.00], [26.00, 50.00], [24.00, 51.50],
      [24.00, 55.00], [19.00, 55.00], [16.50, 53.00], [16.00, 43.00],
      [22.00, 39.00], [28.00, 35.00], [29.50, 35.00], [31.50, 38.00],
    ],
  },
  {
    name: "UNITED ARAB EMIRATES",
    code: "ARE",
    region: "MIDDLE_EAST",
    colorHex: "#fbbf24",
    colorNumeric: 0xfbbf24,
    culturalIcon: "🦅 Golden Falcon & Burj Khalifa",
    points: [
      [26.00, 56.10], [25.20, 56.35], [24.00, 55.90], [22.90, 55.00],
      [24.10, 51.60], [25.30, 55.30], [26.00, 56.10],
    ],
  },
  {
    name: "EGYPT",
    code: "EGY",
    region: "AFRICA",
    colorHex: "#ca8a04",
    colorNumeric: 0xca8a04,
    culturalIcon: "🔺 Great Pyramids & Suez",
    points: [
      [31.50, 25.00], [31.50, 32.00], [31.30, 34.20], [29.50, 35.00],
      [28.00, 34.50], [22.00, 37.00], [22.00, 25.00], [31.50, 25.00],
    ],
  },
  {
    name: "ISRAEL",
    code: "ISR",
    region: "MIDDLE_EAST",
    colorHex: "#0ea5e9",
    colorNumeric: 0x0ea5e9,
    culturalIcon: "🏛️ Tel Aviv Tech Hub",
    points: [
      [33.10, 35.60], [32.80, 35.60], [31.50, 35.50], [29.50, 34.90],
      [31.30, 34.20], [32.80, 35.00], [33.10, 35.60],
    ],
  },
  {
    name: "UNITED STATES",
    code: "USA",
    region: "AMERICAS",
    colorHex: "#2563eb",
    colorNumeric: 0x2563eb,
    culturalIcon: "🐂 Wall Street Bull & 🗽 Liberty",
    points: [
      [49.00, -123.00], [49.00, -95.00], [48.00, -89.00], [45.00, -75.00],
      [45.00, -67.00], [41.00, -72.00], [35.00, -75.00], [25.00, -80.00],
      [30.00, -84.00], [29.50, -95.00], [26.00, -97.00], [31.80, -106.50],
      [32.50, -117.00], [37.00, -122.50], [46.00, -124.00], [49.00, -123.00],
    ],
  },
  {
    name: "ALASKA (USA)",
    code: "USA_AK",
    region: "AMERICAS",
    colorHex: "#1d4ed8",
    colorNumeric: 0x1d4ed8,
    culturalIcon: "❄️ Arctic Corridor",
    points: [
      [71.00, -156.00], [70.00, -141.00], [60.00, -140.00], [55.00, -132.00],
      [58.00, -154.00], [65.00, -168.00], [71.00, -156.00],
    ],
  },
  {
    name: "CANADA",
    code: "CAN",
    region: "AMERICAS",
    colorHex: "#dc2626",
    colorNumeric: 0xdc2626,
    culturalIcon: "🍁 Maple Leaf & CN Tower",
    points: [
      [70.00, -141.00], [69.00, -100.00], [62.00, -78.00], [52.00, -56.00],
      [45.00, -67.00], [45.00, -75.00], [49.00, -95.00], [49.00, -123.00],
      [55.00, -132.00], [60.00, -140.00], [70.00, -141.00],
    ],
  },
  {
    name: "MEXICO",
    code: "MEX",
    region: "AMERICAS",
    colorHex: "#16a34a",
    colorNumeric: 0x16a34a,
    culturalIcon: "🦅 Aztec Eagle & Reforma",
    points: [
      [32.50, -117.00], [31.80, -106.50], [26.00, -97.00], [21.50, -87.00],
      [18.00, -90.00], [14.50, -92.20], [16.50, -99.00], [23.00, -106.50],
      [32.50, -117.00],
    ],
  },
  {
    name: "CHINA",
    code: "CHN",
    region: "ASIA",
    colorHex: "#e11d48",
    colorNumeric: 0xe11d48,
    culturalIcon: "🐉 Imperial Dragon & The Bund",
    points: [
      [53.50, 123.00], [48.00, 134.00], [43.00, 131.00], [40.00, 124.00],
      [37.00, 122.50], [31.00, 122.00], [22.00, 114.00], [21.50, 108.00],
      [22.00, 100.00], [28.00, 97.00], [28.00, 85.00], [35.50, 78.00],
      [39.00, 74.00], [47.00, 86.00], [49.00, 117.00], [53.50, 123.00],
    ],
  },
  {
    name: "JAPAN",
    code: "JPN",
    region: "ASIA",
    colorHex: "#f43f5e",
    colorNumeric: 0xf43f5e,
    culturalIcon: "⛩️ Torii Gate & Mt. Fuji",
    points: [
      [45.50, 142.00], [43.00, 145.50], [41.50, 141.00], [35.50, 140.00],
      [33.50, 135.00], [31.00, 131.00], [34.00, 129.50], [37.50, 137.00],
      [41.00, 140.00], [45.50, 142.00],
    ],
  },
  {
    name: "TAIWAN",
    code: "TWN",
    region: "ASIA",
    colorHex: "#06b6d4",
    colorNumeric: 0x06b6d4,
    culturalIcon: "💎 Silicon Shield & Taipei 101",
    points: [
      [25.30, 121.50], [24.00, 121.70], [22.00, 120.80], [23.00, 120.10],
      [25.00, 121.00], [25.30, 121.50],
    ],
  },
  {
    name: "INDIA",
    code: "IND",
    region: "ASIA",
    colorHex: "#fb923c",
    colorNumeric: 0xfb923c,
    culturalIcon: "🐘 Royal Elephant & Dalal St",
    points: [
      [35.50, 76.00], [32.00, 79.00], [27.00, 88.00], [26.00, 97.00],
      [22.00, 89.00], [16.00, 82.00], [8.00, 77.50], [15.00, 73.50],
      [20.00, 72.50], [24.00, 68.50], [30.00, 74.00], [35.50, 76.00],
    ],
  },
  {
    name: "BRAZIL",
    code: "BRA",
    region: "AMERICAS",
    colorHex: "#14b8a6",
    colorNumeric: 0x14b8a6,
    culturalIcon: "🌴 Tropical Jaguar & Paulista",
    points: [
      [5.00, -60.00], [4.00, -51.00], [-5.00, -35.00], [-13.00, -38.50],
      [-23.00, -42.00], [-33.50, -53.00], [-25.00, -54.00], [-10.00, -69.00],
      [0.00, -67.00], [5.00, -60.00],
    ],
  },
  {
    name: "AUSTRALIA",
    code: "AUS",
    region: "OCEANIA",
    colorHex: "#facc15",
    colorNumeric: 0xfacc15,
    culturalIcon: "🦘 Golden Kangaroo & Opera",
    points: [
      [-11.00, 142.50], [-20.00, 148.50], [-28.00, 153.50], [-38.00, 149.00],
      [-39.00, 146.00], [-35.00, 137.00], [-32.00, 115.50], [-22.00, 114.00],
      [-15.00, 129.00], [-12.00, 136.00], [-11.00, 142.50],
    ],
  },
];

/**
 * Generates GeoJSON Polygon FeatureCollection for MapLibre 3D Globe
 * so every country has its own distinct physical color fill and sovereign border.
 */
export function getCountryBordersGeoJson() {
  return {
    type: "FeatureCollection" as const,
    features: COMPREHENSIVE_COUNTRY_BORDERS.map((c) => ({
      type: "Feature" as const,
      properties: {
        code: c.code,
        name: c.name,
        region: c.region,
        colorHex: c.colorHex,
        culturalIcon: c.culturalIcon,
      },
      geometry: {
        type: "Polygon" as const,
        coordinates: [c.points.map(([lat, lon]) => [lon, lat])],
      },
    })),
  };
}
