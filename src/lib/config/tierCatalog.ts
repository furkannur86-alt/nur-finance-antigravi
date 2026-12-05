/**
 * NUR FINANCE (`nurfinans.com`) — Sovereign Hybrid Pricing & Tier Catalog (SSOT)
 * Grounded in NUR_FINANCE_MASTER.md v8.1 (§2.0-§2.1):
 * - EU Geo-Blocking Reg. (EU) 2018/302 compliant: uniform EEA EUR schedule + non-EU localized PPP.
 * - Eliminates the 4.06x €49->€199 cliff: Quant & Macro Pro (HERO) is €149/mo monthly OR €99/mo billed annually / Founding 45d.
 * - Strict AI model downgrade gates + BYOK real-time market data boundary (>92% target gross margin).
 */

export type TierId =
  | "observer"
  | "pro"
  | "quant_pro"
  | "institutional"
  | "enterprise_team"
  | "sovereign";

export type PricingZoneId =
  | "zone1_sovereign_usd"
  | "zone2_eea_eur"
  | "zone3_non_eu_premium"
  | "zone4_emerging_tier1"
  | "zone5_mass_ppp";

export type BillingInterval = "month" | "year";

export interface AiQuotaPolicy {
  dailyQueries: number;
  allowDeepSeekPaidFallback: boolean;
  dailyPremiumSonnetGeminiCap: number;
  allowByokVault: boolean;
}

export interface TierDefinition {
  id: TierId;
  /** Legacy aliases still accepted gracefully in URL query or old DB rows */
  legacyAliases: readonly string[];
  name: string;
  tagline: string;
  badge?: string;
  highlight?: boolean;
  monthlyEur: number | null;
  annualEurPerYear: number | null;
  foundingMonthlyEur: number | null;
  seatsIncluded: number;
  allowPppDiscount: boolean;
  maxPppDiscountRatio: number;
  aiQuota: AiQuotaPolicy;
  unlockedPanels: "core" | "pro" | "all";
  features: readonly string[];
  color: string;
}

