import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { BillingInterval, PricingZoneId, TierId } from "@/lib/config/tierCatalog";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export type PaymentProviderId =
  | "paddle"
  | "lemonsqueezy"
  | "iyzico"
  | "stripe"
  | "paypal"
  | "komoju"
  | "bank_wire";

export interface RegionalWireAccount {
  currency: "TRY" | "EUR" | "USD" | "JPY";
  label: string;
  bankName: string;
  accountDetail: string;
  routingOrSwift: string;
}

export function getActiveRegionalWireAccounts(): RegionalWireAccount[] {
  const accounts: RegionalWireAccount[] = [
    {
      currency: "TRY",
      label: "Türkiye İş Bankası A.Ş. (TR FAST / EFT / SWIFT)",
      bankName: "Türkiye İş Bankası A.Ş. (Samsun)",
      accountDetail: CORPORATE_BANK_WIRE_DETAILS.iban,
      routingOrSwift: CORPORATE_BANK_WIRE_DETAILS.swiftBic,
    },
  ];
  if (process.env.WISE_EUR_IBAN) {
    accounts.push({
      currency: "EUR",
      label: "Wise Business EUR (SEPA Local)",
      bankName: "Wise Europe SA",
      accountDetail: process.env.WISE_EUR_IBAN,
      routingOrSwift: process.env.WISE_EUR_BIC || "TRWIBEB1XXX",
    });
  }
  if (process.env.WISE_USD_ACCOUNT) {
    accounts.push({
      currency: "USD",
      label: "Wise Business USD (ACH / Wire Local)",
      bankName: "Wise US / Community Federal Savings Bank",
      accountDetail: process.env.WISE_USD_ACCOUNT,
      routingOrSwift: process.env.WISE_USD_ROUTING || "ACH Routing configured",
    });
  }
  if (process.env.WISE_JPY_ACCOUNT) {
    accounts.push({
      currency: "JPY",
      label: "Wise Business JPY (Japan Local Bank)",
      bankName: "GMO Aozora Net Bank / Wise JP",
      accountDetail: process.env.WISE_JPY_ACCOUNT,
      routingOrSwift: process.env.WISE_JPY_BRANCH || "Wise JP Branch",
    });
  }
  return accounts;
}

export const CORPORATE_BANK_WIRE_DETAILS = {
  beneficiary: LEGAL_ENTITY.legalName,
  bankName: "Türkiye İş Bankası A.Ş. (Samsun)",
  iban: "TR79 0006 4000 0017 3003 2008 40",
  ibanCompact: "TR790006400000173003200840",
  swiftBic: "ISBKTRISXXX",
  taxOffice: LEGAL_ENTITY.taxOffice,
  taxId: LEGAL_ENTITY.taxId,
  supportEmail: LEGAL_ENTITY.supportEmail,
} as const;

export interface PaymentProviderMeta {
  id: PaymentProviderId;
  name: string;
  badge: string;
  methods: string;
  bestFor: string;
  currencies: string;
  configured: boolean;
  envKeys: readonly string[];
}

export interface MultiRailCheckoutInput {
  provider: PaymentProviderId;
  tierId: TierId;
  tierName: string;
  interval: BillingInterval;
  zoneId: PricingZoneId;
  unitAmountCents: number;
  currency: string;
  origin: string;
  customerEmail?: string;
  userId?: string;
  fetchImpl?: typeof fetch;
}

export interface MultiRailCheckoutOutcome {
  ok: boolean;
  status: number;
  provider: PaymentProviderId;
  checkoutUrl?: string;
  sessionId?: string;
  checkoutUnavailable?: boolean;
  message: string;
}

