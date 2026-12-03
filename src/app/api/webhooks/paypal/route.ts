import { NextRequest, NextResponse } from "next/server";
import { syncSubscriberEntitlement } from "@/lib/billing/entitlementSync";

/**
 * PayPal REST API v2 Webhook Verification & Subscriber Activation.
 * Cryptographically verifies webhook signature via PayPal `/v1/notifications/verify-webhook-signature`.
 */
export async function POST(req: NextRequest) {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!clientId || !clientSecret || !webhookId) {
    return NextResponse.json({ error: "PayPal webhook credentials not configured" }, { status: 503 });
  }

  const rawBody = await req.text();
  let event: {
    event_type?: string;
    resource?: {
      id?: string;
      custom_id?: string;
      payer?: { email_address?: string };
      subscriber?: { email_address?: string };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid PayPal webhook JSON" }, { status: 400 });
  }

  const baseUrl =
    process.env.PAYPAL_ENV === "sandbox"
      ? "https://api-m.sandbox.paypal.com"
      : "https://api-m.paypal.com";
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`, "utf-8").toString("base64");
  const tokRes = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const tokData = (await tokRes.json()) as { access_token?: string };
  if (!tokRes.ok || !tokData.access_token) {
    return NextResponse.json({ error: "PayPal OAuth verification failed" }, { status: 502 });
  }

  const verifyRes = await fetch(`${baseUrl}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokData.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      auth_algo: req.headers.get("paypal-auth-algo"),
      cert_url: req.headers.get("paypal-cert-url"),
      transmission_id: req.headers.get("paypal-transmission-id"),
      transmission_sig: req.headers.get("paypal-transmission-sig"),
      transmission_time: req.headers.get("paypal-transmission-time"),
      webhook_id: webhookId,
      webhook_event: event,
    }),
  });
  const verifyData = (await verifyRes.json()) as { verification_status?: string };
  if (!verifyRes.ok || verifyData.verification_status !== "SUCCESS") {
    return NextResponse.json({ error: "Invalid PayPal webhook signature" }, { status: 401 });
  }

  const type = event.event_type || "";
  const [tierId = "pro", , userId = "", customEmail = ""] = (event.resource?.custom_id || "").split("|");
  const email =
    customEmail ||
    event.resource?.payer?.email_address ||
    event.resource?.subscriber?.email_address ||
    null;

  const activeEvents = new Set([
    "PAYMENT.CAPTURE.COMPLETED",
    "CHECKOUT.ORDER.APPROVED",
    "BILLING.SUBSCRIPTION.ACTIVATED",
  ]);
  const revokeEvents = new Set([
    "BILLING.SUBSCRIPTION.CANCELLED",
    "BILLING.SUBSCRIPTION.SUSPENDED",
    "PAYMENT.CAPTURE.REFUNDED",
  ]);

  if (activeEvents.has(type) || revokeEvents.has(type)) {
    const sync = await syncSubscriberEntitlement({
      userId: userId || null,
      email,
      tierId,
      provider: "paypal",
      externalSubscriptionId: event.resource?.id,
      active: activeEvents.has(type),
    });
    return NextResponse.json({ received: true, eventType: type, ...sync });
  }

  return NextResponse.json({ received: true, eventType: type, ignored: true });
}