export const TIER_CATALOG: Record<TierId, TierDefinition> = {
  observer: {
    id: "observer",
    legacyAliases: ["free"],
    name: "Observer",
    tagline: "Free Lead Magnet & Exploration Terminal",
    monthlyEur: 0,
    annualEurPerYear: 0,
    foundingMonthlyEur: 0,
    seatsIncluded: 1,
    allowPppDiscount: false,
    maxPppDiscountRatio: 0,
    aiQuota: {
      dailyQueries: 5,
      allowDeepSeekPaidFallback: false,
      dailyPremiumSonnetGeminiCap: 0,
      allowByokVault: false,
    },
    unlockedPanels: "core",
    features: [
      "3D Geo-Financial Globe (/earth & terminal preview) + 6 Core Panels",
      "Keyless live crypto (Binance) & 15-min delayed equities/FX/macro (Yahoo/FRED/ECB)",
      "100% Free Tax Simulator & 1,000-path Retirement Planner (/tools — §2 StBerG)",
      "RetailShield Security Checkpoints (3 Phishing/Exchange audits per month)",
      "Daily PDF Research Digest + 5 Free-Tier AI Copilot Queries/day",
    ],
    color: "#6b7280",
  },
  pro: {
    id: "pro",
    legacyAliases: [],
    name: "Pro Charting",
    tagline: "TradingView & Koyfin Plus Replacement + 3D Macro Funnel Engine",
    badge: "Best Starter",
    monthlyEur: 49,
    annualEurPerYear: 468, // €39/mo effective
    foundingMonthlyEur: 39, // First 45d / Founding cohort lock
    seatsIncluded: 1,
    allowPppDiscount: true,
    maxPppDiscountRatio: 0.75, // Up to 75% localized PPP in non-EU Zone 5 (~€12) with local BIN lock
    aiQuota: {
      dailyQueries: 100,
      allowDeepSeekPaidFallback: true,
      dailyPremiumSonnetGeminiCap: 0,
      allowByokVault: true,
    },
    unlockedPanels: "pro",
    features: [
      "16+ Pro Panels: Multi-Chart Canvas2D + all 30 Quant/Indicator functions (Web Worker)",
      "41 Canonical Omni-Commands (241 aliases) + VIX Guard Always-Open Alerts",
      "Full Turkey Desk (TCMB EVDS / TEFAS / KAP) & Global Central Bank Desks",
      "Order Preparation System (OPS) & Paper Trading League Sandbox (Non-custodial)",
      "Unlimited RetailShield Phishing/Custody Audits + Full Tax Report CSV/PDF",
      "BYOK Market Connector (plug in your personal Finnhub/Polygon/Alpaca key) + 100 AI/day",
    ],
    color: "#00d4aa",
  },
  quant_pro: {
    id: "quant_pro",
    legacyAliases: ["professional"],
    name: "Quant & Macro Pro",
    tagline: "Decision Intelligence Hero Desk — Quantitative Regimes, SEC XBRL & 5 AI Brains",
    badge: "Most Popular · Hero",
    highlight: true,
    monthlyEur: 149,
    annualEurPerYear: 1188, // €99/mo effective — hits empirical demand peak + protects margin
    foundingMonthlyEur: 99, // First 45d Founding Cohort Lock
    seatsIncluded: 1,
    allowPppDiscount: true,
    maxPppDiscountRatio: 0.30, // Never discount Quant Pro >30% due to AI/quant marginal cost
    aiQuota: {
      dailyQueries: 500,
      allowDeepSeekPaidFallback: true,
      dailyPremiumSonnetGeminiCap: 30, // Hard downgrade to DeepSeek/:free after 30/day protects >78% GM
      allowByokVault: true,
    },
    unlockedPanels: "all",
    features: [
      "All 32 Terminal Panels including Morning Briefing TTS (13 langs / 26 voices)",
      "IASAM Bayesian 4-Regime Signals (Zero-Alpha-Leak) + 100K Sobol Monte Carlo & CVaR",
      "López de Prado HRP, Fractional Kelly, CPCV, Deflated Sharpe & BIST TMS-29 Inflation Alpha",
      "All 5 AI Brains (NUR-Flash, DeepReason, QuantCoder, MacroGeo, 4-Agent Council Debate)",
      "SEC EDGAR XBRL 13F/8-K Forensic Module + Subsurface Commodities Lite Layer",
      "500 AI Queries/day (30/day frontier reasoning cap + unlimited BYOK AES-256 Vault)",
    ],
    color: "#6366f1",
  },
  institutional: {
    id: "institutional",
    legacyAliases: [],
    name: "Institutional & RIA Desk",
    tagline: "Advisor Reporting, DORA/RegTech Radar, REST Signal API & 3 Seats",
    badge: "Fund / RIA",
    monthlyEur: 449,
    annualEurPerYear: 4290, // ~€358/mo
    foundingMonthlyEur: 399,
    seatsIncluded: 3,
    allowPppDiscount: false,
    maxPppDiscountRatio: 0,
    aiQuota: {
      dailyQueries: 2000,
      allowDeepSeekPaidFallback: true,
      dailyPremiumSonnetGeminiCap: 120,
      allowByokVault: true,
    },
    unlockedPanels: "all",
    features: [
      "3 Team Seats + Multi-Monitor Popout Sync (/terminal?popout=...)",
      "White-Label Client Portfolio Risk/HRP/TMS-29 PDF Reports",
      "RegTech Radar (BaFin/SEC/ESMA/CBRT) + DORA Incident Reporter + FIX 4.4 Payload Inspector",
      "REST / Webhook Signal & GeoFinancialSignal API + Custom Alerts",
      "BYOK Enterprise Broker & Feed Adapters (Databento / Polygon / IBKR keys client-supplied)",
    ],
    color: "#f59e0b",
  },
  enterprise_team: {
    id: "enterprise_team",
    legacyAliases: [],
    name: "Enterprise Team Desk",
    tagline: "5–10 Seats with 100% Upgrade Credit toward Sovereign OSINT or NUR-FCDS",
    badge: "5–10 Seats",
    monthlyEur: 999,
    annualEurPerYear: 9588, // €799/mo
    foundingMonthlyEur: 999,
    seatsIncluded: 10,
    allowPppDiscount: false,
    maxPppDiscountRatio: 0,
    aiQuota: {
      dailyQueries: 10000,
      allowDeepSeekPaidFallback: true,
      dailyPremiumSonnetGeminiCap: 400,
      allowByokVault: true,
    },
    unlockedPanels: "all",
    features: [
      "5–10 Enterprise Seats + Shared Workspace Presets & Audit Logs",
      "Full 60s/180s Globe-Newsroom Archive + Sovereign OSINT Preview (6 Straits / ADS-B)",
      "Dedicated Onboarding + Priority SLA + Slack/Webhook Signal Routing",
      "100% Year-1 Fee Credit toward Sovereign OSINT Tier I ($25K/yr) or NUR-FCDS Sentinel",
    ],
    color: "#ec4899",
  },
  sovereign: {
    id: "sovereign",
    legacyAliases: [],
    name: "Sovereign & FCDS B2B",
    tagline: "Air-Gapped Sovereign OSINT (Tier I–III) & NUR-FCDS Cyber Defense Retainers",
    badge: "Contracted B2B",
    monthlyEur: null,
    annualEurPerYear: 25000, // USD Tier I anchor; Tier III EUR 100K/yr air-gapped
    foundingMonthlyEur: null,
    seatsIncluded: 25,
    allowPppDiscount: false,
    maxPppDiscountRatio: 0,
    aiQuota: {
      dailyQueries: 100000,
      allowDeepSeekPaidFallback: true,
      dailyPremiumSonnetGeminiCap: 5000,
      allowByokVault: true,
    },
    unlockedPanels: "all",
    features: [
      "Sovereign OSINT: Tier I ($25K/yr Cloud), Tier II ($50K/yr Deep Feeds), Tier III (€100K/yr Air-Gapped)",
      "NUR-FCDS Retainers: Sentinel Desk ($3.5K/mo), Vanguard ($9.5K/mo), Fortress ($25K/mo)",
      "7-Pillar Sovereign Risk Engine, SovereignAirTrack, 5 Enterprise Cyber Modules (DORA/SWIFT/RPKI)",
      "On-Premise Docker / Local Ollama Cluster + Client-Contracted Commercial Feeds",
    ],
    color: "#a78bfa",
  },
};

