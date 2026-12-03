"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import EagleCrest from "@/components/ui/EagleCrest";
import { useIDEStore } from "@/stores/useIDEStore";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import {
  TIER_CATALOG,
  PRICING_ZONES,
  PRICING_EXPERIMENT_FLAGS,
  getSelfServeCheckoutAmount,
  type TierId,
  type PricingZoneId,
  type BillingInterval,
  type TierDefinition,
} from "@/lib/config/tierCatalog";

interface PricingPanelProps {
  standalone?: boolean;
}

const ZONE_META: Record<
  PricingZoneId,
  { label: string; shortLabel: string; ruleNote: string }
> = {
  zone2_eea_eur: {
    label: "Zone 2 — EEA Uniform EUR (EU-27 + NO/IS/LI)",
    shortLabel: "EEA Uniform EUR",
    ruleNote: "Reg. (EU) 2018/302 compliant single EUR schedule across all EU/EEA member states.",
  },
  zone1_sovereign_usd: {
    label: "Zone 1 — US / UK / GCC (USD)",
    shortLabel: "US / UK / GCC USD",
    ruleNote: "Standard USD schedule for US, UK, UAE, Saudi Arabia, and global sovereign desks.",
  },
  zone3_non_eu_premium: {
    label: "Zone 3 — Non-EU Premium (CH)",
    shortLabel: "Switzerland CHF",
    ruleNote: "Standard CHF schedule for Switzerland and non-EEA European jurisdictions.",
  },
  zone4_emerging_tier1: {
    label: "Zone 4 — Emerging PPP (TR / LATAM)",
    shortLabel: "Emerging PPP (TR/LATAM)",
    ruleNote: "Localized non-EU PPP pricing enforced via local issuing card-BIN parity.",
  },
  zone5_mass_ppp: {
    label: "Zone 5 — Mass PPP (IN / non-GCC MENA)",
    shortLabel: "Mass PPP (IN/MENA)",
    ruleNote: "Accessible non-EU PPP pricing enforced via local issuing card-BIN parity.",
  },
};

const DISPLAY_TIER_ORDER: readonly TierId[] = [
  "observer",
  "pro",
  "quant_pro",
  "institutional",
  "enterprise_team",
  "sovereign",
];

