/**
 * NUR FINANCE — OANDA v20 FX & COMMODITY ADAPTER
 * Connects to OANDA v20 REST API for Spot Forex and Precious Metals
 */

export interface OANDATradeRequest {
  instrument: string; // e.g. "EUR_USD", "USD_TRY", "XAU_USD"
  units: number;      // positive for long, negative for short
  type?: "MARKET" | "LIMIT" | "STOP";
  price?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
}

export interface OANDAAccountSummary {
  accountId: string;
  balance: number;
  unrealizedPL: number;
  nav: number;
  marginUsed: number;
  marginAvailable: number;
  currency: string;
}

export class OANDAAdapter {
  private apiToken: string;
  private accountId: string;
  private isPractice: boolean;

  constructor() {
    this.apiToken = process.env.OANDA_API_TOKEN || "";
    this.accountId = process.env.OANDA_ACCOUNT_ID || "";
    this.isPractice = process.env.OANDA_ENVIRONMENT !== "live";
  }

  private getBaseUrl(): string {
    return this.isPractice
      ? "https://api-fxpractice.oanda.com/v3"
      : "https://api-fxtrade.oanda.com/v3";
  }

  /**
   * Execute an FX / Commodity order
   */
  async placeOrder(req: OANDATradeRequest): Promise<{ success: boolean; tradeId: string; status: string; detail?: string }> {
    if (!this.apiToken || !this.accountId) {
      // High-speed simulation fallback for staging
      return {
        success: true,
        tradeId: `oanda-sim-${Date.now()}`,
        status: "FILLED",
        detail: `Simulated OANDA v20 execution: ${req.units > 0 ? "LONG" : "SHORT"} ${Math.abs(req.units)} units of ${req.instrument}`,
      };
    }

    try {
      const url = `${this.getBaseUrl()}/accounts/${this.accountId}/orders`;
      const body: any = {
        order: {
          units: String(req.units),
          instrument: req.instrument,
          timeInForce: "FOK",
          type: req.type || "MARKET",
          positionFill: "DEFAULT",
        },
      };

      if (req.price && req.type !== "MARKET") {
        body.order.price = String(req.price);
      }
      if (req.stopLossPrice) {
        body.order.stopLossOnFill = { price: String(req.stopLossPrice) };
      }
      if (req.takeProfitPrice) {
        body.order.takeProfitOnFill = { price: String(req.takeProfitPrice) };
      }

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiToken}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          tradeId: "",
          status: "REJECTED",
          detail: data?.errorMessage || "OANDA rejected order",
        };
      }

      const orderFill = data?.orderFillTransaction;
      return {
        success: true,
        tradeId: String(orderFill?.id || data?.orderCreateTransaction?.id || Date.now()),
        status: "FILLED",
        detail: `Filled @ ${orderFill?.price || "MKT"}`,
      };
    } catch (err: unknown) {
      return {
        success: false,
        tradeId: "",
        status: "FAILED",
        detail: err instanceof Error ? err.message : "Network error",
      };
    }
  }

  /**
   * Fetch current prices for an instrument pair
   */
  async fetchPricing(instruments: string[]): Promise<Record<string, { bid: number; ask: number; mid: number }>> {
    if (!this.apiToken || !this.accountId) {
      return {
        EUR_USD: { bid: 1.0845, ask: 1.0847, mid: 1.0846 },
        USD_TRY: { bid: 34.25, ask: 34.28, mid: 34.265 },
        XAU_USD: { bid: 2745.2, ask: 2745.8, mid: 2745.5 },
      };
    }

    try {
      const url = `${this.getBaseUrl()}/accounts/${this.accountId}/pricing?instruments=${instruments.join(",")}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${this.apiToken}` },
      });
      const data = await res.json();
      const result: Record<string, { bid: number; ask: number; mid: number }> = {};

      if (Array.isArray(data?.prices)) {
        for (const p of data.prices) {
          const bid = parseFloat(p.bids?.[0]?.price || "0");
          const ask = parseFloat(p.asks?.[0]?.price || "0");
          result[p.instrument] = { bid, ask, mid: (bid + ask) / 2 };
        }
      }
      return result;
    } catch {
      return {};
    }
  }
}

export const oandaAdapter = new OANDAAdapter();