export interface PricingZoneSpec {
  zone: PricingZoneId;
  currency: "EUR" | "USD" | "TRY" | "INR" | "CHF" | "JPY";
  euGeoBlockingUniformEur: boolean;
  requiresLocalCardBin: boolean;
  proMonthlyDisplay: string;
  proMonthlyStripeCents: number;
  proAnnualDisplay: string;
  proAnnualStripeCents: number;
  quantMonthlyDisplay: string;
  quantMonthlyStripeCents: number;
  quantAnnualDisplay: string;
  quantAnnualStripeCents: number;
}

/**
 * EU Geo-Blocking Regulation (EU) 2018/302 Dual-Ring Zone Schedule:
 * - Zone 2 (EU-27 + EEA) is strictly unified to a single EUR price across all member states.
 * - Non-EU zones (Zones 1, 3, 4, 5) allow localized currency/PPP enforced via card-BIN parity.
 */
export const PRICING_ZONES: Record<PricingZoneId, PricingZoneSpec> = {
  zone2_eea_eur: {
    zone: "zone2_eea_eur",
    currency: "EUR",
    euGeoBlockingUniformEur: true,
    requiresLocalCardBin: false,
    proMonthlyDisplay: "€49",
    proMonthlyStripeCents: 4900,
    proAnnualDisplay: "€468/yr (€39/mo)",
    proAnnualStripeCents: 46800,
    quantMonthlyDisplay: "€149",
    quantMonthlyStripeCents: 14900,
    quantAnnualDisplay: "€1,188/yr (€99/mo)",
    quantAnnualStripeCents: 118800,
  },
  zone1_sovereign_usd: {
    zone: "zone1_sovereign_usd",
    currency: "USD",
    euGeoBlockingUniformEur: false,
    requiresLocalCardBin: false,
    proMonthlyDisplay: "$55",
    proMonthlyStripeCents: 5500,
    proAnnualDisplay: "$528/yr ($44/mo)",
    proAnnualStripeCents: 52800,
    quantMonthlyDisplay: "$159",
    quantMonthlyStripeCents: 15900,
    quantAnnualDisplay: "$1,296/yr ($108/mo)",
    quantAnnualStripeCents: 129600,
  },
  zone3_non_eu_premium: {
    zone: "zone3_non_eu_premium",
    currency: "CHF",
    euGeoBlockingUniformEur: false,
    requiresLocalCardBin: false,
    proMonthlyDisplay: "CHF 59",
    proMonthlyStripeCents: 5900,
    proAnnualDisplay: "CHF 564/yr",
    proAnnualStripeCents: 56400,
    quantMonthlyDisplay: "CHF 165",
    quantMonthlyStripeCents: 16500,
    quantAnnualDisplay: "CHF 1,380/yr",
    quantAnnualStripeCents: 138000,
  },
  zone4_emerging_tier1: {
    zone: "zone4_emerging_tier1",
    currency: "USD",
    euGeoBlockingUniformEur: false,
    requiresLocalCardBin: true,
    proMonthlyDisplay: "$19",
    proMonthlyStripeCents: 1900,
    proAnnualDisplay: "$180/yr ($15/mo)",
    proAnnualStripeCents: 18000,
    quantMonthlyDisplay: "$105",
    quantMonthlyStripeCents: 10500,
    quantAnnualDisplay: "$948/yr ($79/mo)",
    quantAnnualStripeCents: 94800,
  },
  zone5_mass_ppp: {
    zone: "zone5_mass_ppp",
    currency: "USD",
    euGeoBlockingUniformEur: false,
    requiresLocalCardBin: true,
    proMonthlyDisplay: "$12",
    proMonthlyStripeCents: 1200,
    proAnnualDisplay: "$119/yr ($9.92/mo)",
    proAnnualStripeCents: 11900,
    quantMonthlyDisplay: "$99",
    quantMonthlyStripeCents: 9900,
    quantAnnualDisplay: "$888/yr ($74/mo)",
    quantAnnualStripeCents: 88800,
  },
};

