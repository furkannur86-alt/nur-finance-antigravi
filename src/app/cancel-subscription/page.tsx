"use client";

import { useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

type CancellationType = "ordinary_end_of_period" | "extraordinary_immediate";

interface CancellationReceipt {
  referenceId: string;
  email: string;
  subscriptionId: string;
  cancellationType: CancellationType;
  submittedAtIso: string;
  stripeStatus?: string;
  portalUrl?: string | null;
}

export default function CancelSubscriptionPage() {
  const [email, setEmail] = useState("");
  const [subscriptionId, setSubscriptionId] = useState("");
  const [cancellationType, setCancellationType] = useState<CancellationType>("ordinary_end_of_period");
  const [reason, setReason] = useState("");
  const [receipt, setReceipt] = useState<CancellationReceipt | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirmCancellation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter the email address associated with your subscription.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/billing/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          subscriptionId: subscriptionId.trim() || undefined,
          cancellationType,
          reason: reason.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.receipt) {
        setError(data?.error ?? "Unable to record cancellation request. Please retry or email support.");
        return;
      }
      setReceipt(data.receipt);
    } catch {
      setError("Network error while reaching billing cancellation service. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-dvh overflow-y-auto overflow-x-hidden bg-[#030712] text-slate-100">
      <div className="min-h-dvh max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-mono text-emerald-400 hover:underline">
            <EagleCrest size={22} />
            <span>&larr; {LEGAL_ENTITY.brandName}</span>
          </Link>
          <Link href="/pricing" className="text-xs font-mono text-slate-400 hover:text-white underline">
            Back to Plans
          </Link>
        </div>

        <header className="space-y-2 border-b border-slate-800 pb-5">
          <span className="inline-block px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[11px] font-mono text-amber-300">
            §312k BGB · Online Cancellation Flow
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Verträge hier kündigen / Cancel Subscription
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Direct statutory cancellation portal without login barriers. Submit your cancellation below to terminate your recurring Stripe SaaS subscription with {LEGAL_ENTITY.brandName}.
          </p>
        </header>

        {!receipt ? (
          <form
            onSubmit={handleConfirmCancellation}
            className="rounded-2xl border border-slate-800 bg-[#090d16] p-6 space-y-5"
          >
            <div>
              <label htmlFor="cancel-email" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Subscription Email Address (Required)
              </label>
              <input
                id="cancel-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label htmlFor="cancel-sub-id" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Stripe Subscription / Invoice ID (Optional)
              </label>
              <input
                id="cancel-sub-id"
                type="text"
                value={subscriptionId}
                onChange={(e) => setSubscriptionId(e.target.value)}
                placeholder="e.g. sub_1234... (optional)"
                className="w-full px-3 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-2">
                Cancellation Type (Kündigungsart)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancellationType("ordinary_end_of_period")}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    cancellationType === "ordinary_end_of_period"
                      ? "border-amber-400 bg-amber-950/20 text-white"
                      : "border-slate-800 bg-[#050811] text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className="font-bold">Ordinary Cancellation</div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    Ends at close of current paid billing period
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCancellationType("extraordinary_immediate")}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    cancellationType === "extraordinary_immediate"
                      ? "border-amber-400 bg-amber-950/20 text-white"
                      : "border-slate-800 bg-[#050811] text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className="font-bold">Extraordinary / Immediate</div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    Immediate termination for statutory cause
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="cancel-reason" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Optional Note
              </label>
              <textarea
                id="cancel-reason"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional feedback or billing note"
                className="w-full px-3 py-2 rounded-xl bg-[#050811] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? "Recording Statutory Cancellation..."
                : "Jetzt kündigen / Confirm Subscription Cancellation"}
            </button>
          </form>
        ) : (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
                §312k BGB Cancellation Receipt
              </span>
              <span className="text-xs font-mono text-slate-300">{receipt.referenceId}</span>
            </div>

            <h2 className="text-lg font-bold text-white">
              Cancellation Request Recorded (Kündigung bestätigt)
            </h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#050811] p-4 rounded-xl border border-slate-800">
              <div>
                <dt className="text-slate-500">Account Email</dt>
                <dd className="text-slate-100 font-mono">{receipt.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Timestamp (UTC)</dt>
                <dd className="text-slate-100 font-mono">{receipt.submittedAtIso}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Subscription Reference</dt>
                <dd className="text-slate-100 font-mono">{receipt.subscriptionId}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Cancellation Mode</dt>
                <dd className="text-slate-100 font-mono">
                  {receipt.cancellationType === "ordinary_end_of_period"
                    ? "End of current billing period"
                    : "Immediate (for cause)"}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-slate-300 leading-relaxed">
              Please save or print this receipt for your records. Your Stripe recurring billing will be halted according to the selected mode. For direct billing assistance, contact{" "}
              <a href={`mailto:${LEGAL_ENTITY.supportEmail}`} className="text-emerald-300 underline">
                {LEGAL_ENTITY.supportEmail}
              </a>
              .
            </p>

            <div className="flex flex-wrap gap-3">
              {receipt.portalUrl && (
                <a
                  href={receipt.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
                >
                  Open Stripe Customer Portal
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
              >
                Print / Save PDF Receipt
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        )}

        <footer className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap justify-between gap-2">
          <span>
            {LEGAL_ENTITY.legalName} · {LEGAL_ENTITY.city}
          </span>
          <div className="flex gap-3 font-mono">
            <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">
              Impressum
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">
              AGB
            </Link>
            <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">
              Privacy
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
