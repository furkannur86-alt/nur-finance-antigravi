import { NextRequest, NextResponse } from "next/server";
import { verifyKomojuSignature } from "@/lib/billing/multiRailProviders";
import { syncSubscriberEntitlement } from "@/lib/billing/entitlementSync";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-komoju-signature");
  const secret = process.env.KOMOJU_WEBHOOK_SECRET;

  if (!verifyKomojuSignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid or missing KOMOJU webhook signature" },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      type?: string;
      data?: {
        id?: string;
        metadata?: { tierId?: string; userId?: string; customerEmail?: string };
        customer?: { email?: string };
      };
    };

    const type = event.type || "";
    const meta = event.data?.metadata || {};
    const activeEvents = new Set(["payment.captured", "payment.authorized"]);
    const revokeEvents = new Set(["payment.refunded", "payment.cancelled", "payment.expired"]);

    if (activeEvents.has(type) || revokeEvents.has(type)) {
      const sync = await syncSubscriberEntitlement({
        userId: meta.userId,
        email: meta.customerEmail || event.data?.customer?.email,
        tierId: meta.tierId || "pro",
        provider: "komoju",
        externalSubscriptionId: event.data?.id,
        active: activeEvents.has(type),
      });
      return NextResponse.json({ received: true, eventType: type, ...sync });
    }

    return NextResponse.json({ received: true, eventType: type, ignored: true });
  } catch {
    return NextResponse.json({ error: "Malformed KOMOJU webhook JSON" }, { status: 400 });
  }
}
