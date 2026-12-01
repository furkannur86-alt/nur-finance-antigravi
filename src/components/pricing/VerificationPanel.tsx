"use client";

import { useIDEStore } from "@/stores/useIDEStore";

const TIERS = [
  { id: "retail", name: "Retail Terminal", price: "Free / €29–49/mo", features: ["15-min delayed data", "Up to 3 panels", "Watchlists & news", "Basic charts"] },
  { id: "professional", name: "Professional Terminal", price: "€199/mo", features: ["Real-time L1 & L2 data", "60 FPS interactive charts", "Full options chain + Greeks", "Macro risk & VaR modeling", "Unlimited layouts"] },
  { id: "institutional", name: "Institutional Terminal", price: "€999+/mo", features: ["Everything in Professional", "Multi-seat team admin", "FIX Protocol DMA", "Compliance audit logs", "Custom API access"] },
] as const;

export default function VerificationPanel() {
  const { addNotification, setActiveView } = useIDEStore();

  function handleSubscribe(tierId: string) {
    addNotification({
      title: "Subscription",
      message: `${tierId.charAt(0).toUpperCase() + tierId.slice(1)} tier selected. Stripe checkout coming soon.`,
      severity: "INFO",
      category: "COMPLIANCE",
    });
    setActiveView("terminal");
  }

  return (
    <div style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, color: "var(--ag-text)" }}>
        NUR Finance — Choose Your Plan
      </h2>
      <p style={{ color: "var(--ag-text-secondary)", marginBottom: 24, fontSize: 14 }}>
        No invitation required. No usage history needed. Instant checkout.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
        {TIERS.map(t => (
          <div key={t.id} style={{ background: "var(--ag-surface)", border: "1px solid var(--ag-border)", borderRadius: 8, padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--ag-text)" }}>{t.name}</h3>
            <p style={{ fontSize: 20, fontWeight: 700, color: "var(--ag-accent)", margin: "8px 0 16px" }}>{t.price}</p>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 16px" }}>
              {t.features.map(f => (
                <li key={f} style={{ fontSize: 13, color: "var(--ag-text-secondary)", padding: "3px 0" }}>+ {f}</li>
              ))}
            </ul>
            <button
              onClick={() => handleSubscribe(t.id)}
              style={{ width: "100%", padding: "10px 0", background: "var(--ag-accent)", color: "#000", border: "none", borderRadius: 6, fontWeight: 600, cursor: "pointer" }}
            >
              {t.id === "retail" ? "Start Free" : "Subscribe"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
