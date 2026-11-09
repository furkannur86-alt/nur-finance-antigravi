/**
 * NUR Finance Automated 1280x720 YouTube Thumbnail Generator
 * 
 * Generates broadcast-grade 1280x720 thumbnails with:
 * - High-contrast Bloomberg/Reuters dark palette (#07090E, gold #F5A623, cyber blue #00D4FF, green #00C896, red #FF4D6A)
 * - Dynamic ticker badges (e.g. BTC +4.2%, NVDA -1.8%, XAU $2,780)
 * - Category banner (DAILY BRIEF, DEEP DIVE, DEPIN METRICS, BREAKING FLASH)
 * - Official NUR Finance Eagle Crest watermark
 * - EU AI Act Article 50 transparent synthetic disclosure tag
 */

export interface ThumbnailBadge {
  symbol: string;
  value: string;
  changePercent?: number; // e.g. +3.4 or -1.2
}

export interface ThumbnailConfig {
  title: string;
  subtitle?: string;
  category: "DAILY BRIEF" | "DEEP DIVE" | "DEPIN METRICS" | "BREAKING FLASH" | "QUANT LAB";
  anchorName?: string;
  badges: ThumbnailBadge[];
  marketMood?: "bullish" | "bearish" | "neutral" | "breaking";
  channelName?: string;
}

/**
 * Generate 1280x720 SVG buffer for the thumbnail.
 * Can be saved directly as .svg or rendered via sharp/resvg/canvas into PNG/JPEG.
 */
