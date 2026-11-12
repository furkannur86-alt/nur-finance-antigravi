import { NextResponse } from "next/server";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import { logAuditEvent } from "@/lib/compliance/audit-logger";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/db/supabase";

export type CancellationType = "ordinary_end_of_period" | "extraordinary_immediate";

interface CancelRequestBody {
  email?: string;
  subscriptionId?: string;
  cancellationType?: CancellationType;
  reason?: string;
}

type StripeCancelStatus =
  | "stripe_cancel_at_period_end"
  | "stripe_cancelled_immediately"
  | "stripe_portal_ready"
  | "stripe_customer_not_found"
  | "pending_ops_verification";

const EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const RATE_LIMIT_MAX_ENTRIES = 500;
const RATE_LIMIT_BUCKETS = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = RATE_LIMIT_BUCKETS.get(clientIp);

  if (!existing || now >= existing.resetAt) {
    if (RATE_LIMIT_BUCKETS.size >= RATE_LIMIT_MAX_ENTRIES) {
      const oldest = RATE_LIMIT_BUCKETS.keys().next().value;
      if (oldest) RATE_LIMIT_BUCKETS.delete(oldest);
    }
    RATE_LIMIT_BUCKETS.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  existing.count += 1;
  if (existing.count > RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 254 || email.includes("..")) {
    return false;
  }
  if (!EMAIL_RE.test(email)) return false;
  const tld = email.slice(email.lastIndexOf(".") + 1);
  return tld.length >= 2;
}

function normalizeCancellationType(raw?: string): CancellationType {
  return raw === "extraordinary_immediate"
    ? "extraordinary_immediate"
    : "ordinary_end_of_period";
}

function stripeAuthHeaders(secretKey: string): Record<string, string> {
  return {
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };
}

/**
 * §312k BGB Statutory Subscription Cancellation Endpoint.
 * Accepts direct cancellation requests without login barriers, safely matches
 * Stripe customer records by email when STRIPE_SECRET_KEY is configured, supports
 * both ordinary period-end and extraordinary immediate termination, persists an
 * immutable audit record, and emits a verifiable Kündigungsbestätigung receipt.
 */
