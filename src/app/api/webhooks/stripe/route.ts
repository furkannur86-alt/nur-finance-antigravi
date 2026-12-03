import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  PRICING_ZONES,
  TIER_CATALOG,
  resolveTierId,
  type TierId,
} from "@/lib/config/tierCatalog";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/db/supabase";
import { logAuditEvent } from "@/lib/compliance/audit-logger";

const SIGNATURE_TOLERANCE_SEC = 300;
const MAX_PROCESSED_EVENTS = 500;
const PROCESSED_EVENTS = new Set<string>();

/**
 * Deterministic unit_amount (cents) -> TierId reverse map derived from tierCatalog SSOT.
 * Prevents silent downgrade to "pro" when Stripe subscription metadata is absent.
 */
const AMOUNT_TO_TIER: ReadonlyMap<number, TierId> = (() => {
  const map = new Map<number, TierId>();
  for (const zone of Object.values(PRICING_ZONES)) {
    map.set(zone.proMonthlyStripeCents, "pro");
    map.set(zone.proAnnualStripeCents, "pro");
    map.set(zone.quantMonthlyStripeCents, "quant_pro");
    map.set(zone.quantAnnualStripeCents, "quant_pro");
  }
  if (TIER_CATALOG.pro.foundingMonthlyEur) {
    map.set(Math.round(TIER_CATALOG.pro.foundingMonthlyEur * 100), "pro");
  }
  if (TIER_CATALOG.quant_pro.foundingMonthlyEur) {
    map.set(Math.round(TIER_CATALOG.quant_pro.foundingMonthlyEur * 100), "quant_pro");
  }
  for (const tierId of ["institutional", "enterprise_team"] as const) {
    const def = TIER_CATALOG[tierId];
    if (def.monthlyEur) map.set(Math.round(def.monthlyEur * 100), tierId);
    if (def.foundingMonthlyEur) map.set(Math.round(def.foundingMonthlyEur * 100), tierId);
    if (def.annualEurPerYear) map.set(Math.round(def.annualEurPerYear * 100), tierId);
  }
  return map;
})();

interface StripePriceLike {
  lookup_key?: string | null;
  unit_amount?: number | null;
}

interface StripeSubscriptionItemLike {
  price?: StripePriceLike | null;
}

interface StripeWebhookObject {
  id?: string;
  customer?: string;
  subscription?: string;
  customer_email?: string;
  customer_details?: { email?: string };
  client_reference_id?: string;
  amount_total?: number;
  status?: string;
  attempt_count?: number;
  next_payment_attempt?: number | null;
  metadata?: Record<string, string>;
  subscription_details?: { metadata?: Record<string, string> };
  items?: { data?: StripeSubscriptionItemLike[] };
}

function resolveTierFromLookupKey(lookupKey?: string | null): TierId | null {
  if (!lookupKey) return null;
  const direct = resolveTierId(lookupKey);
  if (direct) return direct;

  const norm = lookupKey.trim().toLowerCase();
  const orderedPatterns: ReadonlyArray<[RegExp, TierId]> = [
    [/enterprise[_-]?team|enterprise/, "enterprise_team"],
    [/institutional/, "institutional"],
    [/quant[_-]?pro|professional/, "quant_pro"],
    [/sovereign/, "sovereign"],
    [/\bpro\b|^pro[_-]/, "pro"],
    [/observer|free/, "observer"],
  ];

  for (const [pattern, tierId] of orderedPatterns) {
    if (pattern.test(norm)) return tierId;
  }
  return null;
}

function resolveTierFromSubscription(obj: StripeWebhookObject): TierId | null {
  const fromMeta =
    resolveTierId(obj.metadata?.tierId) ??
    resolveTierId(obj.subscription_details?.metadata?.tierId);
  if (fromMeta) return fromMeta;

  const firstPrice = obj.items?.data?.[0]?.price;
  const fromLookup = resolveTierFromLookupKey(firstPrice?.lookup_key);
  if (fromLookup) return fromLookup;

  if (typeof firstPrice?.unit_amount === "number") {
    return AMOUNT_TO_TIER.get(firstPrice.unit_amount) ?? null;
  }

  return null;
}

function verifyStripeSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;

  const parts = header.split(",").map((p) => p.trim());
  const tPart = parts.find((p) => p.startsWith("t="));
  const v1Parts = parts.filter((p) => p.startsWith("v1="));
  if (!tPart || v1Parts.length === 0) return false;

  const timestampSec = Number(tPart.slice(2));
  if (!Number.isFinite(timestampSec)) return false;

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestampSec) > SIGNATURE_TOLERANCE_SEC) {
    return false;
  }

  const signedPayload = `${timestampSec}.${rawBody}`;
  const expectedBuf = createHmac("sha256", secret).update(signedPayload).digest();

  return v1Parts.some((v1) => {
    const hex = v1.slice(3);
    if (!/^[0-9a-f]{64}$/i.test(hex)) return false;
    const providedBuf = Buffer.from(hex, "hex");
    return expectedBuf.length === providedBuf.length && timingSafeEqual(expectedBuf, providedBuf);
  });
}

async function syncTierToSupabase(params: {
  userId?: string;
  customerEmail?: string;
  tier: TierId;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}): Promise<boolean> {
  if (!isSupabaseAdminConfigured()) return false;

  const admin = getSupabaseAdmin();
  const updatePayload: Record<string, unknown> = {
    tier: params.tier,
    updated_at: new Date().toISOString(),
  };
  if (params.stripeCustomerId) {
    updatePayload.stripe_customer_id = params.stripeCustomerId;
  }
  if (params.stripeSubscriptionId) {
    updatePayload.stripe_subscription_id = params.stripeSubscriptionId;
  }

  if (params.userId) {
    const { error } = await admin.from("profiles").update(updatePayload).eq("id", params.userId);
    if (!error) return true;
  }

  if (params.customerEmail) {
    const { error } = await admin.from("profiles").update(updatePayload).eq("email", params.customerEmail);
    if (!error) return true;
  }

  if (params.stripeSubscriptionId) {
    const { error } = await admin
      .from("profiles")
      .update(updatePayload)
      .eq("stripe_subscription_id", params.stripeSubscriptionId);
    if (!error) return true;
  }

  if (params.stripeCustomerId) {
    const { error } = await admin
      .from("profiles")
      .update(updatePayload)
      .eq("stripe_customer_id", params.stripeCustomerId);
    if (!error) return true;
  }

  return false;
}

async function isEventAlreadyProcessed(eventId: string): Promise<boolean> {
  if (!eventId) return false;
  if (PROCESSED_EVENTS.has(eventId)) return true;

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = getSupabaseAdmin();
      const { data } = await admin
        .from("stripe_events")
        .select("event_id")
        .eq("event_id", eventId)
        .maybeSingle();
      if (data?.event_id) {
        PROCESSED_EVENTS.add(eventId);
        return true;
      }
    } catch {
      // Non-fatal: continue with in-memory deduplication.
    }
  }
  return false;
}

