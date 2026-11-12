import { NextRequest, NextResponse } from "next/server";
import {
  isDeprecatedCryptoNetwork,
  verifyPaymentReference,
  type PaymentRailType,
} from "@/lib/verification/onchain";

const VALID_RAILS: readonly PaymentRailType[] = ["stripe_session", "b2b_invoice"];

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, status: "INVALID_FORMAT", detail: "Geçersiz istek gövdesi." },
      { status: 400 }
    );
  }

  const payload = body as Record<string, unknown>;

  if (isDeprecatedCryptoNetwork(payload.networkId) || typeof payload.txHash === "string") {
    return NextResponse.json(
      {
        ok: false,
        status: "DEPRECATED_CRYPTO_DISABLED",
        detail:
          "Kripto cüzdan ödemeleri kalıcı olarak kaldırılmıştır. Yalnızca Stripe EUR/USD SaaS ve B2B fatura ödemeleri desteklenir.",
      },
      { status: 410 }
    );
  }

  const { rail, referenceId, expectedMinEur } = payload;

  if (
    typeof rail !== "string" ||
    !VALID_RAILS.includes(rail as PaymentRailType) ||
    typeof referenceId !== "string"
  ) {
    return NextResponse.json(
      { ok: false, status: "INVALID_FORMAT", detail: "Eksik veya geçersiz ödeme doğrulama parametreleri." },
      { status: 400 }
    );
  }

  const result = await verifyPaymentReference({
    rail: rail as PaymentRailType,
    referenceId,
    expectedMinEur: typeof expectedMinEur === "number" ? expectedMinEur : undefined,
  });

  return NextResponse.json(result);
}