export function getPaymentProviderCatalog(): PaymentProviderMeta[] {
  return [
    {
      id: "paddle",
      name: "Paddle",
      badge: "Global MoR · Auto VAT",
      methods: "Visa · Mastercard · Apple Pay · Google Pay · PayPal · SEPA",
      bestFor: "EU, US, UK, Japan & Global B2B (Merchant of Record — TR Ltd. Şti. native)",
      currencies: "EUR / USD / GBP / JPY",
      configured: Boolean(process.env.PADDLE_API_KEY),
      envKeys: ["PADDLE_API_KEY", "PADDLE_WEBHOOK_SECRET"],
    },
    {
      id: "lemonsqueezy",
      name: "Lemon Squeezy",
      badge: "Global SaaS · MoR",
      methods: "Apple Pay · Google Pay · PayPal · Credit/Debit Card",
      bestFor: "Fast global SaaS self-serve subscriptions (TR Ltd. Şti. native)",
      currencies: "EUR / USD",
      configured: Boolean(process.env.LEMONSQUEEZY_API_KEY && process.env.LEMONSQUEEZY_STORE_ID),
      envKeys: ["LEMONSQUEEZY_API_KEY", "LEMONSQUEEZY_STORE_ID", "LEMONSQUEEZY_WEBHOOK_SECRET"],
    },
    {
      id: "iyzico",
      name: "iyzico",
      badge: "Türkiye · 3D Secure",
      methods: "Troy · Visa · Mastercard · Taksit · 3D Secure",
      bestFor: "Türkiye içi TRY & yerli/yabancı kart tahsilatı (Samsun Ltd. Şti.)",
      currencies: "TRY / USD / EUR",
      configured: Boolean(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY),
      envKeys: ["IYZICO_API_KEY", "IYZICO_SECRET_KEY"],
    },
    {
      id: "stripe",
      name: "Stripe",
      badge: "Card · SEPA · Invoice",
      methods: "Visa · Mastercard · Apple Pay · SEPA · B2B Invoice",
      bestFor: "EU / US entity direct billing & B2B invoicing",
      currencies: "EUR / USD / CHF",
      configured: Boolean(process.env.STRIPE_SECRET_KEY),
      envKeys: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
    },
    {
      id: "paypal",
      name: "PayPal",
      badge: "Global Digital Wallet",
      methods: "PayPal Balance · PayPal Credit · Linked Cards (JP / US / EU)",
      bestFor: "Japan, US, EU & global digital wallet subscribers",
      currencies: "USD / EUR / JPY / GBP",
      configured: Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET),
      envKeys: ["PAYPAL_CLIENT_ID", "PAYPAL_CLIENT_SECRET", "PAYPAL_WEBHOOK_ID"],
    },
    {
      id: "komoju",
      name: "KOMOJU (Japan)",
      badge: "PayPay · Konbini · JCB",
      methods: "PayPay · Konbini (7-Eleven / Lawson) · LINE Pay · JCB · Visa/MC",
      bestFor: "Japan domestic digital wallets & convenience-store payments",
      currencies: "JPY / USD",
      configured: Boolean(process.env.KOMOJU_SECRET_KEY),
      envKeys: ["KOMOJU_SECRET_KEY", "KOMOJU_WEBHOOK_SECRET"],
    },
    {
      id: "bank_wire",
      name: "Bank Wire / Wise / SWIFT",
      badge: "LIVE NOW · Direct & Multi-FX",
      methods: "TR İş Bankası (FAST/EFT/SWIFT) + Wise EUR/USD/JPY Local Rails",
      bestFor: "Instant corporate & direct transfers (zero card fees)",
      currencies: "TRY / EUR / USD / JPY",
      configured: true,
      envKeys: [],
    },
  ];
}

function envSlotName(prefix: string, tierId: TierId, interval: BillingInterval): string {
  return `${prefix}_${tierId.toUpperCase()}_${interval.toUpperCase()}`;
}

/**
 * Constant-time Paddle Billing v2 webhook signature verification.
 * Header format: `ts=<unix_seconds>;h1=<64-hex-hmac-sha256>`
 */
export function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  webhookSecret: string | null | undefined
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const parts: Record<string, string> = {};
  for (const seg of signatureHeader.split(";")) {
    const eq = seg.indexOf("=");
    if (eq > 0) {
      parts[seg.slice(0, eq).trim()] = seg.slice(eq + 1).trim();
    }
  }
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1 || !/^[0-9a-f]{64}$/i.test(h1)) return false;

  const expected = createHmac("sha256", webhookSecret).update(`${ts}:${rawBody}`).digest();
  const provided = Buffer.from(h1, "hex");
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

/**
 * Constant-time Lemon Squeezy `X-Signature` HMAC-SHA256 verification.
 */
export function verifyLemonSqueezySignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  webhookSecret: string | null | undefined
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const hex = signatureHeader.trim();
  if (!/^[0-9a-f]{64}$/i.test(hex)) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest();
  const provided = Buffer.from(hex, "hex");
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

/**
 * Official iyzico IYZWSv2 HMAC-SHA256 Authorization header generator.
 */
export function buildIyzicoAuthHeader(
  apiKey: string,
  secretKey: string,
  uriPath: string,
  bodyStr: string,
  randomKey: string
): string {
  const signature = createHmac("sha256", secretKey)
    .update(`${randomKey}${uriPath}${bodyStr}`)
    .digest("hex");
  const authString = `apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`;
  return `IYZWSv2 ${Buffer.from(authString, "utf-8").toString("base64")}`;
}