/** Resolve canonical TierId from new or legacy IDs ("free" -> "observer", "professional" -> "quant_pro") */
export function resolveTierId(raw: string | undefined | null): TierId | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();

  // Direct shortcuts for NUR Finance B (Bloomberg tier - Sovereign) and R (Reuters tier - Institutional)
  if (normalized === "b" || normalized === "bloomberg" || normalized === "nur-b" || normalized === "nur_b") {
    return "sovereign";
  }
  if (normalized === "r" || normalized === "reuters" || normalized === "nur-r" || normalized === "nur_r") {
    return "institutional";
  }

  if (normalized in TIER_CATALOG) {
    return normalized as TierId;
  }
  for (const tier of Object.values(TIER_CATALOG)) {
    if (tier.legacyAliases.includes(normalized)) {
      return tier.id;
    }
  }
  return null;
}

/** First 60-day launch A/B flags for Sprint 1 empirical pricing verification */
export const PRICING_EXPERIMENT_FLAGS = {
  foundingCohortActive: true,
  foundingWindowDays: 45,
  defaultInterval: "year" as BillingInterval,
  abVariants: {
    proEeaMonthly: [39, 49] as const,
    quantEeaMonthly: [119, 149] as const,
  },
} as const;

export function getSelfServeCheckoutAmount(
  tierId: TierId,
  interval: BillingInterval,
  zoneId: PricingZoneId = "zone2_eea_eur",
  isFounding: boolean = PRICING_EXPERIMENT_FLAGS.foundingCohortActive
): { currency: string; unitAmountCents: number; mode: "subscription" } | null {
  const tier = TIER_CATALOG[tierId];
  if (!tier || tier.monthlyEur === null || tierId === "observer" || tierId === "sovereign") {
    return null;
  }

  const zone = PRICING_ZONES[zoneId] || PRICING_ZONES.zone2_eea_eur;

  if (tierId === "pro") {
    if (interval === "year") {
      return { currency: zone.currency.toLowerCase(), unitAmountCents: zone.proAnnualStripeCents, mode: "subscription" };
    }
    const baseCents = zone.proMonthlyStripeCents;
    const cents = isFounding && zoneId === "zone2_eea_eur" ? 3900 : baseCents;
    return { currency: zone.currency.toLowerCase(), unitAmountCents: cents, mode: "subscription" };
  }

  if (tierId === "quant_pro") {
    if (interval === "year") {
      return { currency: zone.currency.toLowerCase(), unitAmountCents: zone.quantAnnualStripeCents, mode: "subscription" };
    }
    const cents = isFounding && zoneId === "zone2_eea_eur" ? 9900 : zone.quantMonthlyStripeCents;
    return { currency: zone.currency.toLowerCase(), unitAmountCents: cents, mode: "subscription" };
  }

  // Institutional (€449/mo | €4,290/yr) & Enterprise Team (€999/mo | €9,588/yr) — Zero PPP arbitrage
  const amountEur =
    interval === "year"
      ? tier.annualEurPerYear ?? tier.monthlyEur * 10
      : isFounding && tier.foundingMonthlyEur
        ? tier.foundingMonthlyEur
        : tier.monthlyEur;

  return {
    currency: "eur",
    unitAmountCents: Math.round(amountEur * 100),
    mode: "subscription",
  };
}

