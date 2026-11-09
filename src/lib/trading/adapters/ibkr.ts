/**
 * NUR FINANCE — INTERACTIVE BROKERS (IBKR) GATEWAY ADAPTER
 * Connects to IBKR Client Portal REST API / TWS Gateway (port 5000 / 7496)
 * Supports Equities, FX, Options, and Sovereign Futures DMA routing.
 */

export interface IBKROrderRequest {
  conid?: number;
  symbol: string;
  secType?: "STK" | "OPT" | "FUT" | "CASH";
  side: "BUY" | "SELL";
  orderType: "MKT" | "LMT" | "STP";
  quantity: number;
  price?: number;
  tif?: "DAY" | "GTC" | "IOC";
}

export interface IBKRPosition {
  conid: number;
  symbol: string;
  position: number;
  mktPrice: number;
  mktValue: number;
  unrealizedPnl: number;
}

export interface IBKRAccountSummary {
  accountId: string;
  netLiquidation: number;
  totalCashValue: number;
  buyingPower: number;
  currency: string;
  status: "CONNECTED" | "DISCONNECTED";
}

export class IBKRAdapter {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.IBKR_GATEWAY_URL || "https://localhost:5000/v1/api";
  }

  /**
   * Ping IBKR gateway session
   */
  async checkSession(): Promise<boolean> {
    try {
      if (!process.env.IBKR_GATEWAY_URL) {
        return false;
      }
      const res = await fetch(`${this.baseUrl}/iserver/auth/status`, {
        headers: { "User-Agent": "NUR-Finance-DMA/2026" },
        cache: "no-store",
      });
      const data = await res.json();
      return !!data?.authenticated;
    } catch {
      return false;
    }
  }

  /**
   * Search contract ID (conid) by ticker symbol
   */
  async searchContract(symbol: string): Promise<number | null> {
    try {
      if (!process.env.IBKR_GATEWAY_URL) return 12345678; // Staging mock conid
      const res = await fetch(`${this.baseUrl}/iserver/secdef/search?symbol=${symbol}`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data[0].conid;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Transmits order to IBKR Client Portal
   */
  async placeOrder(req: IBKROrderRequest): Promise<{ success: boolean; orderId: string; status: string; detail?: string }> {
    const isMock = !process.env.IBKR_GATEWAY_URL;

    if (isMock) {
      return {
        success: true,
        orderId: `ibkr-sim-${Date.now()}`,
        status: "FILLED",
        detail: `Simulated IBKR DMA execution for ${req.quantity} ${req.symbol} @ $${req.price || "MKT"}`,
      };
    }

    try {
      const conid = req.conid || (await this.searchContract(req.symbol));
      if (!conid) {
        return { success: false, orderId: "", status: "REJECTED", detail: `Contract not found for ${req.symbol}` };
      }

      const payload = {
        orders: [
          {
            conid,
            secType: req.secType || "STK",
            cOID: `NUR-${Date.now()}`,
            orderType: req.orderType,
            listingExchange: "SMART",
            outsideRTH: false,
            side: req.side,
            ticker: req.symbol,
            tif: req.tif || "DAY",
            quantity: req.quantity,
            price: req.price,
          },
        ],
      };

      const res = await fetch(`${this.baseUrl}/iserver/account/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      const orderId = data?.[0]?.order_id || `ibkr-${Date.now()}`;
      const status = data?.[0]?.order_status || "SUBMITTED";

      return {
        success: true,
        orderId: String(orderId),
        status,
      };
    } catch (err: unknown) {
      return {
        success: false,
        orderId: "",
        status: "FAILED",
        detail: err instanceof Error ? err.message : "Network error",
      };
    }
  }
}

export const ibkrAdapter = new IBKRAdapter();