export async function createPaddleCheckout(
  input: MultiRailCheckoutInput
): Promise<MultiRailCheckoutOutcome> {
  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      provider: "paddle",
      checkoutUnavailable: true,
      message: "Paddle checkout is not yet activated (configure PADDLE_API_KEY in Vercel Production).",
    };
  }

  const priceEnv = envSlotName("PADDLE_PRICE", input.tierId, input.interval);
  const priceId = process.env[priceEnv];
  if (!priceId) {
    return {
      ok: false,
      status: 503,
      provider: "paddle",
      checkoutUnavailable: true,
      message: `Paddle price ID missing for ${input.tierName} (${priceEnv}).`,
    };
  }

  const baseUrl =
    process.env.PADDLE_ENV === "sandbox" ? "https://sandbox-api.paddle.com" : "https://api.paddle.com";
  const doFetch = input.fetchImpl ?? fetch;

  const res = await doFetch(`${baseUrl}/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [{ price_id: priceId, quantity: 1 }],
      custom_data: {
        tierId: input.tierId,
        interval: input.interval,
        zoneId: input.zoneId,
        userId: input.userId ?? "",
        customerEmail: input.customerEmail ?? "",
      },
      checkout: {
        url: `${input.origin}/pricing`,
      },
    }),
  });

  const data = (await res.json()) as {
    data?: { id?: string; checkout?: { url?: string } };
    error?: { detail?: string };
  };
  const checkoutUrl = data?.data?.checkout?.url;
  if (!res.ok || !checkoutUrl) {
    return {
      ok: false,
      status: 502,
      provider: "paddle",
      message: data?.error?.detail || "Paddle transaction initialization failed.",
    };
  }

  return {
    ok: true,
    status: 200,
    provider: "paddle",
    sessionId: data.data?.id,
    checkoutUrl,
    message: `${input.tierName} Paddle checkout created.`,
  };
}

export async function createLemonSqueezyCheckout(
  input: MultiRailCheckoutInput
): Promise<MultiRailCheckoutOutcome> {
  const apiKey = process.env.LEMONSQUEEZY_API_KEY;
  const storeId = process.env.LEMONSQUEEZY_STORE_ID;
  if (!apiKey || !storeId) {
    return {
      ok: false,
      status: 503,
      provider: "lemonsqueezy",
      checkoutUnavailable: true,
      message: "Lemon Squeezy checkout is not yet activated (configure LEMONSQUEEZY_API_KEY & LEMONSQUEEZY_STORE_ID).",
    };
  }

  const variantEnv = envSlotName("LEMONSQUEEZY_VARIANT", input.tierId, input.interval);
  const variantId = process.env[variantEnv];
  if (!variantId) {
    return {
      ok: false,
      status: 503,
      provider: "lemonsqueezy",
      checkoutUnavailable: true,
      message: `Lemon Squeezy variant ID missing for ${input.tierName} (${variantEnv}).`,
    };
  }

  const doFetch = input.fetchImpl ?? fetch;
  const res = await doFetch("https://api.lemonsqueezy.com/v1/checkouts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: {
            email: input.customerEmail ?? undefined,
            custom: {
              tierId: input.tierId,
              interval: input.interval,
              zoneId: input.zoneId,
              userId: input.userId ?? "",
            },
          },
          product_options: {
            redirect_url: `${input.origin}/terminal?status=success`,
          },
        },
        relationships: {
          store: { data: { type: "stores", id: String(storeId) } },
          variant: { data: { type: "variants", id: String(variantId) } },
        },
      },
    }),
  });

  const data = (await res.json()) as {
    data?: { id?: string; attributes?: { url?: string } };
    errors?: Array<{ detail?: string }>;
  };
  const checkoutUrl = data?.data?.attributes?.url;
  if (!res.ok || !checkoutUrl) {
    return {
      ok: false,
      status: 502,
      provider: "lemonsqueezy",
      message: data?.errors?.[0]?.detail || "Lemon Squeezy checkout initialization failed.",
    };
  }

  return {
    ok: true,
    status: 200,
    provider: "lemonsqueezy",
    sessionId: data.data?.id,
    checkoutUrl,
    message: `${input.tierName} Lemon Squeezy checkout created.`,
  };
}

export async function createIyzicoCheckout(
  input: MultiRailCheckoutInput
): Promise<MultiRailCheckoutOutcome> {
  const apiKey = process.env.IYZICO_API_KEY;
  const secretKey = process.env.IYZICO_SECRET_KEY;
  if (!apiKey || !secretKey) {
    return {
      ok: false,
      status: 503,
      provider: "iyzico",
      checkoutUnavailable: true,
      message: "iyzico checkout is not yet activated (configure IYZICO_API_KEY & IYZICO_SECRET_KEY).",
    };
  }

  const baseUrl =
    process.env.IYZICO_ENV === "sandbox" ? "https://sandbox-api.iyzipay.com" : "https://api.iyzipay.com";
  const uriPath = "/payment/iyzipos/checkoutform/initialize/auth/ecom";
  const conversationId = `nur_${input.tierId}_${input.userId || "guest"}_${Date.now().toString(36)}`;
  const priceStr = (input.unitAmountCents / 100).toFixed(2);
  const iyziCurrency =
    input.currency.toUpperCase() === "TRY"
      ? "TRY"
      : input.currency.toUpperCase() === "EUR"
        ? "EUR"
        : "USD";

  const payload = {
    locale: "tr",
    conversationId,
    price: priceStr,
    paidPrice: priceStr,
    currency: iyziCurrency,
    basketId: `${input.tierId}:${input.interval}:${input.userId || "guest"}`,
    paymentGroup: "SUBSCRIPTION",
    callbackUrl: `${input.origin}/api/webhooks/iyzico`,
    buyer: {
      id: input.userId || `guest_${Date.now().toString(36)}`,
      name: "NUR Finance",
      surname: "Subscriber",
      email: input.customerEmail || "billing@nurfinance.com",
      identityNumber: "11111111111",
      registrationAddress: "Saitbey Mah. Rusen Sk. No:18 Ilkadim/Samsun",
      ip: "85.34.78.112",
      city: "Samsun",
      country: "Turkey",
    },
    shippingAddress: {
      contactName: "NUR Finance Subscriber",
      city: "Samsun",
      country: "Turkey",
      address: "Digital SaaS License Delivery",
    },
    billingAddress: {
      contactName: "NUR Finance Subscriber",
      city: "Samsun",
      country: "Turkey",
      address: "Digital SaaS License Delivery",
    },
    basketItems: [
      {
        id: `${input.tierId}_${input.interval}`,
        name: `NUR Finance — ${input.tierName} (${input.interval})`,
        category1: "SaaS Analytics Software",
        itemType: "VIRTUAL",
        price: priceStr,
      },
    ],
  };

  const bodyStr = JSON.stringify(payload);
  const randomKey = randomUUID().replace(/-/g, "");
  const authHeader = buildIyzicoAuthHeader(apiKey, secretKey, uriPath, bodyStr, randomKey);
  const doFetch = input.fetchImpl ?? fetch;

  const res = await doFetch(`${baseUrl}${uriPath}`, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "x-iyzi-rnd": randomKey,
      "Content-Type": "application/json",
    },
    body: bodyStr,
  });

  const data = (await res.json()) as {
    status?: string;
    token?: string;
    paymentPageUrl?: string;
    errorMessage?: string;
  };

  if (!res.ok || data.status !== "success" || !data.paymentPageUrl) {
    return {
      ok: false,
      status: 502,
      provider: "iyzico",
      message: data.errorMessage || "iyzico checkout initialization failed.",
    };
  }

  return {
    ok: true,
    status: 200,
    provider: "iyzico",
    sessionId: data.token,
    checkoutUrl: data.paymentPageUrl,
    message: `${input.tierName} iyzico 3D Secure checkout created.`,
  };
}

export async function createPayPalCheckout(
  input: MultiRailCheckoutInput
): Promise<MultiRailCheckoutOutcome> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return {
      ok: false,
      status: 503,
      provider: "paypal",
      checkoutUnavailable: true,
      message:
        "Direct PayPal checkout is not yet activated (configure PAYPAL_CLIENT_ID & PAYPAL_CLIENT_SECRET — or pay via PayPal inside Paddle / Lemon Squeezy).",
    };
  }

  const baseUrl =
    process.env.PAYPAL_ENV === "sandbox"
      ? "https://api-m.sandbox.paypal.com"
      : "https://api-m.paypal.com";
  const doFetch = input.fetchImpl ?? fetch;

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`, "utf-8").toString("base64");
  const tokRes = await doFetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const tokData = (await tokRes.json()) as { access_token?: string };
  if (!tokRes.ok || !tokData.access_token) {
    return {
      ok: false,
      status: 502,
      provider: "paypal",
      message: "PayPal OAuth2 token request failed.",
    };
  }

  const amountVal = (input.unitAmountCents / 100).toFixed(2);
  const currencyCode = input.currency.toUpperCase();
  const customId = `${input.tierId}|${input.interval}|${input.userId || ""}|${input.customerEmail || ""}`;

  const orderRes = await doFetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokData.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: customId.slice(0, 127),
          description: `NUR Finance — ${input.tierName} (${input.interval})`,
          amount: {
            currency_code: currencyCode,
            value: amountVal,
          },
        },
      ],
      application_context: {
        brand_name: "NUR Finance",
        return_url: `${input.origin}/terminal?status=success`,
        cancel_url: `${input.origin}/pricing?status=cancelled`,
      },
    }),
  });

  const orderData = (await orderRes.json()) as {
    id?: string;
    links?: Array<{ rel?: string; href?: string }>;
    message?: string;
  };
  const approveLink = orderData.links?.find((l) => l.rel === "approve")?.href;
  if (!orderRes.ok || !approveLink) {
    return {
      ok: false,
      status: 502,
      provider: "paypal",
      message: orderData.message || "PayPal order creation failed.",
    };
  }

  return {
    ok: true,
    status: 200,
    provider: "paypal",
    sessionId: orderData.id,
    checkoutUrl: approveLink,
    message: `${input.tierName} PayPal checkout created.`,
  };
}

