/**
 * NUR Finance — Payment & Settlement Rail Configuration (SSOT Aligned)
 *
 * Compliant with NUR_FINANCE_MASTER.md v8.1 (§0.4 & §1.1):
 * - Accepted rails: Stripe recurring EUR/USD SaaS subscriptions & B2B SEPA/wire invoices.
 * - Zero customer fund custody, zero crypto wallet settlement (USDT/USDC/BTC disabled),
 *   and zero client-side compute or mining.
 */

export type SettlementRailId = "stripe-eur-usd" | "b2b-sepa-invoice";

export interface SettlementRailConfig {
  id: SettlementRailId;
  label: string;
  currencies: readonly ("EUR" | "USD")[];
  custodyHeld: false;
  enabled: boolean;
}

export const CRYPTO_WALLET_SETTLEMENT_ENABLED = false as const;

export const ACCEPTED_SETTLEMENT_RAILS: readonly SettlementRailConfig[] = [
  {
    id: "stripe-eur-usd",
    label: "Stripe Recurring SaaS Billing",
    currencies: ["EUR", "USD"],
    custodyHeld: false,
    enabled: true,
  },
  {
    id: "b2b-sepa-invoice",
    label: "Enterprise B2B Invoice (SEPA / Wire)",
    currencies: ["EUR", "USD"],
    custodyHeld: false,
    enabled: true,
  },
] as const;

export function isDesktopApp(): boolean {
  if (typeof window === "undefined") return false;
  return navigator.userAgent.toLowerCase().includes("electron");
}