export function generateThumbnailSvg(config: ThumbnailConfig): string {
  const {
    title,
    subtitle = "INSTITUTIONAL QUANT TELEMETRY & 24/7 GLOBAL MACRO",
    category,
    anchorName = "Elena Vance & Marcus Sterling",
    badges,
    marketMood = "neutral",
    channelName = "NUR TV GLOBAL 24/7",
  } = config;

  const accentColor =
    category === "BREAKING FLASH"
      ? "#FF3B30"
      : category === "DEPIN METRICS"
      ? "#00D4FF"
      : marketMood === "bullish"
      ? "#00C896"
      : marketMood === "bearish"
      ? "#FF4D6A"
      : "#F5A623";

  // Build Badges SVG row
  const badgeWidth = 220;
  const badgeHeight = 70;
  const badgesSvg = badges
    .slice(0, 4)
    .map((b, i) => {
      const bx = 80 + i * (badgeWidth + 20);
      const by = 580;
      const isPos = (b.changePercent ?? 0) >= 0;
      const changeColor = isPos ? "#00C896" : "#FF4D6A";
      const changeSign = isPos ? "+" : "";
      const changeText =
        b.changePercent !== undefined ? `${changeSign}${b.changePercent.toFixed(1)}%` : "";

      return `
      <g transform="translate(${bx}, ${by})">
        <rect width="${badgeWidth}" height="${badgeHeight}" rx="8" fill="#12151C" stroke="#1E2330" stroke-width="1.5" />
        <text x="16" y="28" fill="#7A8090" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="1">${b.symbol}</text>
        <text x="16" y="54" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="800">${b.value}</text>
        ${
          changeText
            ? `<text x="${badgeWidth - 16}" y="42" fill="${changeColor}" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700">${changeText}</text>`
            : ""
        }
      </g>
    `;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="720" viewBox="0 0 1280 720" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1280" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#07090E" />
      <stop offset="60%" stop-color="#0E121A" />
      <stop offset="100%" stop-color="#080B11" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.25" />
      <stop offset="100%" stop-color="${accentColor}" stop-opacity="0" />
    </linearGradient>
    <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="1"/>
    </pattern>
  </defs>

  <!-- Background Base -->
  <rect width="1280" height="720" fill="url(#bgGrad)" />
  <rect width="1280" height="720" fill="url(#gridPattern)" />

  <!-- Dynamic Radial Glow in top right & bottom left -->
  <circle cx="1100" cy="150" r="350" fill="url(#glowGrad)" />
  <circle cx="150" cy="650" r="280" fill="url(#glowGrad)" />

  <!-- Top Institutional Bar -->
  <rect x="0" y="0" width="1280" height="70" fill="#0A0D14" fill-opacity="0.8" />
  <line x1="0" y1="70" x2="1280" y2="70" stroke="#1E2330" stroke-width="1.5" />

  <!-- Channel Brand & Eagle Crest Emblem -->
  <g transform="translate(80, 20)">
    <!-- Eagle Crest Hexagon Emblem -->
    <polygon points="15,0 30,8.6 30,25.9 15,34.6 0,25.9 0,8.6" fill="${accentColor}" fill-opacity="0.2" stroke="${accentColor}" stroke-width="1.5" />
    <path d="M 15 8 L 22 17 L 15 26 L 8 17 Z" fill="${accentColor}" />
    <text x="44" y="24" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="900" letter-spacing="2">NUR FINANCE</text>
    <text x="210" y="24" fill="#F5A623" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" letter-spacing="1.5">SOVEREIGN TRUST</text>
  </g>

  <!-- Channel Name Badge (Right) -->
  <g transform="translate(980, 20)">
    <rect width="220" height="32" rx="16" fill="#151A24" stroke="#252D3D" stroke-width="1" />
    <circle cx="20" cy="16" r="5" fill="#FF3B30" />
    <text x="36" y="21" fill="#E8EAF0" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1">${channelName}</text>
  </g>

  <!-- Category Pill -->
  <g transform="translate(80, 130)">
    <rect width="200" height="38" rx="6" fill="${accentColor}" fill-opacity="0.15" stroke="${accentColor}" stroke-width="1.5" />
    <text x="100" y="24" fill="${accentColor}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="900" letter-spacing="2">${category}</text>
  </g>

  <!-- Live Market Anchor Tag -->
  <g transform="translate(300, 130)">
    <rect width="280" height="38" rx="6" fill="#151A24" stroke="#1E2330" stroke-width="1" />
    <text x="140" y="24" fill="#9AA2B1" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" letter-spacing="0.5">Anchored by ${anchorName}</text>
  </g>

  <!-- Main Headline Title (Max 2 lines) -->
  <text x="80" y="250" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="54" font-weight="900" letter-spacing="-0.5">
    ${escapeXml(title)}
  </text>

  <!-- Subtitle -->
  <text x="80" y="320" fill="#8E97A8" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="500" letter-spacing="0.5">
    ${escapeXml(subtitle)}
  </text>

  <!-- Decorative Candlestick & Quant Curve Graph (Right side preview) -->
  <g transform="translate(820, 180)" opacity="0.85">
    <rect width="380" height="260" rx="12" fill="#0C0F17" stroke="#1A202C" stroke-width="1.5" />
    <!-- Grid lines -->
    <line x1="20" y1="70" x2="360" y2="70" stroke="#1E2433" stroke-width="1" stroke-dasharray="4,4" />
    <line x1="20" y1="130" x2="360" y2="130" stroke="#1E2433" stroke-width="1" stroke-dasharray="4,4" />
    <line x1="20" y1="190" x2="360" y2="190" stroke="#1E2433" stroke-width="1" stroke-dasharray="4,4" />

    <!-- Candlesticks -->
    <line x1="60" y1="80" x2="60" y2="200" stroke="#00C896" stroke-width="2" />
    <rect x="52" y="100" width="16" height="70" fill="#00C896" rx="2" />

    <line x1="120" y1="50" x2="120" y2="170" stroke="#00C896" stroke-width="2" />
    <rect x="112" y="70" width="16" height="60" fill="#00C896" rx="2" />

    <line x1="180" y1="90" x2="180" y2="220" stroke="#FF4D6A" stroke-width="2" />
    <rect x="172" y="110" width="16" height="80" fill="#FF4D6A" rx="2" />

    <line x1="240" y1="60" x2="240" y2="190" stroke="#00C896" stroke-width="2" />
    <rect x="232" y="80" width="16" height="75" fill="#00C896" rx="2" />

    <line x1="300" y1="40" x2="300" y2="150" stroke="#00C896" stroke-width="2" />
    <rect x="292" y="55" width="16" height="65" fill="#00C896" rx="2" />

    <!-- Smooth Exponential Curve Overlay -->
    <path d="M 40 210 Q 150 180 220 120 T 340 60" fill="none" stroke="${accentColor}" stroke-width="3.5" />
    <circle cx="340" cy="60" r="5" fill="${accentColor}" />
  </g>

  <!-- Live Market Badges -->
  ${badgesSvg}

  <!-- Lower Compliance Watermark: EU AI Act Article 50 & Non-Custodial Declaration -->
  <g transform="translate(80, 680)">
    <text x="0" y="15" fill="#4E5566" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" letter-spacing="0.5">
      EU AI ACT ART. 50 TRANSPARENT SYNTHETIC BROADCAST â€¢ BAFIN Â§32 KWG NON-CUSTODIAL â€¢ NURFINANS.COM
    </text>
  </g>

  <!-- Bottom-Right Eagle Crest Seal Stamp -->
  <g transform="translate(1120, 660)">
    <rect width="80" height="28" rx="4" fill="#151A24" stroke="#252D3D" stroke-width="1" />
    <text x="40" y="18" fill="#F5A623" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="800" letter-spacing="1">1080P 60</text>
  </g>
</svg>`;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