export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: "Too many cancellation requests. Please try again shortly.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSec) },
      }
    );
  }

  let body: CancelRequestBody;
  try {
    body = (await request.json()) as CancelRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return NextResponse.json(
      {
        error: "Please enter a valid email address associated with your subscription.",
        code: "INVALID_EMAIL",
      },
      { status: 400 }
    );
  }

  const requestedSubId = (body.subscriptionId ?? "").trim();
  const cancellationType = normalizeCancellationType(body.cancellationType);
  const sanitizedReason = body.reason?.trim().slice(0, 500) || undefined;
  const referenceId = `KND-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const submittedAtIso = new Date().toISOString();

  const stripeSecretKey = process.env.STRIPE_SECRET_KEY?.trim();
  let stripeStatus: StripeCancelStatus = "pending_ops_verification";
  let portalUrl: string | null = null;
  let verifiedSubscriptionId =
    requestedSubId || "Stripe Customer Record (matched by email)";

  if (stripeSecretKey) {
    try {
      const custRes = await fetch(
        `https://api.stripe.com/v1/customers?email=${encodeURIComponent(email)}&limit=1`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${stripeSecretKey}` },
        }
      );

      if (custRes.ok) {
        const custJson = (await custRes.json()) as {
          data?: Array<{ id?: string }>;
        };
        const customerId = custJson.data?.[0]?.id;

        if (!customerId) {
          stripeStatus = "stripe_customer_not_found";
        } else {
          // Verify any supplied subscriptionId belongs to this email's Stripe customer before modifying.
          const subsRes = await fetch(
            `https://api.stripe.com/v1/subscriptions?customer=${encodeURIComponent(
              customerId
            )}&status=active&limit=5`,
            {
              method: "GET",
              headers: { Authorization: `Bearer ${stripeSecretKey}` },
            }
          );

          let matchedSubId: string | null = null;
          if (subsRes.ok) {
            const subsJson = (await subsRes.json()) as {
              data?: Array<{ id?: string }>;
            };
            const activeSubs = subsJson.data ?? [];
            if (requestedSubId) {
              matchedSubId =
                activeSubs.find((s) => s.id === requestedSubId)?.id ?? null;
            } else {
              matchedSubId = activeSubs[0]?.id ?? null;
            }
          }

          if (matchedSubId && cancellationType === "ordinary_end_of_period") {
            const cancelParams = new URLSearchParams();
            cancelParams.set("cancel_at_period_end", "true");
            if (sanitizedReason) {
              cancelParams.set("cancellation_details[comment]", sanitizedReason);
            }

            const updateRes = await fetch(
              `https://api.stripe.com/v1/subscriptions/${encodeURIComponent(
                matchedSubId
              )}`,
              {
                method: "POST",
                headers: stripeAuthHeaders(stripeSecretKey),
                body: cancelParams.toString(),
              }
            );
            if (updateRes.ok) {
              verifiedSubscriptionId = matchedSubId;
              stripeStatus = "stripe_cancel_at_period_end";
            }
          } else if (matchedSubId && cancellationType === "extraordinary_immediate") {
            const deleteParams = new URLSearchParams();
            if (sanitizedReason) {
              deleteParams.set("cancellation_details[comment]", sanitizedReason);
            }

            const deleteRes = await fetch(
              `https://api.stripe.com/v1/subscriptions/${encodeURIComponent(
                matchedSubId
              )}`,
              {
                method: "DELETE",
                headers: stripeAuthHeaders(stripeSecretKey),
                ...(sanitizedReason ? { body: deleteParams.toString() } : {}),
              }
            );
            if (deleteRes.ok) {
              verifiedSubscriptionId = matchedSubId;
              stripeStatus = "stripe_cancelled_immediately";
            }
          }

          const subscriptionHandled =
            stripeStatus === "stripe_cancel_at_period_end" ||
            stripeStatus === "stripe_cancelled_immediately";

          if (!subscriptionHandled) {
            const portalParams = new URLSearchParams();
            portalParams.set("customer", customerId);
            portalParams.set(
              "return_url",
              `${LEGAL_ENTITY.canonicalOrigin}${LEGAL_ENTITY.cancellationPath}`
            );
            const portalRes = await fetch(
              "https://api.stripe.com/v1/billing_portal/sessions",
              {
                method: "POST",
                headers: stripeAuthHeaders(stripeSecretKey),
                body: portalParams.toString(),
              }
            );
            if (portalRes.ok) {
              const portalJson = (await portalRes.json()) as { url?: string };
              if (portalJson.url) {
                portalUrl = portalJson.url;
                stripeStatus = "stripe_portal_ready";
              }
            }
          }
        }
      }
    } catch {
      // Never block statutory §312k BGB cancellation receipt generation on transient gateway failures.
      stripeStatus = "pending_ops_verification";
    }
  }

  // Persist immutable WORM audit entry + cancellation record (best-effort, never blocks §312k receipt).
  try {
    await logAuditEvent({
      actorEmail: email,
      clientIp,
      userAgent: request.headers.get("user-agent") ?? undefined,
      actionType: "ORDER_CANCELLED",
      resourceType: "subscription_cancellation",
      resourceId: referenceId,
      payload: {
        subscriptionId: verifiedSubscriptionId,
        cancellationType,
        stripeStatus,
        hasPortalUrl: Boolean(portalUrl),
        reason: sanitizedReason ?? null,
        submittedAtIso,
      },
    });
  } catch {
    // Non-fatal: statutory receipt must still be returned.
  }

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = getSupabaseAdmin();
      await admin.from("cancellation_requests").insert({
        reference_id: referenceId,
        email,
        subscription_id: verifiedSubscriptionId,
        cancellation_type: cancellationType,
        reason: sanitizedReason ?? null,
        stripe_status: stripeStatus,
        portal_url: portalUrl,
        client_ip: clientIp,
        submitted_at: submittedAtIso,
      });
    } catch {
      // Non-fatal: statutory receipt must still be returned.
    }
  }

  return NextResponse.json(
    {
      receipt: {
        referenceId,
        email,
        subscriptionId: verifiedSubscriptionId,
        cancellationType,
        submittedAtIso,
        stripeStatus,
        portalUrl,
      },
      supportEmail: LEGAL_ENTITY.supportEmail,
    },
    { status: 200 }
  );
}

