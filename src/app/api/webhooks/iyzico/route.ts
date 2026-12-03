import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { buildIyzicoAuthHeader } from "@/lib/billing/multiRailProviders";
import { syncSubscriberEntitlement } from "@/lib/billing/entitlementSync";

/**
 * iyzico 3D Secure Checkout Form Callback Handler.
 * Never trusts client form data alone — always verifies `token` server-to-server
 * against iyzico `/payment/iyzipos/checkoutform/auth/ecom/detail`.
 */
export async function POST(req: NextRequest) {
  const apiKey = process.env.IYZICO_API_KEY;
  const secretKey = process.env.IYZICO_SECRET_KEY;
  if (!apiKey || !secretKey) {
    return NextResponse.json({ error: "iyzico credentials not configured" }, { status: 503 });
  }

  let token = "";
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const j = (await req.json()) as { token?: string };
    token = (j.token || "").trim();
  } else {
    const fd = await req.formData();
    token = String(fd.get("token") || "").trim();
  }

  if (!token) {
    return NextResponse.json({ error: "Missing iyzico callback token" }, { status: 400 });
  }

  const baseUrl =
    process.env.IYZICO_ENV === "sandbox" ? "https://sandbox-api.iyzipay.com" : "https://api.iyzipay.com";
  const uriPath = "/payment/iyzipos/checkoutform/auth/ecom/detail";
  const bodyStr = JSON.stringify({ locale: "tr", token });
  const randomKey = randomUUID().replace(/-/g, "");
  const authHeader = buildIyzicoAuthHeader(apiKey, secretKey, uriPath, bodyStr, randomKey);

  const verifyRes = await fetch(`${baseUrl}${uriPath}`, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "x-iyzi-rnd": randomKey,
      "Content-Type": "application/json",
    },
    body: bodyStr,
  });

  const detail = (await verifyRes.json()) as {
    status?: string;
    paymentStatus?: string;
    paymentId?: string;
    basketId?: string;
    buyerEmail?: string;
  };

  if (!verifyRes.ok || detail.status !== "success" || detail.paymentStatus !== "SUCCESS") {
    return NextResponse.redirect(new URL("/pricing?status=payment_failed", req.url), 303);
  }

  const [tierId = "pro", , rawUserId = ""] = (detail.basketId || "").split(":");
  await syncSubscriberEntitlement({
    userId: rawUserId && rawUserId !== "guest" ? rawUserId : null,
    email: detail.buyerEmail,
    tierId,
    provider: "iyzico",
    externalSubscriptionId: detail.paymentId,
    active: true,
  });

  return NextResponse.redirect(new URL("/terminal?status=success", req.url), 303);
}
