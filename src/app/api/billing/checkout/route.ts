import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  BillingInterval,
  PRICING_ZONES,
  PricingZoneId,
  TIER_CATALOG,
  TierId,
  getSelfServeCheckoutAmount,
  resolveTierId,
} from "@/lib/config/tierCatalog";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/db/supabase";
import {
  createBankWireInvoice,
  createIyzicoCheckout,
  createKomojuCheckout,
  createLemonSqueezyCheckout,
  createPaddleCheckout,
  createPayPalCheckout,
} from "@/lib/billing/multiRailProviders";

export interface CheckoutRequest {
  tierId: TierId | string;
  interval?: BillingInterval;
  zoneId?: PricingZoneId;
  provider?: "stripe" | "paddle" | "lemonsqueezy" | "iyzico" | "paypal" | "komoju" | "bank_wire" | "ncc_credits" | string;
  customerEmail?: string;
  inviteToken?: string;
  idempotencyKey?: string;
  isFounding?: boolean;
}

interface CachedCheckoutOutcome {
  status: number;
  payload: Record<string, unknown>;
}

const MAX_IDEMPOTENCY_ENTRIES = 200;
const IDEMPOTENCY_CACHE = new Map<string, CachedCheckoutOutcome>();

/**
 * Reads authenticated Supabase user from SSR cookies if a session is present.
 * Never throws when called unauthenticated or outside a Next.js cookie context (e.g., tests).
 */
async function getAuthenticatedUser(
  req: NextRequest
): Promise<{ id: string; email?: string } | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  try {
    let cookieList: Array<{ name: string; value: string }> = [];
    try {
      const cookieStore = await cookies();
      cookieList = cookieStore.getAll();
    } catch {
      cookieList = req.cookies.getAll();
    }

    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return cookieList;
        },
        setAll() {
          // Read-only session resolution inside checkout POST.
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ? { id: user.id, email: user.email ?? undefined } : null;
  } catch {
    return null;
  }
}

/**
 * Postgres / Supabase Idempotency Lookup with bounded in-memory LRU fallback.
 */
async function lookupIdempotencyRecord(key: string): Promise<CachedCheckoutOutcome | null> {
  const mem = IDEMPOTENCY_CACHE.get(key);
  if (mem) return mem;

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = getSupabaseAdmin();
      const { data } = await admin
        .from("checkout_idempotency")
        .select("status, payload, expires_at")
        .eq("key", key)
        .maybeSingle();

      if (data && typeof data.status === "number" && data.payload) {
        const notExpired =
          !data.expires_at || new Date(data.expires_at as string).getTime() > Date.now();
        if (notExpired) {
          const outcome: CachedCheckoutOutcome = {
            status: data.status,
            payload: data.payload as Record<string, unknown>,
          };
          IDEMPOTENCY_CACHE.set(key, outcome);
          return outcome;
        }
      }
    } catch {
      // Non-fatal: fall back to in-memory idempotency cache.
    }
  }

  return null;
}

/**
 * Persists deterministic checkout outcomes into bounded in-memory Map
 * and Supabase `checkout_idempotency` when service-role credentials are configured.
 */
async function persistIdempotencyRecord(
  key: string | undefined,
  status: number,
  payload: Record<string, unknown>,
  userId?: string
): Promise<NextResponse> {
  if (key && status < 500) {
    if (IDEMPOTENCY_CACHE.size >= MAX_IDEMPOTENCY_ENTRIES) {
      const oldest = IDEMPOTENCY_CACHE.keys().next().value;
      if (oldest) IDEMPOTENCY_CACHE.delete(oldest);
    }
    IDEMPOTENCY_CACHE.set(key, { status, payload });

    if (isSupabaseAdminConfigured()) {
      try {
        const admin = getSupabaseAdmin();
        await admin.from("checkout_idempotency").upsert({
          key,
          status,
          payload,
          user_id: userId ?? null,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        });
      } catch {
        // Non-fatal: in-memory cache already holds the outcome.
      }
    }
  }
  return NextResponse.json(payload, { status });
}

/**
 * Constant-time HMAC-SHA256 verification for Sovereign Tier B2B invite tokens.
 * Expected format: `<payload>.<64-char-hex-hmac-sha256>`.
 * Fails closed whenever `SOVEREIGN_INVITE_SECRET` is unset or token mismatches.
 */