export const TIER_RANK: Record<TierId, number> = {
  observer: 0,
  pro: 1,
  quant_pro: 2,
  institutional: 3,
  enterprise_team: 4,
  sovereign: 5,
};

/**
 * §4.1 Panel Entitlement Gate SSOT — maps each workspace PanelView to its minimum TierId.
 */
export const PANEL_ENTITLEMENT_MAP: Record<string, TierId> = {
  dashboard: "observer",
  "alpha-pulse": "observer",
  "dd-dossier": "observer",
  "research-matrix": "observer",
  charts: "observer",
  news: "observer",
  "news-feed": "observer",
  "global-markets": "observer",
  "economic-data": "observer",
  geopolitics: "observer",
  pricing: "observer",
  "media-library": "observer",
  editor: "pro",
  terminal: "pro",
  briefing: "pro",
  "gen-ui": "pro",
  research: "pro",
  "nuclear-radar": "quant_pro",
  portfolio: "pro",
  backtest: "pro",
  alerts: "pro",
  fundamentals: "pro",
  screener: "pro",
  options: "pro",
  "ai-tools": "pro",
  "macro-risk": "pro",
  "data-ingest": "pro",
  "quant-copilot": "pro",
  "ai-debate": "pro",
  "oms-ems": "quant_pro",
  "forensic-quant": "quant_pro",
  "sovereign-v6": "quant_pro",
  swarm: "quant_pro",
  "cyber-radar": "quant_pro",
  "sovereign-desk": "quant_pro",
  "sovereign-verticals": "quant_pro",
  "fcds-command": "institutional",
  graphify: "quant_pro",
  "social-distribution": "pro",
};

export function getRequiredTierForPanel(panel: string): TierId {
  return PANEL_ENTITLEMENT_MAP[panel] ?? "pro";
}

export function isPanelUnlockedForTier(panel: string, userTier: TierId | string | undefined | null): boolean {
  const resolved = resolveTierId(userTier ?? "observer") ?? "observer";
  const required = getRequiredTierForPanel(panel);
  return TIER_RANK[resolved] >= TIER_RANK[required];
}

