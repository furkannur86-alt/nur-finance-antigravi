/**
 * NUR FINANCE — ORDER PREPARATION SYSTEM (OPS) & PAPER SANDBOX GATEWAY (§32 KWG)
 *
 * Non-custodial Order Preparation System (OPS), Pre-Trade Risk Guard, FIX 4.4 ticket
 * serializer, and Paper Trading Sandbox.
 *
 * §32 KWG / MiFID II Compliance:
 *  - Server-side live broker/exchange order routing is strictly disabled.
 *  - Live exchange execution attempts without explicit Paper Sandbox or client-side
 *    FIX 4.4 ticket export are rejected with 403 Forbidden.
 */

import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import { serializeFixNewOrderSingle } from "./fix-protocol";
import {
  validatePreTradeRisk,
  PreTradeRiskContext,
  PreTradeValidationResult,
} from "./pre-trade-risk";

export { validatePreTradeRisk };
export type { PreTradeRiskContext, PreTradeValidationResult };

export type SupportedBroker = "ALPACA" | "BINANCE" | "IBKR" | "PAPER_SIMULATOR";
export type ExecutionMode = "PAPER_SANDBOX" | "FIX_TICKET_EXPORT" | "LIVE_EXCHANGE";

export interface UnifiedOrderRequest {
  broker: SupportedBroker;
  symbol: string;
  side: "BUY" | "SELL";
  type: "MARKET" | "LIMIT" | "STOP";
  quantity: number;
  price?: number;
  stopPrice?: number;
  timeInForce?: "GTC" | "IOC" | "DAY";
  clientOrderId?: string;
  executionMode?: ExecutionMode;
  clientSideFixExport?: boolean;
}

export interface UnifiedOrderResult {
  success: boolean;
  orderId: string;
  broker: SupportedBroker;
  symbol: string;
  side: "BUY" | "SELL";
  status: "FILLED" | "NEW" | "PARTIALLY_FILLED" | "REJECTED" | "CANCELLED";
  executedPrice: number;
  executedQuantity: number;
  feeEstimated: number;
  code?: string;
  fixTicket?: string;
  message?: string;
  timestamp: string;
}

export interface BrokerAccountSummary {
  broker: SupportedBroker;
  equityUsd: number;
  cashUsd: number;
  buyingPowerUsd: number;
  currency: string;
  status: "CONNECTED" | "PAPER_ONLY" | "UNCONFIGURED";
}

export function isNonSandboxExecutionAttempt(request: UnifiedOrderRequest): boolean {
  if (request.executionMode === "LIVE_EXCHANGE") {
    return true;
  }
  const broker = request.broker ?? "PAPER_SIMULATOR";
  if (broker !== "PAPER_SIMULATOR") {
    return request.executionMode !== "PAPER_SANDBOX" && request.executionMode !== "FIX_TICKET_EXPORT" && !request.clientSideFixExport;
  }
  return false;
}

// ─── OPS & PAPER SANDBOX EXECUTION ENGINE ──────────────────────────────────
export async function executeUnifiedOrder(
  request: UnifiedOrderRequest,
  ctx?: PreTradeRiskContext
): Promise<UnifiedOrderResult> {
  const now = new Date().toISOString();
  const broker = request.broker ?? "PAPER_SIMULATOR";
  const estimatedPrice = request.price ?? (request.symbol.includes("BTC") ? 68000 : 150);

  // 0. §32 KWG Non-Custodial Guard: Reject any live / non-sandbox broker routing
  if (isNonSandboxExecutionAttempt(request)) {
    return {
      success: false,
      orderId: `kwg-rej-${Date.now()}`,
      broker,
      symbol: request.symbol,
      side: request.side,
      status: "REJECTED",
      executedPrice: 0,
      executedQuantity: 0,
      feeEstimated: 0,
      code: "KWG_32_NON_CUSTODIAL_LOCK",
      message: `${LEGAL_ENTITY.tradingSandboxNotice} Use PAPER_SIMULATOR or client-side FIX 4.4 ticket export.`,
      timestamp: now,
    };
  }

  // 1. Dynamic Risk & Limits Check (NAV %5, ADV 2%, Volatility & Fat-Finger)
  const riskCheck = validatePreTradeRisk(request, estimatedPrice, ctx);
  if (!riskCheck.allowed) {
    return {
      success: false,
      orderId: `rej-${Date.now()}`,
      broker,
      symbol: request.symbol,
      side: request.side,
      status: "REJECTED",
      executedPrice: 0,
      executedQuantity: 0,
      feeEstimated: 0,
      message: riskCheck.reason,
      timestamp: now,
    };
  }

  // 2. Client-Side FIX 4.4 Ticket Preparation (OPS — Zero live order transmission)
  if (request.clientSideFixExport || request.executionMode === "FIX_TICKET_EXPORT") {
    const fixPayload = serializeFixNewOrderSingle({
      order: {
        broker,
        symbol: request.symbol,
        side: request.side,
        type: request.type,
        quantity: request.quantity,
        price: request.price,
      },
    });
    return {
      success: true,
      orderId: `ops-fix-${Date.now().toString(36)}`,
      broker,
      symbol: request.symbol,
      side: request.side,
      status: "NEW",
      executedPrice: estimatedPrice,
      executedQuantity: request.quantity,
      feeEstimated: 0,
      fixTicket: fixPayload.displayFix,
      message: "OPS FIX 4.4 ticket prepared for client-side export (No live order transmitted — §32 KWG).",
      timestamp: now,
    };
  }

  // 3. In-Memory Paper Trading Sandbox (Zero server-side .env broker API calls)
  const slippage = (Math.random() - 0.45) * 0.04;
  const executedPrice = Number((estimatedPrice + slippage).toFixed(2));
  const feeEstimated = Number((executedPrice * request.quantity * 0.0005).toFixed(2));

  return {
    success: true,
    orderId: `paper-${Date.now().toString(36)}`,
    broker,
    symbol: request.symbol,
    side: request.side,
    status: "FILLED",
    executedPrice,
    executedQuantity: request.quantity,
    feeEstimated,
    message: "Executed in NUR Paper Sandbox (§32 KWG Non-Custodial Simulation).",
    timestamp: now,
  };
}

// ─── SANDBOX ACCOUNT TELEMETRY ─────────────────────────────────────────────
export async function getUnifiedAccountSummaries(): Promise<BrokerAccountSummary[]> {
  return [
    {
      broker: "PAPER_SIMULATOR",
      equityUsd: 250_000.0,
      cashUsd: 184_250.0,
      buyingPowerUsd: 500_000.0,
      currency: "USD",
      status: "CONNECTED",
    },
    {
      broker: "ALPACA",
      equityUsd: 0,
      cashUsd: 0,
      buyingPowerUsd: 0,
      currency: "USD",
      status: "PAPER_ONLY",
    },
    {
      broker: "BINANCE",
      equityUsd: 0,
      cashUsd: 0,
      buyingPowerUsd: 0,
      currency: "USD",
      status: "PAPER_ONLY",
    },
    {
      broker: "IBKR",
      equityUsd: 0,
      cashUsd: 0,
      buyingPowerUsd: 0,
      currency: "USD",
      status: "UNCONFIGURED",
    },
  ];
}