function verifySovereignInviteToken(token: string | undefined): boolean {
  const secret = process.env.SOVEREIGN_INVITE_SECRET;
  if (!secret || !token || typeof token !== "string") {
    return false;
  }

  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) {
    return false;
  }

  const payload = token.slice(0, dotIdx);
  const providedHex = token.slice(dotIdx + 1);
  if (!/^[0-9a-f]{64}$/i.test(providedHex)) {
    return false;
  }

  const expectedDigest = createHmac("sha256", secret).update(payload).digest();
  const providedDigest = Buffer.from(providedHex, "hex");
  if (expectedDigest.length !== providedDigest.length) {
    return false;
  }

  return timingSafeEqual(expectedDigest, providedDigest);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CheckoutRequest;
    const {
      tierId,
      interval = "month",
      zoneId = "zone2_eea_eur",
      provider = "stripe",
      customerEmail,
      inviteToken,
      idempotencyKey,
      isFounding,
    } = body;

    const headerKey = req.headers.get("idempotency-key") || undefined;
    const resolvedKey = idempotencyKey || headerKey;

    if (resolvedKey) {
      const cached = await lookupIdempotencyRecord(resolvedKey);
      if (cached) {
        return NextResponse.json({ ...cached.payload, idempotentReplay: true }, { status: cached.status });
      }
    }

    if (!tierId || typeof tierId !== "string") {
      return NextResponse.json({ success: false, message: "Missing tierId" }, { status: 400 });
    }

    const allowedProviders = new Set([
      "stripe",
      "paddle",
      "lemonsqueezy",
      "iyzico",
      "paypal",
      "komoju",
      "bank_wire",
      "ncc_credits",
    ]);
    if (!allowedProviders.has(provider)) {
      return NextResponse.json(
        {
          success: false,
          message: `Unsupported checkout provider: ${provider}. ${LEGAL_ENTITY.billingModelStatement}`,
        },
        { status: 400 }
      );
    }

    const resolvedTier = resolveTierId(tierId);
    if (!resolvedTier) {
      return NextResponse.json(
        { success: false, message: `Unsupported tierId: ${tierId}` },
        { status: 400 }
      );
    }

    if (interval !== "month" && interval !== "year") {
      return NextResponse.json(
        { success: false, message: `Unsupported billing interval: ${String(interval)}` },
        { status: 400 }
      );
    }

    if (!(zoneId in PRICING_ZONES)) {
      return NextResponse.json(
        { success: false, message: `Unsupported pricing zoneId: ${String(zoneId)}` },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(req);

    // Tier 1: Free Observer Explorer (€0)
    if (resolvedTier === "observer") {
      return persistIdempotencyRecord(
        resolvedKey,
        200,
        {
          success: true,
          tierId: "observer",
          mode: "INSTANT_ACTIVATION",
          redirectUrl: "/terminal",
          message: "Observer tier activated.",
        },
        authUser?.id
      );
    }

    // Tier 6: Sovereign Contracted B2B requires verified HMAC-SHA256 invite token
    if (resolvedTier === "sovereign") {
      if (!verifySovereignInviteToken(inviteToken)) {
        return NextResponse.json(
          {
            success: false,
            code: "SOVEREIGN_HMAC_INVALID",
            message: "Valid HMAC-SHA256 Sovereign invite token is required.",
            requiresInvite: true,
          },
          { status: 403 }
        );
      }

      return persistIdempotencyRecord(
        resolvedKey,
        200,
        {
          success: true,
          tierId: "sovereign",
          mode: "CONTRACTED_INVITE",
          redirectUrl: "/terminal?tier=sovereign",
          message: "Sovereign B2B invite signature verified.",
        },
        authUser?.id
      );
    }

    // Closed-loop NCC credits require verified authenticated user context + Supabase ledger check
    if (provider === "ncc_credits") {
      return NextResponse.json(
        {
          success: false,
          code: "NCC_LEDGER_AUTH_REQUIRED",
          message:
            "NCC credit checkout requires an authenticated session and verified closed-loop Supabase NCC ledger balance.",
        },
        { status: 403 }
      );
    }

    const quote = getSelfServeCheckoutAmount(resolvedTier, interval, zoneId, isFounding);
    if (!quote) {
      return NextResponse.json(
        { success: false, message: `Self-serve checkout unavailable for tier: ${resolvedTier}` },
        { status: 400 }
      );
    }

    const tierMeta = TIER_CATALOG[resolvedTier];
    const origin = req.nextUrl?.origin || LEGAL_ENTITY.canonicalOrigin;
    const effectiveEmail = customerEmail?.trim() || authUser?.email;

    if (provider === "bank_wire") {
      const wire = createBankWireInvoice({
        provider: "bank_wire",
        tierId: resolvedTier,
        tierName: tierMeta.name,
        interval,
        zoneId,
        unitAmountCents: quote.unitAmountCents,
        currency: quote.currency.toUpperCase(),
        origin,
        customerEmail: effectiveEmail,
        userId: authUser?.id,
      });

      return persistIdempotencyRecord(
        resolvedKey,
        200,
        {
          success: true,
          tierId: resolvedTier,
          provider: "bank_wire",
          mode: "BANK_WIRE_INVOICE",
          interval,
          zoneId,
          sessionId: wire.sessionId,
          referenceCode: wire.referenceCode,
          wireDetails: wire.wireDetails,
          regionalAccounts: wire.regionalAccounts,
          amount: quote.unitAmountCents / 100,
          unitAmountCents: quote.unitAmountCents,
          currency: quote.currency.toUpperCase(),
          billingMode: "DIRECT_BANK_WIRE",
          message: wire.message,
        },
        authUser?.id
      );
    }

    if (
      provider === "paddle" ||
      provider === "lemonsqueezy" ||
      provider === "iyzico" ||
      provider === "paypal" ||
      provider === "komoju"
    ) {
      const railInput = {
        provider,
        tierId: resolvedTier,
        tierName: tierMeta.name,
        interval,
        zoneId,
        unitAmountCents: quote.unitAmountCents,
        currency: quote.currency.toUpperCase(),
        origin,
        customerEmail: effectiveEmail,
        userId: authUser?.id,
      } as const;

      const outcome =
        provider === "paddle"
          ? await createPaddleCheckout(railInput)
          : provider === "lemonsqueezy"
            ? await createLemonSqueezyCheckout(railInput)
            : provider === "iyzico"
              ? await createIyzicoCheckout(railInput)
              : provider === "paypal"
                ? await createPayPalCheckout(railInput)
                : await createKomojuCheckout(railInput);

      if (!outcome.ok) {
        return NextResponse.json(
          {
            success: false,
            checkoutUnavailable: outcome.checkoutUnavailable ?? false,
            tierId: resolvedTier,
            provider,
            message: outcome.message,
          },
          { status: outcome.status }
        );
      }

      return persistIdempotencyRecord(
        resolvedKey,
        200,
        {
          success: true,
          tierId: resolvedTier,
          provider,
          interval,
          zoneId,
          sessionId: outcome.sessionId,
          checkoutUrl: outcome.checkoutUrl,
          amount: quote.unitAmountCents / 100,
          unitAmountCents: quote.unitAmountCents,
          currency: quote.currency.toUpperCase(),
          billingMode: "RECURRING_SAAS",
          message: outcome.message,
        },
        authUser?.id
      );
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;

    // Never grant a free €0 paid-tier redirect when STRIPE_SECRET_KEY is absent
    if (!stripeKey) {
      const allowTestMock =
        process.env.NODE_ENV === "test" && process.env.NUR_CHECKOUT_TEST_MOCK === "true";

      if (!allowTestMock) {
        return NextResponse.json(
          {
            success: false,
            checkoutUnavailable: true,
            tierId: resolvedTier,
            provider: "stripe",
            message: "Stripe checkout is unavailable on this environment (STRIPE_SECRET_KEY not configured).",
          },
          { status: 503 }
        );
      }

      return persistIdempotencyRecord(
        resolvedKey,
        200,
        {
          success: true,
          testMock: true,
          tierId: resolvedTier,
          provider: "stripe",
          interval,
          zoneId,
          amount: quote.unitAmountCents / 100,
          unitAmountCents: quote.unitAmountCents,
          currency: quote.currency.toUpperCase(),
          billingMode: "RECURRING_SAAS",
          checkoutUrl: `/terminal?tier=${resolvedTier}&mock=1`,
          message: `[TEST MOCK] ${tierMeta.name} checkout prepared.`,
        },
        authUser?.id
      );
    }

    const form = new URLSearchParams();
    form.set("mode", quote.mode);
    form.set("success_url", `${origin}/terminal?tier=${encodeURIComponent(resolvedTier)}&status=success`);
    form.set("cancel_url", `${origin}/terminal?view=pricing&status=cancelled`);
    form.set("line_items[0][quantity]", "1");
    form.set("line_items[0][price_data][currency]", quote.currency);
    form.set("line_items[0][price_data][unit_amount]", String(quote.unitAmountCents));
    form.set("line_items[0][price_data][product_data][name]", `NUR Finance — ${tierMeta.name}`);
    form.set("line_items[0][price_data][recurring][interval]", interval);
    if (effectiveEmail) {
      form.set("customer_email", effectiveEmail);
    }
    form.set("metadata[tierId]", resolvedTier);
    form.set("metadata[interval]", interval);
    form.set("metadata[zoneId]", zoneId);
    form.set("subscription_data[metadata][tierId]", resolvedTier);
    form.set("subscription_data[metadata][interval]", interval);
    form.set("subscription_data[metadata][zoneId]", zoneId);
    if (authUser?.id) {
      form.set("client_reference_id", authUser.id);
      form.set("metadata[userId]", authUser.id);
      form.set("subscription_data[metadata][userId]", authUser.id);
    }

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

    return persistIdempotencyRecord(
      resolvedKey,
      200,
      {
        success: true,
        tierId: resolvedTier,
        provider: "stripe",
        interval,
        zoneId,
        sessionId: stripeData.id,
        checkoutUrl: stripeData.url,
        amount: quote.unitAmountCents / 100,
        unitAmountCents: quote.unitAmountCents,
        currency: quote.currency.toUpperCase(),
        billingMode: "RECURRING_SAAS",
        message: `${tierMeta.name} Stripe checkout session created.`,
      },
      authUser?.id
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}
