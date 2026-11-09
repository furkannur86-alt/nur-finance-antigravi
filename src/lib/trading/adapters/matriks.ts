/**
 * NUR FINANCE — TURKISH BIST & VIOP MATRIKS IQ BRIDGE
 * Integrates with Matriks IQ REST API / FIX engine for Borsa Istanbul (BIST)
 */

export interface BISTOrderRequest {
  symbol: string;        // e.g. "THYAO", "ASELS", "GARAN", "F_XU030"
  side: "BUY" | "SELL";
  orderType: "LIMIT" | "MARKET";
  quantity: number;      // Lot size
  price?: number;        // TRY
  accountNo?: string;
}

export class MatriksAdapter {
  private endpoint: string;
  private apiKey: string;

  constructor() {
    this.endpoint = process.env.MATRIKS_API_URL || "http://localhost:8088/api";
    this.apiKey = process.env.MATRIKS_API_KEY || "";
  }

  async placeBISTOrder(req: BISTOrderRequest): Promise<{ success: boolean; orderId: string; status: string; detail?: string }> {
    const isMock = !process.env.MATRIKS_API_KEY;

    if (isMock) {
      return {
        success: true,
        orderId: `matriks-sim-${Date.now()}`,
        status: "FILLED",
        detail: `Simulated BIST Matriks IQ Execution: ${req.side} ${req.quantity} lot ${req.symbol} @ ${req.price || "Piyasa"} TRY`,
      };
    }

    try {
      const payload = {
        symbol: `${req.symbol}.E`,
        action: req.side === "BUY" ? "Alış" : "Satış",
        priceType: req.orderType === "MARKET" ? "Piyasa" : "Limit",
        price: req.price || 0,
        volume: req.quantity,
      };

      const res = await fetch(`${this.endpoint}/orders/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Matriks-Key": this.apiKey,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      return {
        success: res.ok,
        orderId: data?.orderId || `matriks-${Date.now()}`,
        status: data?.status || "NEW",
        detail: data?.message,
      };
    } catch (err: unknown) {
      return {
        success: false,
        orderId: "",
        status: "FAILED",
        detail: err instanceof Error ? err.message : "Matriks connection error",
      };
    }
  }
}

export const matriksAdapter = new MatriksAdapter();

