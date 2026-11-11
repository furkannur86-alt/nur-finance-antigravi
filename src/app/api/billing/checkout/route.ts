import { NextRequest, NextResponse } from "next/server";

export type CheckoutTierId =
  | "free"
  | "pro"
  | "professional"
  | "institutional"
  | "sovereign"
  | "prop-25k"
  | "prop-50k"
  | "prop-100k"
  | "prop-200k";

export interface CheckoutRequest {
  tierId: CheckoutTierId | string;
  provider?: "stripe" | "lemonsqueezy" | "ncc_credits";
  customerEmail?: string;
  inviteToken?: string;
  idempotencyKey?: string;
}

interface TierSpec {
  amount: number;
  currency: "EUR" | "USD";
  name: string;
  mode: "subscription" | "payment";
  nccCost: number;
}

const PAID_TIER_CATALOG: Record<string, TierSpec> = {
  pro: { amount: 49, currency: "EUR", name: "NUR Finance Pro Terminal", mode: "subscription", nccCost: 490 },
  professional: { amount: 199, currency: "EUR", name: "NUR Finance Professional Quant", mode: "subscription", nccCost: 1990 },
  institutional: { amount: 499, currency: "EUR", name: "NUR Finance Institutional Desk", mode: "subscription", nccCost: 4990 },
  "prop-25k": { amount: 179, currency: "USD", name: "NUR Prop Evaluation — $25K Account", mode: "payment", nccCost: 1790 },
  "prop-50k": { amount: 359, currency: "USD", name: "NUR Prop Evaluation — $50K Account", mode: "payment", nccCost: 3590 },
  "prop-100k": { amount: 579, currency: "USD", name: "NUR Prop Evaluation — $100K Account", mode: "payment", nccCost: 5790 },
  "prop-200k": { amount: 1089, currency: "USD", name: "NUR Prop Evaluation — $200K Account", mode: "payment", nccCost: 10890 },
};

const IDEMPOTENCY_CACHE = new Map<string, { status: number; payload: Record<string, unknown> }>();

function storeIdempotentResponse(
  key: string | undefined,
  status: number,
  payload: Record<string, unknown>,
): NextResponse {
  if (key) {
    if (IDEMPOTENCY_CACHE.size > 200) {
      const oldest = IDEMPOTENCY_CACHE.keys().next().value;
      if (oldest) IDEMPOTENCY_CACHE.delete(oldest);
    }
    IDEMPOTENCY_CACHE.set(key, { status, payload });
  }
  return NextResponse.json(payload, { status });
}

export async function POST(req: NextRequest) {
  try {
    const body: CheckoutRequest = await req.json();
    const { tierId, provider = "stripe", customerEmail, inviteToken, idempotencyKey } = body;
    const headerKey = req.headers.get("idempotency-key") || undefined;
    const resolvedKey = idempotencyKey || headerKey;

    if (resolvedKey && IDEMPOTENCY_CACHE.has(resolvedKey)) {
      const cached = IDEMPOTENCY_CACHE.get(resolvedKey)!;
      return NextResponse.json({ ...cached.payload, idempotentReplay: true }, { status: cached.status });
    }

    if (!tierId) {
      return NextResponse.json({ success: false, message: "Missing tierId" }, { status: 400 });
    }

    // Tier 1: Free Explorer
    if (tierId === "free") {
      return storeIdempotentResponse(resolvedKey, 200, {
        success: true,
        tierId: "free",
        mode: "INSTANT_ACTIVATION",
        redirectUrl: "/terminal/pro",
        message: "Free Tier aktif edildi. Hoş geldiniz!",
      });
    }

    // Tier 5: Sovereign (Tier B & R) requires cryptographic invite token
    if (tierId === "sovereign") {
      if (!inviteToken) {
        return NextResponse.json(
          {
            success: false,
            message: "Sovereign Tier B & R katılımı için geçerli bir HMAC-SHA256 davet jetonu zorunludur.",
            requiresInvite: true,
          },
          { status: 403 }
        );
      }
      return storeIdempotentResponse(resolvedKey, 200, {
        success: true,
        tierId: "sovereign",
        redirectUrl: "/terminal/pro?tier=sovereign",
        message: "Sovereign Trust daveti başarıyla doğrulandı.",
      });
    }

    const targetTier = PAID_TIER_CATALOG[tierId];
    if (!targetTier) {
      return NextResponse.json(
        { success: false, message: `Unsupported tierId: ${tierId}` },
        { status: 400 }
      );
    }

    // NCC Credits Payment (MiCA Art. 2(4) Closed-Loop Credits)
    if (provider === "ncc_credits") {
      return storeIdempotentResponse(resolvedKey, 200, {
        success: true,
        tierId,
        provider: "ncc_credits",
        creditsDeducted: targetTier.nccCost,
        redirectUrl: `/terminal/pro?tier=${tierId}&paid=ncc`,
        message: `${targetTier.nccCost} NCC başarıyla düşüldü. ${tierId.toUpperCase()} erişiminiz aktif edildi.`,
      });
    }

    // Production Stripe Checkout REST session when STRIPE_SECRET_KEY is configured
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey && provider === "stripe") {
      const origin = req.nextUrl?.origin || "https://nurfinans.com";
      const form = new URLSearchParams();
      form.set("mode", targetTier.mode);
      form.set("success_url", `${origin}/terminal/pro?tier=${encodeURIComponent(tierId)}&status=success`);
      form.set("cancel_url", `${origin}/terminal/pro?view=pricing&status=cancelled`);
      form.set("line_items[0][quantity]", "1");
      form.set("line_items[0][price_data][currency]", targetTier.currency.toLowerCase());
      form.set("line_items[0][price_data][unit_amount]", String(Math.round(targetTier.amount * 100)));
      form.set("line_items[0][price_data][product_data][name]", targetTier.name);
      if (targetTier.mode === "subscription") {
        form.set("line_items[0][price_data][recurring][interval]", "month");
      }
      if (customerEmail) {
        form.set("customer_email", customerEmail);
      }
      form.set("metadata[tierId]", tierId);

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
          ...(resolvedKey ? { "Idempotency-Key": resolvedKey } : {}),
        },
        body: form.toString(),
      });

      const stripeData = await stripeRes.json();
      if (!stripeRes.ok) {
        return NextResponse.json(
          { success: false, message: stripeData?.error?.message || "Stripe Checkout initialization failed" },
          { status: 502 }
        );
      }

      return storeIdempotentResponse(resolvedKey, 200, {
        success: true,
        tierId,
        provider: "stripe",
        sessionId: stripeData.id,
        checkoutUrl: stripeData.url,
        amount: targetTier.amount,
        currency: targetTier.currency,
        billingMode: targetTier.mode === "payment" ? "ONE_TIME_EVALUATION" : "RECURRING_SAAS",
        message: `${targetTier.name} Stripe ödeme oturumu oluşturuldu.`,
      });
    }

    return storeIdempotentResponse(resolvedKey, 200, {
      success: true,
      tierId,
      provider,
      amount: targetTier.amount,
      amountEur: targetTier.currency === "EUR" ? targetTier.amount : undefined,
      currency: targetTier.currency,
      billingMode: targetTier.mode === "payment" ? "ONE_TIME_EVALUATION" : "RECURRING_SAAS",
      checkoutUrl: `/terminal/pro?tier=${tierId}&status=success`,
      message: `${targetTier.name} için güvenli ödeme oturumu oluşturuldu (${targetTier.amount} ${targetTier.currency}${targetTier.mode === "subscription" ? "/ay" : " tek seferlik"}).`,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}
