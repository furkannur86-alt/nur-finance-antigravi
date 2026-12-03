import { NextRequest, NextResponse } from "next/server";
import { verifyPaddleSignature } from "@/lib/billing/multiRailProviders";
import { syncSubscriberEntitlement } from "@/lib/billing/entitlementSync";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("paddle-signature");
  const secret = process.env.PADDLE_WEBHOOK_SECRET;

  if (!verifyPaddleSignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid or missing Paddle webhook signature" },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      event_type?: string;
      data?: {
        id?: string;
        status?: string;
        custom_data?: { tierId?: string; userId?: string; customerEmail?: string };
        customer?: { email?: string };
      };
    };

    const type = event.event_type || "";
    const custom = event.data?.custom_data || {};
    const activeEvents = new Set([
      "transaction.completed",
      "subscription.activated",
      "subscription.updated",
      "subscription.resumed",
    ]);
    const revokeEvents = new Set([
      "subscription.canceled",
      "subscription.past_due",
      "transaction.payment_failed",
    ]);

    if (activeEvents.has(type) || revokeEvents.has(type)) {
      const active = activeEvents.has(type) && event.data?.status !== "canceled";
      const sync = await syncSubscriberEntitlement({
        userId: custom.userId,
        email: custom.customerEmail || event.data?.customer?.email,
        tierId: custom.tierId || "pro",
        provider: "paddle",
        externalSubscriptionId: event.data?.id,
        active,
      });
      return NextResponse.json({ received: true, eventType: type, ...sync });
    }

    return NextResponse.json({ received: true, eventType: type, ignored: true });
  } catch {
    return NextResponse.json({ error: "Malformed Paddle webhook JSON" }, { status: 400 });
  }
}
