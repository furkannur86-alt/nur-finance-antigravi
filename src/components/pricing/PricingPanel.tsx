"use client";

import { useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import EagleCrest from "@/components/ui/EagleCrest";

type Tab = "platform" | "terminals" | "prop";

interface PlatformTier {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlight?: boolean;
  badge?: string;
  color: string;
}

const platformTiers: PlatformTier[] = [
  {
    id: "free",
    name: "Tier 1: Free Explorer",
    price: "€0",
    period: "/ay",
    description: "Sıfır indirme ile tarayıcıda çalışan ücretsiz araştırma ve piyasa keşif terminali.",
    features: [
      "6 Çekirdek Panel (Grafik, Piyasalar, Haber, AI, 3D Küre)",
      "Gecikmesiz Keyless Kripto & Yahoo v8 / Frankfurter Piyasa Verisi",
      "PSD2 Art. 3(k) Kapalı Devre NUR Compute Credits (NCC) Seçeneği",
      "Temel Finansal Ansiklopedi & Haber Beslemesi",
      "NUR Media Studio & Günlük Kısa Quant Özetleri",
      "Topluluk Desteği",
    ],
    color: "#6b7280",
  },
  {
    id: "pro",
    name: "Tier 2: Pro Terminal",
    price: "€49",
    period: "/ay",
    description: "Yarı-profesyonel traderlar ve bağımsız analistler için gerçek zamanlı piyasa gücü (Koyfin rakibi).",
    features: [
      "16 Profesyonel Panel (Opsiyonlar, Tarayıcı, Makro, Backtest)",
      "Massive (Polygon) ABD Hisse & Opsiyon Gerçek Zamanlı L1 Kotasyonları",
      "Alpaca Paper Trading ile Sanal Portföy ve Canlı Emir İletimi",
      "Sınırsız AI Omni-Command & Workspace Choreographer",
      "NUR Earth 3D Küre: Boğazlar & Petrol Akış Telemetrisi",
      "İki Kademeli Onay (§32 KWG) & Dinamik Risk Guard",
    ],
    highlight: true,
    badge: "En Popüler",
    color: "#00d4aa",
  },
  {
    id: "professional",
    name: "Tier 3: Professional Quant",
    price: "€199",
    period: "/ay",
    description: "Bağımsız fon yöneticileri (RIA), aile ofisleri ve quant mühendisleri için tam matematiksel cephanelik.",
    features: [
      "Tüm 22 Panel (4-Ajanlı Münazara, Siber & Nükleer Radarlar)",
      "Databento Kurumsal Nanosaniye L1/L2 Tick Verisi",
      "100.000-Yollu Sobol Monte Carlo & CVaR (Expected Shortfall)",
      "Hierarchical Risk Parity (HRP) & Sürekli Kelly Optimizasyonu",
      "Borsa İstanbul TMS 29 Enflasyon Muhasebesi Gerçek Nakit Alfa Motoru",
      "Generative UI Sandbox ile Özel Panel ve Python/PineScript Kodlama",
      "Hızlı E-Posta & Öncelikli Masaüstü (Electron) Desteği",
    ],
    badge: "Quant Masası",
    color: "#6366f1",
  },
  {
    id: "institutional",
    name: "Tier 4: Institutional Desk",
    price: "€499",
    period: "/ay / koltuk",
    description: "Hedge fon masaları, emtia tüccarları ve kurumsal aracı kurumlar için tam derinlik.",
    features: [
      "Tam L2/L3 Emir Defteri Derinlik Merdiveni (MBP / MBO)",
      "Kurumsal FIX Protokolü Entegrasyon Köprüsü (P0)",
      "Canlı ACLED Askeri Çatışma & CISA Siber Saldırı Sinyalleri",
      "Hürmüz & Boğazlar Tanker AIS Erken Uyarı Radarı",
      "8 Fiziksel Ekrana Kadar Çoklu-Monitör Senkronizasyonu (NUR-SYNC-BUS)",
      "Dedicated 24/7 Quant & Altyapı Mühendisi SLA'sı",
    ],
    badge: "Kurumsal Fon",
    color: "#f59e0b",
  },
  {
    id: "sovereign",
    name: "Tier 5: Sovereign (Tier B & R)",
    price: "€100,000",
    period: "/yıl",
    description: "Egemen varlık fonları, merkez bankaları ve global bankalar için anahtar teslim bağımsız kurulum.",
    features: [
      "Hava Yalıtımlı (Air-Gapped) Kurum İçi Özel Sunucu Kurulumu",
      "Özel Eğitilmiş (Fine-Tuned) Kurum İçi Llama/DeepSeek Modelleri",
      "0.15m Ham Spektral Uydu (SAR/Termal) Recon Akışı",
      "12 Aylık Soğuma Süresi Korumalı Kriptografik HMAC Giriş Kapısı",
      "Özel Fikri Mülkiyet & Strateji Şifreleme Kasası",
    ],
    badge: "Davetli VIP",
    color: "#a78bfa",
  },
];

const propChallengeTiers = [
  {
    id: "prop-25k",
    name: "Prop Evaluation — $25K Account",
    fee: "$179",
    payoutSplit: "80% Performance Award",
    description: "Simulated evaluation challenge with objective risk limits (no client fund custody or §32 KWG asset management).",
    features: ["$25,000 simulated paper capital", "5% daily / 10% max drawdown guard", "8% Phase-1 + 5% Phase-2 target", "Sharpe & VIX Guard telemetry certificate"],
  },
  {
    id: "prop-50k",
    name: "Prop Evaluation — $50K Account",
    fee: "$359",
    payoutSplit: "85% Performance Award",
    description: "Two-step systematic paper evaluation with real-time Alpaca / Canvas2D execution analytics.",
    features: ["$50,000 simulated paper capital", "Quantitative drawdown enforcement", "Instant performance journal export", "Access to 25+ Canvas2D indicators"],
  },
  {
    id: "prop-100k",
    name: "Prop Evaluation — $100K Desk",
    fee: "$579",
    payoutSplit: "85% Performance Award",
    description: "Institutional paper evaluation desk with macro & geopolitical risk overlays.",
    features: ["$100,000 simulated paper capital", "Automated Kelly & CVaR risk sizing audit", "Priority Alpaca paper routing", "Verified track-record NFT/SHA-256 certificate"],
  },
  {
    id: "prop-200k",
    name: "Prop Evaluation — $200K Quant",
    fee: "$1,089",
    payoutSplit: "90% Performance Award",
    description: "Flagship systematic evaluation program for experienced multi-asset discretionary & quant traders.",
    features: ["$200,000 simulated paper capital", "Full 22-panel Pro terminal access during trial", "Zero time limit on Phase 1 & Phase 2", "Top tier performance split on qualification"],
  },
];

export default function PricingPanel() {
  const [tab, setTab] = useState<Tab>("platform");
  const { setActiveView } = useIDEStore();

  const [checkoutTier, setCheckoutTier] = useState<PlatformTier | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<"stripe" | "lemonsqueezy" | "ncc_credits">("stripe");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<{ success: boolean; message: string; redirectUrl?: string } | null>(null);

  const handleCheckout = async () => {
    if (!checkoutTier) return;
    setIsCheckingOut(true);
    setCheckoutResult(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tierId: checkoutTier.id,
          provider: selectedProvider,
        }),
      });
      const data = await res.json();
      setCheckoutResult(data);
      if (data.success && data.redirectUrl) {
        setTimeout(() => {
          setActiveView("dashboard");
          setCheckoutTier(null);
        }, 1400);
      }
    } catch (e) {
      setCheckoutResult({ success: false, message: (e as Error).message });
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto" style={{ background: "var(--ag-bg)" }}>
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <EagleCrest size={28} />
            <h1 className="text-2xl font-bold" style={{ color: "var(--ag-text)" }}>
              Nur Finance Sovereign Plans
            </h1>
          </div>
          <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--ag-muted)" }}>
            Autonomous quantitative computing architecture. Cryptographic settlement via decentralized multi-chain gateway on <code>nurfinans.com</code>.
          </p>

          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-[11px] text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span><strong>Zero-PII Standard:</strong> Multi-Chain Crypto Settlement (USDT / USDC on Polygon, Arbitrum, Ethereum, TRON, BTC)</span>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex justify-center gap-1 mb-8 p-1 rounded-lg w-fit mx-auto" style={{ background: "var(--ag-surface)" }}>
          {([
            { key: "platform" as Tab, label: "Platform" },
            { key: "terminals" as Tab, label: "NUR Terminals" },
            { key: "prop" as Tab, label: "Prop Challenges" },
          ]).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="px-4 py-1.5 rounded text-xs font-medium transition-colors"
              style={{
                background: tab === t.key ? "var(--ag-accent)" : "transparent",
                color: tab === t.key ? "var(--ag-bg)" : "var(--ag-muted)",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Platform Subscriptions */}
        {tab === "platform" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {platformTiers.map((tier) => (
              <div
                key={tier.id}
                className="relative flex flex-col rounded-xl border p-5 transition-all hover:scale-[1.02]"
                style={{
                  borderColor: tier.highlight ? tier.color : "var(--ag-border)",
                  background: "var(--ag-surface)",
                  boxShadow: tier.highlight ? `0 0 24px ${tier.color}15` : "none",
                }}
              >
                {tier.badge && (
                  <span
                    className="absolute -top-2.5 left-4 text-[10px] px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: tier.color, color: "#000" }}
                  >
                    {tier.badge}
                  </span>
                )}
                <div className="mb-4">
                  <h2 className="text-sm font-bold mb-1" style={{ color: tier.color }}>{tier.name}</h2>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold" style={{ color: "var(--ag-text)" }}>{tier.price}</span>
                    {tier.period && <span className="text-xs" style={{ color: "var(--ag-muted)" }}>{tier.period}</span>}
                  </div>
                  <p className="text-[11px] mt-2 leading-relaxed" style={{ color: "var(--ag-muted)" }}>{tier.description}</p>
                </div>

                <ul className="flex-1 space-y-2 mb-4">
                  {tier.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <svg className="shrink-0 mt-0.5" width="12" height="12" viewBox="0 0 16 16">
                        <path d="M13.5 4.5l-7 7L3 8" fill="none" stroke={tier.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => {
                    if (tier.id === "free") {
                      setActiveView("dashboard");
                    } else {
                      setCheckoutTier(tier);
                      setCheckoutResult(null);
                    }
                  }}
                  className="w-full py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
                  style={{
                    background: tier.highlight ? tier.color : "transparent",
                    color: tier.highlight ? "#000" : tier.color,
                    border: tier.highlight ? "none" : `1px solid ${tier.color}`,
                  }}
                >
                  {tier.id === "free" ? "Get Started" : `Subscribe (${tier.price})`}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* NUR Finance Terminals — B and R */}
        {tab === "terminals" && (
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* NUR Finance R */}
              <div className="rounded-xl border p-6" style={{ borderColor: "#3b82f6", background: "var(--ag-surface)" }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg" style={{ background: "#3b82f620", color: "#3b82f6" }}>
                    R
                  </div>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: "#3b82f6" }}>NUR Finance R</h2>
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>Reuters-Tier Terminal</p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-3xl font-bold" style={{ color: "var(--ag-text)" }}>~€95,000</span>
                  <span className="text-xs" style={{ color: "var(--ag-muted)" }}>/year</span>
                </div>

                <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--ag-muted)" }}>
                  Surpasses Reuters Eikon. Real-time news, research, media channels, and institutional-grade data feeds across all global markets.
                </p>

                {/* Access Requirements */}
                <div className="rounded-lg p-3 mb-4" style={{ background: "#3b82f608", border: "1px solid #3b82f620" }}>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "#3b82f6" }}>
                    Access Requirements
                  </h3>
                  <ul className="space-y-1.5">
                    <li className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <span style={{ color: "#3b82f6" }}>1.</span>
                      <span><strong>Minimum 1 year of active Reuters usage</strong> — verified through documentation or system integration</span>
                    </li>
                    <li className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <span style={{ color: "#3b82f6" }}>2.</span>
                      <span>No invitation required — open to all qualified applicants</span>
                    </li>
                  </ul>
                </div>

                <ul className="space-y-1.5 mb-4">
                  {[
                    "All Professional platform features",
                    "Real-time data: all global exchanges",
                    "NUR Media live channels (8 languages)",
                    "AI-powered market intelligence",
                    "Research & analysis engine",
                    "Geopolitical risk monitoring",
                    "Custom API integrations",
                    "Dedicated account manager",
                    "24/7 priority support",
                  ].map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <svg className="shrink-0 mt-0.5" width="12" height="12" viewBox="0 0 16 16">
                        <path d="M13.5 4.5l-7 7L3 8" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setActiveView("dashboard")}
                  className="w-full py-2.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
                  style={{ background: "#3b82f6", color: "#fff" }}
                >
                  Apply for NUR Finance R
                </button>
              </div>

              {/* NUR Finance B */}
              <div className="rounded-xl border p-6 relative" style={{ borderColor: "#f59e0b", background: "var(--ag-surface)", boxShadow: "0 0 32px rgba(245,158,11,0.08)" }}>
                <span className="absolute -top-2.5 right-4 text-[10px] px-2.5 py-0.5 rounded-full font-bold" style={{ background: "#f59e0b", color: "#000" }}>
                  Invitation Only
                </span>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg" style={{ background: "#f59e0b20", color: "#f59e0b" }}>
                    B
                  </div>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: "#f59e0b" }}>NUR Finance B</h2>
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>Bloomberg-Tier Terminal</p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-3xl font-bold" style={{ color: "var(--ag-text)" }}>~€100,000</span>
                  <span className="text-xs" style={{ color: "var(--ag-muted)" }}>/year</span>
                </div>

                <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--ag-muted)" }}>
                  Surpasses Bloomberg Terminal. The most powerful financial workstation ever built. Direct market access, algorithmic trading, FIX connectivity, and every data feed on the planet.
                </p>

                {/* Access Requirements */}
                <div className="rounded-lg p-3 mb-4" style={{ background: "#f59e0b08", border: "1px solid #f59e0b20" }}>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "#f59e0b" }}>
                    Access Requirements
                  </h3>
                  <ul className="space-y-1.5">
                    <li className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <span style={{ color: "#f59e0b" }}>1.</span>
                      <span><strong>Minimum 1 year of active Bloomberg usage</strong> — verified through documentation</span>
                    </li>
                    <li className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <span style={{ color: "#f59e0b" }}>2.</span>
                      <span><strong>Confirmed invitation</strong> from NUR Finance-approved personnel via secure email verification</span>
                    </li>
                    <li className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <span style={{ color: "#f59e0b" }}>3.</span>
                      <span>Bloomberg history is necessary but <strong>not sufficient</strong> — invitation required</span>
                    </li>
                  </ul>
                </div>

                <ul className="space-y-1.5 mb-4">
                  {[
                    "Everything in NUR Finance R",
                    "Direct Market Access (DMA)",
                    "FIX protocol connectivity",
                    "Custom algorithm deployment",
                    "AI trading signals & strategies",
                    "Dedicated computing resources",
                    "Compliance & audit tools",
                    "White-glove onboarding",
                    "White-label solutions available",
                    "Dedicated infrastructure",
                  ].map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <svg className="shrink-0 mt-0.5" width="12" height="12" viewBox="0 0 16 16">
                        <path d="M13.5 4.5l-7 7L3 8" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setActiveView("pricing")}
                  className="w-full py-2.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
                  style={{ background: "#f59e0b", color: "#000" }}
                >
                  Request Invitation
                </button>
              </div>
            </div>

            {/* Transition Rules */}
            <div className="rounded-xl border p-5" style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}>
              <h3 className="text-sm font-bold mb-4" style={{ color: "var(--ag-text)" }}>
                Terminal Transition Rules
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="rounded-lg p-3" style={{ background: "var(--ag-bg)" }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{ background: "#22c55e18", color: "#22c55e" }}>ALLOWED</span>
                  </div>
                  <ul className="space-y-1.5">
                    <li className="text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <strong>Bloomberg user</strong> &rarr; NUR Finance B <span style={{ color: "var(--ag-muted)" }}>(with 1yr history + invitation)</span>
                    </li>
                    <li className="text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <strong>Reuters user</strong> &rarr; NUR Finance R <span style={{ color: "var(--ag-muted)" }}>(with 1yr history)</span>
                    </li>
                    <li className="text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <strong>NUR Finance B</strong> &rarr; NUR Finance R <span style={{ color: "var(--ag-muted)" }}>(free transition, anytime)</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-lg p-3" style={{ background: "var(--ag-bg)" }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{ background: "#ef444418", color: "#ef4444" }}>RESTRICTED</span>
                  </div>
                  <ul className="space-y-1.5">
                    <li className="text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <strong>NUR Finance R</strong> &rarr; NUR Finance B:
                    </li>
                    <li className="text-[11px] pl-3" style={{ color: "var(--ag-muted)" }}>
                      1. Purchase Bloomberg subscription
                    </li>
                    <li className="text-[11px] pl-3" style={{ color: "var(--ag-muted)" }}>
                      2. Use Bloomberg for 1 full year (keep NUR R active)
                    </li>
                    <li className="text-[11px] pl-3" style={{ color: "var(--ag-muted)" }}>
                      3. Close Bloomberg, switch to NUR Finance B (+ invitation)
                    </li>
                  </ul>
                </div>
              </div>

              <div className="rounded-lg p-3" style={{ background: "#ef444408", border: "1px solid #ef444420" }}>
                <div className="flex items-start gap-2">
                  <svg className="shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 16 16">
                    <path d="M8 1l7 14H1L8 1z" fill="none" stroke="#ef4444" strokeWidth="1.5" />
                    <line x1="8" y1="6" x2="8" y2="9.5" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                    <circle cx="8" cy="12" r="0.8" fill="#ef4444" />
                  </svg>
                  <p className="text-[11px]" style={{ color: "#ef4444" }}>
                    <strong>Warning:</strong> If a NUR Finance R user closes both their Bloomberg subscription AND NUR Finance R during the transition process, they will <strong>permanently</strong> lose access to NUR Finance R. No reinstatement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Prop Challenges (100% §32 KWG Compliant Simulated Evaluation) */}
        {tab === "prop" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {propChallengeTiers.map((tier) => (
              <div
                key={tier.id}
                className="flex flex-col rounded-xl border p-5"
                style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}
              >
                <h2 className="text-sm font-bold mb-1" style={{ color: "var(--ag-accent)" }}>{tier.name}</h2>
                <p className="text-[11px] mb-3 leading-relaxed" style={{ color: "var(--ag-muted)" }}>{tier.description}</p>

                <div className="flex items-center gap-4 mb-4 p-3 rounded-lg" style={{ background: "var(--ag-bg)" }}>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>One-Time Fee</div>
                    <div className="text-lg font-bold" style={{ color: "var(--ag-text)" }}>{tier.fee}</div>
                  </div>
                  <div className="w-px h-8" style={{ background: "var(--ag-border)" }} />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>Payout Model</div>
                    <div className="text-xs font-bold" style={{ color: "var(--ag-accent)" }}>{tier.payoutSplit}</div>
                  </div>
                </div>

                <ul className="flex-1 space-y-2 mb-4">
                  {tier.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px]" style={{ color: "var(--ag-text)" }}>
                      <svg className="shrink-0 mt-0.5" width="12" height="12" viewBox="0 0 16 16">
                        <path d="M13.5 4.5l-7 7L3 8" fill="none" stroke="var(--ag-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setCheckoutTier({
                    id: tier.id,
                    name: tier.name,
                    price: tier.fee,
                    period: " one-time",
                    description: tier.description,
                    features: tier.features,
                    color: "#00d4aa",
                  })}
                  className="w-full py-2 rounded-lg text-xs font-semibold border transition-all hover:opacity-90"
                  style={{ borderColor: "var(--ag-accent)", color: "var(--ag-accent)" }}
                >
                  Start Prop Evaluation
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {checkoutTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: checkoutTier.color }} />
                <h3 className="text-base font-bold text-slate-100">{checkoutTier.name}</h3>
              </div>
              <button
                onClick={() => setCheckoutTier(null)}
                className="text-slate-400 hover:text-white text-sm font-mono px-2 py-0.5 rounded"
              >
                ✕
              </button>
            </div>

            <div className="mb-5">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">{checkoutTier.price}</span>
                <span className="text-xs text-slate-400">{checkoutTier.period}</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{checkoutTier.description}</p>
            </div>

            {/* Provider Picker */}
            <div className="space-y-2 mb-5">
              <label className="text-xs font-semibold text-slate-300">Ödeme Ağını Seçin:</label>
              {[
                {
                  id: "stripe" as const,
                  label: "Stripe Kredi Kartı / SEPA",
                  badge: "Anında Onay",
                  sub: "Visa, Mastercard, American Express, SEPA Direct Debit",
                },
                {
                  id: "lemonsqueezy" as const,
                  label: "LemonSqueezy Global MoR",
                  badge: "Uluslararası",
                  sub: "Küresel fatura, vergi uyumlu merchant-of-record",
                },
                {
                  id: "ncc_credits" as const,
                  label: "NUR Compute Credits (NCC)",
                  badge: "DePIN PoUW",
                  sub: "Katkı sağladığınız GPU/CPU hesaplama puanları ile %100 ücretsiz",
                },
              ].map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedProvider(p.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedProvider === p.id
                      ? "border-emerald-500 bg-emerald-950/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                      : "border-slate-800 bg-slate-900/40 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{p.label}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {p.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{p.sub}</p>
                </div>
              ))}
            </div>

            {/* Status / Result Message */}
            {checkoutResult && (
              <div
                className={`p-3 rounded-xl mb-4 text-xs ${
                  checkoutResult.success
                    ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-300"
                    : "bg-red-950/40 border border-red-500/30 text-red-300"
                }`}
              >
                {checkoutResult.message}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCheckoutTier(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 text-xs font-semibold"
              >
                İptal
              </button>
              <button
                type="button"
                disabled={isCheckingOut}
                onClick={handleCheckout}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50"
              >
                {isCheckingOut ? "İşleniyor..." : `Güvenli Ödeme Yap (${checkoutTier.price})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