async function markEventProcessed(params: {
  eventId: string;
  eventType: string;
  resolvedTier: TierId | null;
  customerId?: string;
  subscriptionId?: string;
  userId?: string;
}): Promise<void> {
  if (!params.eventId) return;

  if (PROCESSED_EVENTS.size >= MAX_PROCESSED_EVENTS) {
    const oldest = PROCESSED_EVENTS.values().next().value;
    if (oldest) PROCESSED_EVENTS.delete(oldest);
  }
  PROCESSED_EVENTS.add(params.eventId);

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = getSupabaseAdmin();
      await admin.from("stripe_events").upsert({
        event_id: params.eventId,
        event_type: params.eventType,
        resolved_tier: params.resolvedTier,
        customer_id: params.customerId ?? null,
        subscription_id: params.subscriptionId ?? null,
        user_id: params.userId ?? null,
      });
    } catch {
      // Non-fatal: in-memory set prevents immediate duplicate replay.
    }
  }
}

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { received: false, message: "Stripe webhook secret not configured." },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const sigHeader = req.headers.get("stripe-signature");

  if (!verifyStripeSignature(rawBody, sigHeader, secret)) {
    return NextResponse.json(
      { received: false, message: "Invalid or expired Stripe-Signature." },
      { status: 400 }
    );
  }

  let event: {
    id?: string;
    type?: string;
    data?: {
      object?: StripeWebhookObject;
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ received: false, message: "Malformed JSON payload." }, { status: 400 });
  }

  const eventId = event.id ?? "";
  if (await isEventAlreadyProcessed(eventId)) {
    return NextResponse.json({ received: true, duplicate: true, eventId });
  }

  const obj = event.data?.object ?? {};
  const meta = obj.metadata ?? {};
  const subMeta = obj.subscription_details?.metadata ?? {};
  const customerEmail = obj.customer_email || obj.customer_details?.email;
  const userId = meta.userId || subMeta.userId || obj.client_reference_id;

  let resolvedTier: TierId | null = null;
  let supabaseSynced = false;
  let billingStatus: string | undefined;
  let paymentFailed = false;

  switch (event.type) {
    case "checkout.session.completed": {
      resolvedTier =
        resolveTierId(meta.tierId) ??
        resolveTierId(subMeta.tierId) ??
        (typeof obj.amount_total === "number" ? AMOUNT_TO_TIER.get(obj.amount_total) ?? null : null);
      if (resolvedTier) {
        supabaseSynced = await syncTierToSupabase({
          userId,
          customerEmail,
          tier: resolvedTier,
          stripeCustomerId: obj.customer,
          stripeSubscriptionId: obj.subscription,
        });
      }
      billingStatus = "active";
      break;
    }

    case "customer.subscription.updated": {
      const inactive =
        obj.status === "canceled" ||
        obj.status === "unpaid" ||
        obj.status === "incomplete_expired";
      const isPastDue = obj.status === "past_due";

      if (inactive) {
        resolvedTier = "observer";
        billingStatus = obj.status;
        supabaseSynced = await syncTierToSupabase({
          userId,
          customerEmail,
          tier: "observer",
          stripeCustomerId: obj.customer,
          stripeSubscriptionId: obj.id,
        });
      } else {
        // Resolve strictly from metadata, lookup_key, or unit_amount; never silently downgrade to "pro".
        resolvedTier = resolveTierFromSubscription(obj);
        billingStatus = isPastDue ? "past_due" : obj.status ?? "active";
        if (resolvedTier) {
          supabaseSynced = await syncTierToSupabase({
            userId,
            customerEmail,
            tier: resolvedTier,
            stripeCustomerId: obj.customer,
            stripeSubscriptionId: obj.id,
          });
        }
        if (isPastDue) {
          try {
            await logAuditEvent({
              actorId: userId,
              actorEmail: customerEmail || "stripe-webhook@nurfinance.com",
              actionType: "RISK_BREACH",
              resourceType: "stripe_subscription",
              resourceId: obj.id,
              payload: {
                eventId,
                status: "past_due",
                resolvedTier,
                stripeCustomerId: obj.customer ?? null,
              },
            });
          } catch {
            // Non-fatal: webhook acknowledgment must still succeed.
          }
        }
      }
      break;
    }

    case "customer.subscription.deleted": {
      resolvedTier = "observer";
      billingStatus = "canceled";
      supabaseSynced = await syncTierToSupabase({
        userId,
        customerEmail,
        tier: "observer",
        stripeCustomerId: obj.customer,
        stripeSubscriptionId: obj.id,
      });
      break;
    }

    case "invoice.payment_failed": {
      paymentFailed = true;
      billingStatus = "payment_failed";
      resolvedTier = resolveTierId(subMeta.tierId) ?? resolveTierId(meta.tierId) ?? null;
      try {
        await logAuditEvent({
          actorId: userId,
          actorEmail: customerEmail || "stripe-webhook@nurfinance.com",
          actionType: "RISK_BREACH",
          resourceType: "stripe_invoice",
          resourceId: obj.id,
          payload: {
            eventId,
            stripeCustomerId: obj.customer ?? null,
            stripeSubscriptionId: obj.subscription ?? null,
            attemptCount: obj.attempt_count ?? null,
            nextPaymentAttempt: obj.next_payment_attempt ?? null,
          },
        });
      } catch {
        // Non-fatal: webhook acknowledgment must still succeed.
      }
      break;
    }

    default:
      break;
  }

  await markEventProcessed({
    eventId,
    eventType: event.type ?? "unknown",
    resolvedTier,
    customerId: obj.customer,
    subscriptionId: obj.subscription ?? obj.id,
    userId,
  });

  return NextResponse.json({
    received: true,
    eventId,
    eventType: event.type ?? "unknown",
    resolvedTier,
    supabaseSynced,
    ...(billingStatus ? { billingStatus } : {}),
    ...(paymentFailed ? { paymentFailed: true } : {}),
  });
}

