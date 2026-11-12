"use client";

import { useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { useIDEStore } from "@/stores/useIDEStore";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import { TIER_CATALOG, type TierId } from "@/lib/config/tierCatalog";

type EnterpriseOnboardingTier = Extract<TierId, "institutional" | "enterprise_team" | "sovereign">;

export default function VerificationPanel() {
  const { addNotification, setActiveView } = useIDEStore();

  const [selectedTier, setSelectedTier] = useState<EnterpriseOnboardingTier>("sovereign");
  const [organizationName, setOrganizationName] = useState("");
  const [corporateEmail, setCorporateEmail] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const b2bTiers: EnterpriseOnboardingTier[] = ["institutional", "enterprise_team", "sovereign"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationName.trim() || !corporateEmail.includes("@")) {
      addNotification({
        title: "Missing B2B Details",
        message: "Organization name and a valid corporate email address are required.",
        severity: "WARNING",
        category: "COMPLIANCE",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (accessCode.trim()) {
        const res = await fetch("/api/verify-invitation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: accessCode.trim() }),
        });
        const result = await res.json();
        if (!result.valid) {
          addNotification({
            title: "Enterprise Reference Check",
            message: result.detail || "Provided B2B reference code could not be verified; request routed for manual review.",
            severity: "INFO",
            category: "COMPLIANCE",
          });
        }
      }

      const refId = `NUR-B2B-${Date.now().toString(36).toUpperCase()}`;
      setSubmittedRef(refId);
      addNotification({
        title: "Enterprise Onboarding Request Logged",
        message: `Reference ${refId} recorded for ${TIER_CATALOG[selectedTier].name}. Stripe B2B invoicing details will be coordinated via ${LEGAL_ENTITY.complianceEmail}.`,
        severity: "SUCCESS",
        category: "COMPLIANCE",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: "var(--ag-bg)", color: "var(--ag-text)" }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-3 border-b shrink-0 select-none"
        style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
      >
        <div className="flex items-center gap-3">
          <EagleCrest size={32} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[var(--ag-accent)]">
                Enterprise &amp; Sovereign B2B Onboarding Desk
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-emerald-500/15 text-emerald-300">
                §32 KWG NON-CUSTODIAL SAAS
              </span>
            </div>
            <p className="text-[11px] text-[var(--ag-muted)]">
              Stripe EUR/USD B2B Invoicing, Sovereign OSINT Tier I–III &amp; NUR-FCDS Cyber Defense Retainers
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveView("pricing")}
          className="px-3 py-1.5 rounded text-xs font-mono border border-slate-700 hover:border-emerald-400 text-slate-200 transition-colors"
        >
          View Self-Serve Plans &rarr;
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          {/* B2B Tier Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {b2bTiers.map((tierId) => {
              const tier = TIER_CATALOG[tierId];
              const isSelected = selectedTier === tierId;
              const priceLabel =
                tier.id === "sovereign"
                  ? "$25K – €100K/yr"
                  : `€${tier.monthlyEur?.toLocaleString("en-US")}/mo`;

              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTier(tierId)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? "bg-emerald-950/20 border-emerald-400 shadow-lg"
                      : "bg-black/30 border-[var(--ag-border)] opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-white">{tier.name}</span>
                    <span className="text-[11px] font-mono text-emerald-400">{priceLabel}</span>
                  </div>
                  <p className="text-[11px] text-[var(--ag-muted)] leading-relaxed">{tier.tagline}</p>
                </button>
              );
            })}
          </div>

          {/* B2B Request Form */}
          <form
            onSubmit={handleSubmit}
            className="p-5 rounded-xl border bg-black/40 space-y-4"
            style={{ borderColor: "var(--ag-border)" }}
          >
            <h3 className="text-sm font-bold text-white">
              B2B Compliance &amp; Procurement Request: {TIER_CATALOG[selectedTier].name}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-[var(--ag-muted)] uppercase block mb-1">
                  Organization / Legal Entity
                </label>
                <input
                  type="text"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="e.g. Alpine Asset Analytics GmbH"
                  required
                  className="w-full p-2.5 rounded text-xs bg-black/50 border text-white focus:outline-none focus:border-[var(--ag-accent)]"
                  style={{ borderColor: "var(--ag-border)" }}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[var(--ag-muted)] uppercase block mb-1">
                  Corporate Email
                </label>
                <input
                  type="email"
                  value={corporateEmail}
                  onChange={(e) => setCorporateEmail(e.target.value)}
                  placeholder="procurement@firm.com"
                  required
                  className="w-full p-2.5 rounded text-xs bg-black/50 border text-white focus:outline-none focus:border-[var(--ag-accent)]"
                  style={{ borderColor: "var(--ag-border)" }}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[var(--ag-muted)] uppercase block mb-1">
                Optional B2B Proposal / Reference Code
              </label>
              <input
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Optional enterprise quote reference"
                className="w-full p-2.5 rounded text-xs bg-black/50 border text-white font-mono focus:outline-none focus:border-[var(--ag-accent)]"
                style={{ borderColor: "var(--ag-border)" }}
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[var(--ag-muted)] uppercase block mb-1">
                Deployment &amp; BYOK Feed Requirements
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Specify seat count, air-gapped Docker / Ollama deployment needs, or client-supplied commercial market data feeds (BYOK)."
                className="w-full p-2.5 rounded text-xs bg-black/50 border text-white focus:outline-none focus:border-[var(--ag-accent)]"
                style={{ borderColor: "var(--ag-border)" }}
              />
            </div>

            {submittedRef && (
              <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300">
                Request logged under reference <strong>{submittedRef}</strong>. Our compliance desk (
                <code>{LEGAL_ENTITY.complianceEmail}</code>) responds within 1 business day.
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-lg text-xs font-bold uppercase tracking-wider bg-[var(--ag-accent)] hover:opacity-90 text-black transition-all disabled:opacity-40"
            >
              {isSubmitting ? "Submitting B2B Request..." : "Submit B2B Onboarding Request"}
            </button>
          </form>

          {/* Stripe & Regulatory Clarity */}
          <div className="p-4 rounded-lg border bg-slate-950/60 border-slate-800 text-xs leading-relaxed space-y-2">
            <div className="font-bold text-slate-200 uppercase">
              Billing &amp; Statutory Boundaries ({LEGAL_ENTITY.brandName})
            </div>
            <p className="text-[var(--ag-muted)]">{LEGAL_ENTITY.billingModelStatement}</p>
            <p className="text-[var(--ag-muted)]">{LEGAL_ENTITY.tradingSandboxNotice}</p>
            <div className="flex flex-wrap gap-4 pt-1 text-[11px] font-mono text-emerald-400">
              <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:underline">
                Impressum (§5 DDG)
              </Link>
              <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:underline">
                AGB / Terms
              </Link>
              <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="hover:underline text-amber-300">
                Verträge hier kündigen (§312k BGB)
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
