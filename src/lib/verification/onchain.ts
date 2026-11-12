/**
 * Server-side payment verification for NUR Finance SaaS & B2B billing.
 *
 * Aligned with NUR_FINANCE_MASTER.md v8.1:
 * - Only Stripe Checkout sessions / Invoices and B2B SEPA/wire invoice references are supported.
 * - Crypto wallet settlements (USDT, USDC, BTC, TRX) are permanently deprecated and rejected.
 * - Fail-closed safeguard: if STRIPE_SECRET_KEY is not configured, returns UNVERIFIABLE rather
 *   than auto-confirming payment.
 */

export type PaymentRailType = "stripe_session" | "b2b_invoice";

export type LegacyCryptoNetworkId =
  | "eth-usdt"
  | "polygon-usdc"
  | "arbitrum-usdc"
  | "tron-usdt"
  | "btc-native";

export interface VerifyPaymentParams {
  rail: PaymentRailType;
  referenceId: string;
  expectedMinEur?: number;
}

export type VerifyPaymentStatus =
  | "CONFIRMED"
  | "PENDING_PAYMENT"
  | "NOT_FOUND"
  | "AMOUNT_MISMATCH"
  | "INVALID_FORMAT"
  | "UNVERIFIABLE"
  | "DEPRECATED_CRYPTO_DISABLED";

export interface VerifyPaymentResult {
  ok: boolean;
  status: VerifyPaymentStatus;
  detail: string;
}

const STRIPE_SESSION_PATTERN = /^cs_(live|test)_[a-zA-Z0-9]{12,}$/;
const B2B_INVOICE_PATTERN = /^B2B-INV-\d{4}-\d{4,}$/;

export const DEPRECATED_CRYPTO_NETWORKS: readonly LegacyCryptoNetworkId[] = [
  "eth-usdt",
  "polygon-usdc",
  "arbitrum-usdc",
  "tron-usdt",
  "btc-native",
] as const;

export function isDeprecatedCryptoNetwork(value: unknown): value is LegacyCryptoNetworkId {
  return typeof value === "string" && DEPRECATED_CRYPTO_NETWORKS.includes(value as LegacyCryptoNetworkId);
}

async function verifyStripeCheckoutSession(
  sessionId: string,
  expectedMinEur?: number
): Promise<VerifyPaymentResult> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return {
      ok: false,
      status: "UNVERIFIABLE",
      detail: "STRIPE_SECRET_KEY tanımlı değil — otomatik ödeme doğrulaması yapılamıyor.",
    };
  }

  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${stripeKey}` },
    cache: "no-store",
  }).catch(() => null);

  if (!res) {
    return {
      ok: false,
      status: "UNVERIFIABLE",
      detail: "Stripe API erişilemedi — manuel doğrulama gerekli.",
    };
  }

  if (res.status === 404) {
    return { ok: false, status: "NOT_FOUND", detail: "Stripe oturumu bulunamadı." };
  }

  if (!res.ok) {
    return { ok: false, status: "UNVERIFIABLE", detail: "Stripe API isteği başarısız oldu." };
  }

  const session = (await res.json()) as {
    payment_status?: string;
    amount_total?: number | null;
  };

  if (session.payment_status !== "paid") {
    return {
      ok: false,
      status: "PENDING_PAYMENT",
      detail: `Stripe ödeme durumu henüz tamamlanmadı (${session.payment_status ?? "unpaid"}).`,
    };
  }

  if (typeof expectedMinEur === "number" && typeof session.amount_total === "number") {
    const paidEur = session.amount_total / 100;
    if (paidEur < expectedMinEur) {
      return {
        ok: false,
        status: "AMOUNT_MISMATCH",
        detail: `Ödenen tutar (€${paidEur}) beklenen minimumun (€${expectedMinEur}) altında.`,
      };
    }
  }

  return {
    ok: true,
    status: "CONFIRMED",
    detail: "Stripe SaaS ödemesi doğrulandı.",
  };
}

/**
 * Verifies a Stripe Checkout session or B2B invoice reference.
 * Fails closed to UNVERIFIABLE when live verification credentials are absent.
 */
export async function verifyPaymentReference(
  params: VerifyPaymentParams
): Promise<VerifyPaymentResult> {
  const ref = params.referenceId.trim();

  if (params.rail === "stripe_session") {
    if (!STRIPE_SESSION_PATTERN.test(ref)) {
      return {
        ok: false,
        status: "INVALID_FORMAT",
        detail: "Geçersiz Stripe Checkout oturum kimliği formatı.",
      };
    }
    return verifyStripeCheckoutSession(ref, params.expectedMinEur);
  }

  if (params.rail === "b2b_invoice") {
    if (!B2B_INVOICE_PATTERN.test(ref)) {
      return {
        ok: false,
        status: "INVALID_FORMAT",
        detail: "Geçersiz B2B fatura referans formatı (beklenen: B2B-INV-YYYY-NNNN).",
      };
    }
    return {
      ok: false,
      status: "UNVERIFIABLE",
      detail: "B2B SEPA/havale faturası otomatik onaylanmaz; muhasebe mutabakat kuyruğuna alındı.",
    };
  }

  return {
    ok: false,
    status: "INVALID_FORMAT",
    detail: "Desteklenmeyen ödeme kanalı.",
  };
}

/**
 * @deprecated Crypto wallet settlements (USDT/USDC/BTC) are permanently disabled.
 */
export async function verifyOnChainTransaction(_params: {
  networkId: string;
  txHash: string;
  expectedAddress?: string;
  expectedMinAmount?: number;
}): Promise<VerifyPaymentResult> {
  return {
    ok: false,
    status: "DEPRECATED_CRYPTO_DISABLED",
    detail:
      "Kripto cüzdan ödemeleri yasal uyum gereği kalıcı olarak devre dışı bırakılmıştır. Yalnızca Stripe EUR/USD SaaS ve B2B fatura doğrulaması desteklenir.",
  };
}