export function verifyKomojuSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  webhookSecret: string | null | undefined
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const hex = signatureHeader.trim();
  if (!/^[0-9a-f]{64}$/i.test(hex)) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest();
  const provided = Buffer.from(hex, "hex");
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

export async function createKomojuCheckout(
  input: MultiRailCheckoutInput
): Promise<MultiRailCheckoutOutcome> {
  const secretKey = process.env.KOMOJU_SECRET_KEY;
  if (!secretKey) {
    return {
      ok: false,
      status: 503,
      provider: "komoju",
      checkoutUnavailable: true,
      message:
        "KOMOJU (Japan PayPay / Konbini / JCB) is not yet activated (configure KOMOJU_SECRET_KEY in Vercel Production).",
    };
  }

  const basicAuth = Buffer.from(`${secretKey}:`, "utf-8").toString("base64");
  const isJpy = input.currency.toUpperCase() === "JPY";
  const amount = isJpy ? Math.round(input.unitAmountCents / 100) : input.unitAmountCents;
  const doFetch = input.fetchImpl ?? fetch;

  const res = await doFetch("https://komoju.com/api/v1/sessions", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: isJpy ? "JPY" : input.currency.toUpperCase(),
      default_locale: "ja",
      return_url: `${input.origin}/terminal?status=success`,
      payment_types: isJpy ? ["paypay", "konbini", "credit_card", "bank_transfer"] : ["credit_card", "paypay"],
      metadata: {
        tierId: input.tierId,
        interval: input.interval,
        userId: input.userId ?? "",
        customerEmail: input.customerEmail ?? "",
      },
    }),
  });

  const data = (await res.json()) as {
    id?: string;
    session_url?: string;
    error?: { message?: string };
  };
  if (!res.ok || !data.session_url) {
    return {
      ok: false,
      status: 502,
      provider: "komoju",
      message: data?.error?.message || "KOMOJU Japan session creation failed.",
    };
  }

  return {
    ok: true,
    status: 200,
    provider: "komoju",
    sessionId: data.id,
    checkoutUrl: data.session_url,
    message: `${input.tierName} KOMOJU (PayPay / Konbini / JCB) checkout created.`,
  };
}

export interface BankWireInvoiceOutcome extends MultiRailCheckoutOutcome {
  referenceCode: string;
  wireDetails: typeof CORPORATE_BANK_WIRE_DETAILS;
  regionalAccounts: RegionalWireAccount[];
}

export function createBankWireInvoice(input: MultiRailCheckoutInput): BankWireInvoiceOutcome {
  const shortCode = randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const referenceCode = `NUR-${input.tierId.toUpperCase()}-${shortCode}`;
  return {
    ok: true,
    status: 200,
    provider: "bank_wire",
    sessionId: referenceCode,
    referenceCode,
    wireDetails: CORPORATE_BANK_WIRE_DETAILS,
    regionalAccounts: getActiveRegionalWireAccounts(),
    message: `Bank Wire / EFT / SWIFT invoice generated (Ref: ${referenceCode}). Transfer ${(input.unitAmountCents / 100).toFixed(2)} ${input.currency.toUpperCase()} with this reference code; access activates upon bank receipt confirmation.`,
  };
}
