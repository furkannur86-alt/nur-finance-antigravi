/**
 * NUR FINANCE — SMART ORDER ROUTER & ALGORITHMIC SLICING ENGINE
 * Implements:
 *  - TWAP (Time-Weighted Average Price) linear slicing
 *  - VWAP (Volume-Weighted Average Price) dynamic intraday curve schedule
 *  - Almgren-Chriss Optimal Execution Trajectory
 *  - Daily Loss Circuit Breaker
 */

export interface OrderSlice {
  sliceIndex: number;
  quantity: number;
  scheduledOffsetSeconds: number;
  targetPrice?: number;
}

export interface AlmgrenChrissParams {
  totalQuantity: number;
  timeHorizonMinutes: number;
  numSlices: number;
  volatility: number;          // Daily volatility (e.g. 0.02)
  riskAversionLambda?: number; // Higher = faster liquidation to avoid timing risk
  temporaryImpactEta?: number; // Temporary market impact parameter
  permanentImpactGamma?: number;// Permanent price drift parameter
}

export interface CircuitBreakerConfig {
  maxDailyDrawdownPct: number; // e.g. 0.05 for 5% max daily drawdown
  maxDailyLossUsd: number;     // e.g. 25,000 USD
  killSwitchEngaged: boolean;
}

export class SmartOrderRouter {
  private dailyLossTracker = 0;
  private circuitBreaker: CircuitBreakerConfig = {
    maxDailyDrawdownPct: 0.05,
    maxDailyLossUsd: 25_000,
    killSwitchEngaged: false,
  };

  /**
   * Generates TWAP (Time-Weighted Average Price) uniform slices
   */
  generateTWAPSlices(totalQuantity: number, durationMinutes: number, numSlices: number): OrderSlice[] {
    const n = Math.max(1, numSlices);
    const sliceQty = Math.floor(totalQuantity / n);
    const remainder = totalQuantity - sliceQty * n;
    const intervalSec = (durationMinutes * 60) / n;

    const slices: OrderSlice[] = [];
    for (let i = 0; i < n; i++) {
      slices.push({
        sliceIndex: i + 1,
        quantity: i === n - 1 ? sliceQty + remainder : sliceQty,
        scheduledOffsetSeconds: Math.round(i * intervalSec),
      });
    }
    return slices;
  }

  /**
   * Generates VWAP (Volume-Weighted Average Price) U-shaped intraday slices
   * Higher weights at market open and close (classic institutional profile)
   */
  generateVWAPSlices(totalQuantity: number, durationMinutes: number, numSlices: number): OrderSlice[] {
    const n = Math.max(1, numSlices);
    const intervalSec = (durationMinutes * 60) / n;

    // Standard institutional U-shaped volume curve: v(t) = a * (t - 0.5)^2 + b
    const rawWeights: number[] = [];
    for (let i = 0; i < n; i++) {
      const normalizedTime = (i + 0.5) / n; // 0 to 1
      const uShape = 4 * (normalizedTime - 0.5) ** 2 + 0.5;
      rawWeights.push(uShape);
    }
    const sumW = rawWeights.reduce((a, b) => a + b, 0);
    const normalizedWeights = rawWeights.map((w) => w / sumW);

    let allocated = 0;
    const slices: OrderSlice[] = [];

    for (let i = 0; i < n; i++) {
      let qty = Math.round(totalQuantity * normalizedWeights[i]);
      if (i === n - 1) {
        qty = totalQuantity - allocated;
      }
      allocated += qty;
      slices.push({
        sliceIndex: i + 1,
        quantity: Math.max(1, qty),
        scheduledOffsetSeconds: Math.round(i * intervalSec),
      });
    }
    return slices;
  }

  /**
   * Almgren-Chriss Optimal Execution Schedule
   * Solves: x_j = sinh(kappa * (T - t_j)) / sinh(kappa * T) * X
   * where kappa approx = sqrt(lambda * sigma^2 / eta)
   */
  generateAlmgrenChrissTrajectory(params: AlmgrenChrissParams): OrderSlice[] {
    const {
      totalQuantity,
      timeHorizonMinutes,
      numSlices,
      volatility,
      riskAversionLambda = 1e-5,
      temporaryImpactEta = 2.5e-6,
    } = params;

    const n = Math.max(1, numSlices);
    const T = timeHorizonMinutes * 60; // in seconds
    const dt = T / n;

    // Urgency parameter kappa
    const kappa = Math.sqrt(Math.max(1e-8, (riskAversionLambda * volatility * volatility) / temporaryImpactEta));
    const sinhKT = Math.sinh(Math.min(20, kappa * T));

    const holdings: number[] = [totalQuantity];
    for (let i = 1; i <= n; i++) {
      const t = i * dt;
      if (sinhKT === 0) {
        holdings.push(totalQuantity * (1 - t / T));
      } else {
        const remaining = (Math.sinh(Math.max(0, kappa * (T - t))) / sinhKT) * totalQuantity;
        holdings.push(Math.max(0, remaining));
      }
    }

    const slices: OrderSlice[] = [];
    let allocated = 0;

    for (let i = 0; i < n; i++) {
      let sliceQty = Math.round(holdings[i] - holdings[i + 1]);
      if (i === n - 1) {
        sliceQty = totalQuantity - allocated;
      }
      allocated += sliceQty;

      slices.push({
        sliceIndex: i + 1,
        quantity: Math.max(1, sliceQty),
        scheduledOffsetSeconds: Math.round(i * dt),
      });
    }

    return slices;
  }

  /**
   * Checks Circuit Breaker before order dispatch
   */
  checkCircuitBreaker(orderNotionalUsd: number): { allowed: boolean; reason?: string } {
    if (this.circuitBreaker.killSwitchEngaged) {
      return { allowed: false, reason: "Emergency Kill Switch is actively engaged. All trading halted." };
    }

    if (this.dailyLossTracker + orderNotionalUsd * 0.10 > this.circuitBreaker.maxDailyLossUsd) {
      return {
        allowed: false,
        reason: `Daily loss limit ($${this.circuitBreaker.maxDailyLossUsd.toLocaleString()}) warning. Sizing restricted.`,
      };
    }

    return { allowed: true };
  }

  /**
   * Engage or disengage Kill Switch
   */
  setKillSwitch(engaged: boolean) {
    this.circuitBreaker.killSwitchEngaged = engaged;
  }
}

export const smartOrderRouter = new SmartOrderRouter();