function formatCents(cents: number, currency: string): string {
  const value = cents / 100;
  const upper = currency.toUpperCase();
  if (upper === "EUR") return `€${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (upper === "USD") return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  return `${upper} ${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

interface TierPriceView {
  headline: string;
  struckRegularPrice?: string;
  subline: string;
  listComparison?: string;
  foundingNote?: string;
}

const PRICING_FAQ_ITEMS = [
  {
    q: "How does the 45-Day Founding Lock (€39 Pro / €99 Quant Pro) work?",
    a: "EEA subscribers joining during the Founding Cohort lock in €39/mo on Pro (regular €49/mo) or €99/mo on Quant Pro (regular €149/mo) cleanly at checkout — the card price matches the Stripe quote cent-for-cent.",
  },
  {
    q: "Does NUR Finance provide live broker routing (§32 KWG) or tax advice (§2 StBerG)?",
    a: "No. NUR Finance is an Order Preparation System (OPS) & Paper Sandbox with client-side FIX 4.4 export and purely mathematical FIFO/LIFO calculators. No live order execution or regulated tax advice is offered.",
  },
  {
    q: "How does the AES-256 BYOK Vault protect my API keys?",
    a: "OpenRouter, Finnhub, AlphaVantage, and FRED keys are encrypted client/server-side inside your personal vault and never shared across seats. Observer works immediately without keys using delayed feeds.",
  },
  {
    q: "How do I cancel under German §312k BGB?",
    a: "You can cancel with two clicks at any time via the dedicated statutory cancellation flow (/cancel-subscription) without dark patterns or lock-ins.",
  },
  {
    q: "How do B2B teams or Sovereign OSINT buyers activate their seats?",
    a: "Institutional and Enterprise teams can check out via EUR invoice/Stripe or contact compliance@nurfinance.com; Sovereign B2B buyers can redeem their signed HMAC invite token directly on this page.",
  },
];

function getTierPriceView(
  tier: TierDefinition,
  interval: BillingInterval,
  zoneId: PricingZoneId,
  foundingActive: typeof PRICING_EXPERIMENT_FLAGS.foundingCohortActive
): TierPriceView {
  const zone = PRICING_ZONES[zoneId];

  if (tier.id === "observer") {
    return {
      headline: "€0",
      subline: "Free forever · No credit card required",
    };
  }

  if (tier.id === "sovereign") {
    return {
      headline: "$25K – €100K",
      subline: "per year · Contracted B2B / Air-Gapped SLA",
      foundingNote: "Includes Tier I–III Sovereign OSINT & NUR-FCDS Cyber Defense",
    };
  }

  if (tier.id === "pro") {
    if (interval === "year") {
      const effectiveMonthlyCents = Math.round(zone.proAnnualStripeCents / 12);
      return {
        headline: formatCents(effectiveMonthlyCents, zone.currency),
        subline: `/mo · billed ${zone.proAnnualDisplay.split(" ")[0]} annually`,
        listComparison: `Monthly list: ${zone.proMonthlyDisplay}/mo`,
        foundingNote: foundingActive ? "Save ~20% on annual plan" : undefined,
      };
    }
    const checkout = getSelfServeCheckoutAmount("pro", "month", zoneId, foundingActive);
    const activePrice = checkout ? formatCents(checkout.unitAmountCents, checkout.currency) : zone.proMonthlyDisplay;
    const showProFounding = foundingActive && zoneId === "zone2_eea_eur";
    return {
      headline: activePrice,
      struckRegularPrice: showProFounding ? zone.proMonthlyDisplay : undefined,
      subline: "/month · billed monthly",
      listComparison: showProFounding ? `Standard list: ${zone.proMonthlyDisplay}/mo` : undefined,
      foundingNote: showProFounding
        ? `${PRICING_EXPERIMENT_FLAGS.foundingWindowDays}-Day Founding Lock (€39/mo)`
        : undefined,
    };
  }

  if (tier.id === "quant_pro") {
    if (interval === "year") {
      const effectiveMonthlyCents = Math.round(zone.quantAnnualStripeCents / 12);
      return {
        headline: formatCents(effectiveMonthlyCents, zone.currency),
        struckRegularPrice: zone.quantMonthlyDisplay,
        subline: `/mo · billed ${formatCents(zone.quantAnnualStripeCents, zone.currency)}/yr`,
        listComparison: `vs ${zone.quantMonthlyDisplay}/mo monthly`,
        foundingNote: foundingActive
          ? `Save up to 33% · ${PRICING_EXPERIMENT_FLAGS.foundingWindowDays}-Day Founding Lock`
          : "Save up to 33% billed annually",
      };
    }
    const checkout = getSelfServeCheckoutAmount("quant_pro", "month", zoneId, foundingActive);
    const activePrice = checkout ? formatCents(checkout.unitAmountCents, checkout.currency) : zone.quantMonthlyDisplay;
    const showQuantFounding = foundingActive && zoneId === "zone2_eea_eur";
    return {
      headline: activePrice,
      struckRegularPrice: showQuantFounding ? zone.quantMonthlyDisplay : undefined,
      subline: "/month · billed monthly",
      listComparison: showQuantFounding
        ? `Regular list: ${zone.quantMonthlyDisplay}/mo · Annual: €1,188/yr`
        : zoneId === "zone2_eea_eur"
        ? "Annual effective: €99/mo (€1,188/yr)"
        : undefined,
      foundingNote: showQuantFounding
        ? `${PRICING_EXPERIMENT_FLAGS.foundingWindowDays}-Day Founding Lock (€99/mo)`
        : undefined,
    };
  }

  // Institutional & Enterprise Team — Zero PPP arbitrage (uniform EUR)
  if (interval === "year" && tier.annualEurPerYear !== null) {
    const monthlyEff = Math.round(tier.annualEurPerYear / 12);
    return {
      headline: `€${monthlyEff.toLocaleString("en-US")}`,
      struckRegularPrice: tier.monthlyEur ? `€${tier.monthlyEur.toLocaleString("en-US")}` : undefined,
      subline: `/mo · billed €${tier.annualEurPerYear.toLocaleString("en-US")}/yr`,
      listComparison: tier.monthlyEur ? `vs €${tier.monthlyEur.toLocaleString("en-US")}/mo monthly` : undefined,
      foundingNote: "Zero PPP arbitrage · Multi-seat EUR invoice",
    };
  }

  const activeEur =
    foundingActive && tier.foundingMonthlyEur ? tier.foundingMonthlyEur : tier.monthlyEur ?? 0;
  const hasFoundingDiscount =
    foundingActive && tier.foundingMonthlyEur && tier.monthlyEur && tier.foundingMonthlyEur < tier.monthlyEur;

  return {
    headline: `€${activeEur.toLocaleString("en-US")}`,
    struckRegularPrice: hasFoundingDiscount ? `€${tier.monthlyEur!.toLocaleString("en-US")}` : undefined,
    subline: `/month · ${tier.seatsIncluded} seats included`,
    listComparison: hasFoundingDiscount ? `Standard list: €${tier.monthlyEur}/mo` : undefined,
    foundingNote: hasFoundingDiscount
      ? `${PRICING_EXPERIMENT_FLAGS.foundingWindowDays}-Day Founding Lock`
      : undefined,
  };
}

export default function PricingPanel({ standalone = false }: PricingPanelProps) {
  const router = useRouter();
  const { setActiveView } = useIDEStore();

  const [interval, setInterval] = useState<BillingInterval>(
    PRICING_EXPERIMENT_FLAGS.defaultInterval
  );
  const [zoneId, setZoneId] = useState<PricingZoneId>("zone2_eea_eur");
  const [checkoutTier, setCheckoutTier] = useState<TierDefinition | null>(null);
  const [customerEmail, setCustomerEmail] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<{
    success: boolean;
    message: string;
    checkoutUrl?: string;
    redirectUrl?: string;
    referenceCode?: string;
    wireDetails?: {
      beneficiary: string;
      bankName: string;
      iban: string;
      swiftBic: string;
      taxOffice: string;
      taxId: string;
    };
  } | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [sovereignModalOpen, setSovereignModalOpen] = useState(false);
  const [sovereignToken, setSovereignToken] = useState("");
  const [sovereignEmail, setSovereignEmail] = useState("");
  const [isRedeemingSovereign, setIsRedeemingSovereign] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<
    "paddle" | "lemonsqueezy" | "iyzico" | "stripe" | "paypal" | "komoju" | "bank_wire"
  >("bank_wire");
  const [copiedWireField, setCopiedWireField] = useState<string | null>(null);
  const [sovereignResult, setSovereignResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const PAYMENT_RAILS = [
    { id: "bank_wire" as const, label: "🏦 Havale / Wise / SWIFT", sub: "LIVE NOW · İş Bankası + Multi-FX" },
    { id: "paddle" as const, label: "🌍 Paddle", sub: "Global Card · Apple/Google Pay · PayPal · VAT" },
    { id: "lemonsqueezy" as const, label: "🍋 Lemon Squeezy", sub: "Global SaaS · Apple/Google Pay · PayPal" },
    { id: "paypal" as const, label: "🅿️ PayPal", sub: "DE / JP / US / EU Digital Wallet & Cards" },
    { id: "iyzico" as const, label: "🇹🇷 iyzico", sub: "Türkiye TRY / Taksit · Troy · 3D Secure" },
    { id: "komoju" as const, label: "🇯🇵 KOMOJU (JP)", sub: "Japan PayPay · Konbini · LINE Pay · JCB" },
    { id: "stripe" as const, label: "💳 Stripe", sub: "EU/US Card · SEPA · B2B Invoice" },
  ];
  const activeRail = PAYMENT_RAILS.find((r) => r.id === selectedProvider) || PAYMENT_RAILS[0];

  const copyWireText = (key: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopiedWireField(key);
      setTimeout(() => setCopiedWireField(null), 1800);
    }
  };

  const foundingActive = PRICING_EXPERIMENT_FLAGS.foundingCohortActive;
  const activeZone = PRICING_ZONES[zoneId];
  const activeZoneMeta = ZONE_META[zoneId];

  const handleLaunchFree = () => {
    if (standalone) {
      router.push("/terminal");
    } else {
      setActiveView("dashboard");
    }
  };

  const handleOpenCheckout = (tier: TierDefinition) => {
    if (tier.id === "observer") {
      handleLaunchFree();
      return;
    }
    setCheckoutTier(tier);
    setCheckoutResult(null);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTier) return;

    setIsCheckingOut(true);
    setCheckoutResult(null);

    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tierId: checkoutTier.id,
          interval,
          zoneId,
          provider: selectedProvider,
          customerEmail: customerEmail.trim() || undefined,
        }),
      });
      const data = await res.json();
      setCheckoutResult(data);

      const rawTargetUrl: string | undefined = data.checkoutUrl || data.redirectUrl;
      const targetUrl = rawTargetUrl?.replace(/^\/terminal\/pro(?=$|\?)/, "/terminal");
      if (data.success && targetUrl) {
        if (targetUrl.startsWith("http")) {
          window.location.href = targetUrl;
        } else if (standalone) {
          setTimeout(() => router.push(targetUrl), 900);
        } else {
          setTimeout(() => {
            setActiveView("dashboard");
            setCheckoutTier(null);
          }, 900);
        }
      }
    } catch (err) {
      setCheckoutResult({
        success: false,
        message: (err as Error).message || "Unable to initialize Stripe checkout.",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleSovereignRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sovereignToken.trim()) return;
    setIsRedeemingSovereign(true);
    setSovereignResult(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tierId: "sovereign",
          inviteToken: sovereignToken.trim(),
          provider: "stripe",
          customerEmail: sovereignEmail.trim() || undefined,
        }),
      });
      const data = await res.json();
      setSovereignResult({
        success: Boolean(data.success),
        message: data.message || (data.success ? "Sovereign B2B workspace activated." : "Invalid Sovereign invite token."),
      });
      if (data.success) {
        const rawTarget: string = data.redirectUrl || "/terminal?tier=sovereign";
        const normalizedTarget = rawTarget.replace(/^\/terminal\/pro(?=$|\?)/, "/terminal");
        if (standalone) {
          setTimeout(() => router.push(normalizedTarget), 900);
        } else {
          setTimeout(() => {
            setActiveView("dashboard");
            setSovereignModalOpen(false);
          }, 900);
        }
      }
    } catch (err) {
      setSovereignResult({
        success: false,
        message: (err as Error).message || "Unable to verify Sovereign invite token.",
      });
    } finally {
      setIsRedeemingSovereign(false);
    }
  };

  const modalQuote =
    checkoutTier && checkoutTier.id !== "observer" && checkoutTier.id !== "sovereign"
      ? getSelfServeCheckoutAmount(checkoutTier.id, interval, zoneId, foundingActive)
      : null;

  return (
    <div
      className={standalone ? "w-full" : "h-full overflow-y-auto"}
      style={{ background: "var(--ag-bg)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              Sovereign Hybrid v8.1 · Stripe EUR/USD SaaS · {PRICING_EXPERIMENT_FLAGS.foundingWindowDays}-Day Founding Lock Active
            </span>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <EagleCrest size={30} />
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight" style={{ color: "var(--ag-text)" }}>
              NUR Finance Plans &amp; Decision Intelligence
            </h1>
          </div>

          <p className="text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed" style={{ color: "var(--ag-muted)" }}>
            Institutional-grade 3D Geo-Financial Terminal, Bayesian IASAM regimes, 100K Sobol CVaR, SEC XBRL forensics, and 5 AI Brains.{" "}
            <strong className="text-slate-200">Non-custodial analytics software</strong> settled cleanly via Stripe EUR/USD subscriptions.
          </p>
        </div>

        {/* Controls: Annual/Monthly Toggle + Reg. (EU) 2018/302 Zone Selector */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-[#090d16]">
          {/* Billing Interval Toggle */}
          <div className="flex items-center gap-3">
            <div className="inline-flex p-1 rounded-xl bg-[#050811] border border-slate-800">
              <button
                type="button"
                onClick={() => setInterval("year")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                  interval === "year"
                    ? "bg-emerald-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>Annual Billing</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    interval === "year"
                      ? "bg-slate-950/20 text-slate-950"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  Save up to 33%
                </span>
              </button>
              <button
                type="button"
                onClick={() => setInterval("month")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  interval === "month"
                    ? "bg-indigo-500 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Region / Zone Selector */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full lg:w-auto">
            <label
              htmlFor="pricing-zone-select"
              className="text-[11px] font-mono uppercase tracking-wider text-slate-400 shrink-0"
            >
              Billing Region:
            </label>
            <select
              id="pricing-zone-select"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value as PricingZoneId)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl bg-[#050811] border border-slate-700 text-xs text-slate-100 font-medium focus:outline-none focus:border-emerald-400"
            >
              <option value="zone2_eea_eur">Zone 2: EEA Uniform EUR (EU-27 / EEA)</option>
              <option value="zone1_sovereign_usd">Zone 1: US / UK / GCC (USD)</option>
              <option value="zone3_non_eu_premium">Zone 3: Non-EU Premium (Switzerland CHF)</option>
              <option value="zone4_emerging_tier1">Zone 4: Emerging PPP (TR / LATAM USD)</option>
              <option value="zone5_mass_ppp">Zone 5: Mass PPP (IN / MENA USD)</option>
            </select>
          </div>
        </div>

        {/* Active Zone Compliance Note */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-slate-800/80 bg-[#070b14] text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono text-[10px] font-bold">
              {activeZone.euGeoBlockingUniformEur ? "Reg. (EU) 2018/302" : activeZone.requiresLocalCardBin ? "Card-BIN PPP" : "Global USD/CHF"}
            </span>
            <span>
              <strong>{activeZoneMeta.shortLabel}:</strong> {activeZoneMeta.ruleNote}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 shrink-0">
            Currency: {activeZone.currency} · Stripe Checkout
          </span>
        </div>

        {/* 6-Tier Sovereign Hybrid Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DISPLAY_TIER_ORDER.map((tierId) => {
            const tier = TIER_CATALOG[tierId];
            const priceView = getTierPriceView(tier, interval, zoneId, foundingActive);
            const isHero = tier.id === "quant_pro";

            return (
              <div
                key={tier.id}
                className={`relative flex flex-col rounded-2xl border p-6 transition-all ${
                  isHero
                    ? "border-indigo-400 bg-[#0d1224] shadow-[0_0_32px_rgba(99,102,241,0.18)]"
                    : "border-slate-800 bg-[#090d16] hover:border-slate-700"
                }`}
              >
                {/* Top Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 min-h-[24px]">
                  {tier.badge ? (
                    <span
                      className="text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider"
                      style={{ background: tier.color, color: "#030712" }}
                    >
                      {tier.badge}
                    </span>
                  ) : (
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono bg-slate-800 text-slate-300">
                      Free Entry
                    </span>
                  )}

                  {foundingActive && (tier.id === "pro" || tier.id === "quant_pro" || tier.id === "institutional") && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      45-Day Founding Lock
                    </span>
                  )}
                </div>

                {/* Title & Tagline */}
                <div className="mb-4">
                  <h2 className="text-lg font-bold" style={{ color: tier.color }}>
                    {tier.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{tier.tagline}</p>
                </div>

                {/* Price Block */}
                <div className="mb-4 pb-4 border-b border-slate-800/80">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-3xl font-extrabold text-white tracking-tight">
                      {priceView.headline}
                    </span>
                    {priceView.struckRegularPrice && (
                      <span className="text-base font-bold text-slate-500 line-through">
                        {priceView.struckRegularPrice}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{priceView.subline}</span>
                  </div>
                  {priceView.listComparison && (
                    <div className="text-[11px] text-slate-400 mt-1">{priceView.listComparison}</div>
                  )}
                  {priceView.foundingNote && (
                    <div className="text-[11px] font-semibold text-emerald-400 mt-1">
                      {priceView.foundingNote}
                    </div>
                  )}
                </div>

                {/* AI Quota & Seat Strip */}
                <div className="grid grid-cols-2 gap-2 mb-4 p-2.5 rounded-xl bg-[#050811] border border-slate-800/80 text-[10px] font-mono">
                  <div>
                    <span className="text-slate-500 block">AI QUOTA</span>
                    <span className="text-slate-200 font-bold">
                      {tier.aiQuota.dailyQueries.toLocaleString("en-US")}/day
                      {tier.aiQuota.dailyPremiumSonnetGeminiCap > 0
                        ? ` (${tier.aiQuota.dailyPremiumSonnetGeminiCap} frontier)`
                        : " (:free/DeepSeek)"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">MARKET BYOK</span>
                    <span className={tier.aiQuota.allowByokVault ? "text-emerald-400 font-bold" : "text-slate-400"}>
                      {tier.aiQuota.allowByokVault ? "AES-256 Vault Ready" : "Keyless Delayed"}
                    </span>
                  </div>
                </div>

                {/* Feature List */}
                <ul className="flex-1 space-y-2 mb-6">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                      <svg className="shrink-0 mt-1" width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d="M13.5 4.5l-7 7L3 8"
                          fill="none"
                          stroke={tier.color}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                {tier.id === "sovereign" ? (
                  <div className="flex flex-col gap-2">
                    <a
                      href={`mailto:${LEGAL_ENTITY.complianceEmail}?subject=NUR%20Finance%20Sovereign%20OSINT%20%2F%20FCDS%20B2B%20Inquiry`}
                      className="w-full py-2.5 rounded-xl text-xs font-bold text-center border transition-all hover:opacity-90"
                      style={{ borderColor: tier.color, color: tier.color }}
                    >
                      Contact B2B Desk ({LEGAL_ENTITY.complianceEmail})
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSovereignResult(null);
                        setSovereignModalOpen(true);
                      }}
                      className="w-full py-2 rounded-xl text-[11px] font-mono font-bold text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 transition-colors cursor-pointer"
                    >
                      Redeem Sovereign Invite Token →
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(tier)}
                    className="w-full py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90 cursor-pointer"
                    style={{
                      background: isHero ? tier.color : "transparent",
                      color: isHero ? "#ffffff" : tier.color,
                      border: isHero ? "none" : `1px solid ${tier.color}`,
                    }}
                  >
                    {tier.id === "observer"
                      ? "Launch Free Terminal (€0)"
                      : `Subscribe via Stripe (${priceView.headline}${interval === "year" ? "/mo billed yr" : "/mo"})`}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* BYOK Market Data & Stripe SaaS Clarity Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl border border-emerald-500/25 bg-[#08101a] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <span>🔑 BYOK Market Data Architecture</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Bring your own Finnhub / Polygon / Alpaca key.</strong> NUR Finance sells{" "}
              <em>Decision Intelligence</em> (3D Geo-Financial Globe, IASAM Regimes, Sobol CVaR, HRP, SEC XBRL, and 5 AI Brains) — never inflated exchange data markups. Keyless crypto (Binance) and 15-min delayed equities/FX/macro (Yahoo, ECB, FRED) work out of the box.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-[#090d16] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
              <span>💳 Stripe EUR/USD SaaS &amp; Phase-1 Regulatory Scope</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {LEGAL_ENTITY.billingModelStatement}
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              <strong>Phase-2 Quarantine Notice:</strong> Simulated Prop Evaluation challenges and Non-Custodial Strategy Mirroring are quarantined for Phase 2 under a separate international entity and are not sold inside the Phase-1 EU SaaS checkout portal.
            </p>
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="rounded-2xl border border-slate-800 bg-[#0b101b] p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-white">Frequently Asked Questions &amp; Compliance</h2>
            <span className="text-[10px] font-mono text-emerald-400">BaFin §32 KWG · §2 StBerG · §312k BGB</span>
          </div>
          <div className="divide-y divide-slate-800/80">
            {PRICING_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="py-2.5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="text-emerald-400 font-mono text-sm shrink-0">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-slate-400 leading-relaxed pr-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Statutory Footer Links (§5 DDG / §312k BGB / §2 StBerG / §32 KWG) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80 text-[11px] text-slate-400">
          <p className="max-w-2xl">
            {LEGAL_ENTITY.tradingSandboxNotice} {LEGAL_ENTITY.taxToolBoundaryNotice}
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
              Impressum (§5 DDG)
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">
              AGB / Terms
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy (GDPR)
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.disclaimer} className="hover:text-white underline">
              Disclaimer
            </Link>
            <Link
              href={LEGAL_ENTITY.legalRoutes.cancel}
              className="text-amber-300 hover:text-amber-200 underline font-bold"
            >
              Verträge hier kündigen (§312k BGB)
            </Link>
          </div>
        </div>
      </div>

      {/* Stripe Checkout Modal */}
      {checkoutTier && modalQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCheckout}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: checkoutTier.color }} />
                <h3 className="text-base font-bold text-slate-100">{checkoutTier.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutTier(null)}
                className="text-slate-400 hover:text-white text-sm font-mono px-2 py-0.5 rounded"
                aria-label="Close checkout dialog"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#060a14] border border-slate-800 space-y-1">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-white">
                  {formatCents(modalQuote.unitAmountCents, modalQuote.currency)}
                </span>
                <span className="text-xs font-mono text-emerald-400 uppercase">
                  {interval === "year" ? "Annual Subscription" : "Monthly Subscription"}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Region: {activeZoneMeta.shortLabel} · Payment Rail: {activeRail.label}
              </div>
              {activeZone.requiresLocalCardBin && (
                <div className="text-[10px] text-amber-300 font-mono">
                  Local issuing card-BIN parity required for {activeZoneMeta.shortLabel}.
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-300">
                Select Payment Method (7 Global, Digital Wallet &amp; Local Rails)
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5">
                {PAYMENT_RAILS.map((rail) => {
                  const active = selectedProvider === rail.id;
                  return (
                    <button
                      key={rail.id}
                      type="button"
                      onClick={() => {
                        setSelectedProvider(rail.id);
                        setCheckoutResult(null);
                      }}
                      className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? "border-emerald-400 bg-emerald-950/35 text-white"
                          : "border-slate-800 bg-[#050811] text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div className="text-xs font-bold">{rail.label}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{rail.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                Billing Email (for receipt &amp; instant SaaS access)
              </label>
              <input
                id="checkout-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="analyst@firm.com"
                required
                className="w-full px-3 py-2 rounded-xl bg-[#050811] border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 text-xs text-slate-300 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300">{activeRail.label} Checkout</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  PCI-DSS Level 1
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Recurring {modalQuote.currency.toUpperCase()} subscription. Cancel anytime with 1 click under §312k BGB.
              </p>
            </div>

            {checkoutResult && (
              <div
                className={`p-3 rounded-xl text-xs space-y-2 ${
                  checkoutResult.success
                    ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-300"
                    : "bg-red-950/40 border border-red-500/30 text-red-300"
                }`}
              >
                <div>{checkoutResult.message}</div>
                {checkoutResult.success && checkoutResult.wireDetails && (
                    <div className="mt-2 p-2.5 rounded-lg bg-[#050811] border border-emerald-500/30 font-mono text-[11px] text-slate-200 space-y-1.5">
                      <div className="text-emerald-400 font-bold">
                        {checkoutResult.wireDetails.bankName}
                      </div>
                      <div className="text-[10px] text-slate-300">
                        {checkoutResult.wireDetails.beneficiary}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-white font-bold">
                          IBAN: {checkoutResult.wireDetails.iban}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyWireText("iban", checkoutResult.wireDetails!.iban)}
                          className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[10px]"
                        >
                          {copiedWireField === "iban" ? "✓ Kopyalandı" : "Kopyala"}
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          SWIFT:{" "}
                          <strong className="text-cyan-300">
                            {checkoutResult.wireDetails.swiftBic}
                          </strong>
                        </span>
                        <span>VKN: {checkoutResult.wireDetails.taxId}</span>
                      </div>
                      {checkoutResult.referenceCode && (
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
                          <span className="text-amber-300 font-bold">
                            Ref: {checkoutResult.referenceCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyWireText("ref", checkoutResult.referenceCode!)}
                            className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[10px]"
                          >
                            {copiedWireField === "ref" ? "✓ Kopyalandı" : "Ref Kopyala"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCheckoutTier(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCheckingOut}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all disabled:opacity-50"
              >
                {isCheckingOut
                  ? `Connecting ${activeRail.label}...`
                  : `Pay with ${activeRail.label} (${formatCents(modalQuote.unitAmountCents, modalQuote.currency)})`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sovereign B2B Invite Token Modal */}
      {sovereignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSovereignRedeem}
            className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#0d1220] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400">
                  Sovereign OSINT &amp; NUR-FCDS
                </span>
                <h3 className="text-lg font-extrabold text-white">Redeem Contracted Invite Token</h3>
              </div>
              <button
                type="button"
                onClick={() => setSovereignModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm px-2 py-1"
              >
                ✕
              </button>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Signed HMAC Invite Token</span>
              <input
                type="text"
                required
                value={sovereignToken}
                onChange={(e) => setSovereignToken(e.target.value)}
                placeholder="SOV-..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Organization Email (Optional)</span>
              <input
                type="email"
                value={sovereignEmail}
                onChange={(e) => setSovereignEmail(e.target.value)}
                placeholder="desk@organization.de"
                className="w-full px-3 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </label>

            {sovereignResult && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  sovereignResult.success
                    ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                    : "bg-rose-950/50 border-rose-500/40 text-rose-300"
                }`}
              >
                {sovereignResult.message}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSovereignModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isRedeemingSovereign}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs transition-all disabled:opacity-50"
              >
                {isRedeemingSovereign ? "Verifying Token..." : "Activate Sovereign Workspace"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
