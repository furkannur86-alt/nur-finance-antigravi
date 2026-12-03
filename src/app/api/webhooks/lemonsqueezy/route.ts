import { NextRequest, NextResponse } from "next/server";
import { verifyLemonSqueezySignature } from "@/lib/billing/multiRailProviders";
import { syncSubscriberEntitlement } from "@/lib/billing/entitlementSync";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-signature");
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

  if (!verifyLemonSqueezySignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid or missing Lemon Squeezy X-Signature" },
      { status: 401 }
    );
  }

  try {
    const payload = JSON.parse(rawBody) as {
      meta?: {
        event_name?: string;
        custom_data?: { tierId?: string; userId?: string };
      };
      data?: {
        id?: string;
        attributes?: {
          user_email?: string;
          status?: string;
        };
      };
    };

    const eventName = payload.meta?.event_name || "";
    const custom = payload.meta?.custom_data || {};
    const activeEvents = new Set([
      "order_created",
      "subscription_created",
      "subscription_updated",
      "subscription_resumed",
      "subscription_payment_success",
    ]);
    const revokeEvents = new Set([
      "subscription_cancelled",
      "subscription_expired",
      "order_refunded",
    ]);

    if (activeEvents.has(eventName) || revokeEvents.has(eventName)) {
      const status = (payload.data?.attributes?.status || "").toLowerCase();
      const active = activeEvents.has(eventName) && status !== "cancelled" && status !== "expired";
      const sync = await syncSubscriberEntitlement({
        userId: custom.userId,
        email: payload.data?.attributes?.user_email,
        tierId: custom.tierId || "pro",
        provider: "lemonsqueezy",
        externalSubscriptionId: payload.data?.id,
        active,
      });
      return NextResponse.json({ received: true, eventName, ...sync });
    }

    return NextResponse.json({ received: true, eventName, ignored: true });
  } catch {
    return NextResponse.json({ error: "Malformed Lemon Squeezy webhook JSON" }, { status: 400 });
  }
}
