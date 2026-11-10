/**
 * NUR FINANCE — PRE-TRADE RISK & COMPLIANCE GUARD (§32 KWG / MiFID II)
 *
 * Enforces Master Bible Section 5.2 (5 Mandatory Institutional Principles):
 * 1. Single order cap: Dynamic Max Order <= 5% Account NAV
 * 2. Liquidity cap: Max Order <= 2% 20-day ADV
 * 3. Volatility circuit breaker: VIX > 30 automatically contracts limits by 50%
 * 4. Fat-finger protection: Limit price deviation >= 3% triggers warning/block
 */

import { getAlphaHyperparameters } from "@/lib/quant/alpha-vault";

export interface PreTradeRiskOrder {
  symbol: string;
  side: "BUY" | "SELL";
  type: string;
  quantity: number;
  price?: number;
  broker?: string;
}

export interface PreTradeRiskContext {
  accountNavUsd?: number;
  currentVix?: number;
  adv20Usd?: number;
}

export interface PreTradeValidationResult {
  allowed: boolean;
  reason?: string;
  dynamicMaxUsd: number;
  navSharePct: number;
  advSharePct: number;
  isVixBrakeActive: boolean;
  fatFingerDeviationPct?: number;
}

export function validatePreTradeRisk(
  order: PreTradeRiskOrder,
  estimatedPrice: number,
  ctx?: PreTradeRiskContext
): PreTradeValidationResult {
  const alphaCfg = getAlphaHyperparameters();
  const notional = order.quantity * estimatedPrice;
  const accountNav = ctx?.accountNavUsd ?? 1_000_000;
  const currentVix = ctx?.currentVix ?? 18;
  const adv20 = ctx?.adv20Usd ?? Math.max(1_000_000, estimatedPrice * 10_000_000);

  // 1. Dynamic NAV Calculation (e.g. 5% NAV)
  let dynamicMaxUsd = Math.max(10_000, accountNav * alphaCfg.maxNavOrderRiskPct);
  const isVixBrakeActive = currentVix > alphaCfg.vixCircuitBreakerThreshold;

  // 2. Volatility Circuit Breaker: 50% reduction when VIX > 30
  if (isVixBrakeActive) {
    dynamicMaxUsd = dynamicMaxUsd * alphaCfg.vixOrderSizeReductionFactor;
  }

  const navSharePct = Number(((notional / accountNav) * 100).toFixed(2));
  const advSharePct = Number(((notional / adv20) * 100).toFixed(2));

  // Quantity strictly positive
  if (order.quantity <= 0) {
    return {
      allowed: false,
      reason: "Emir miktarı pozitif olmalıdır.",
      dynamicMaxUsd,
      navSharePct: 0,
      advSharePct: 0,
      isVixBrakeActive,
    };
  }

  // 3. Liquidity ADV Check (Max 2% ADV)
  if (notional > adv20 * alphaCfg.maxAdvLiquidityPct) {
    return {
      allowed: false,
      reason: `Likidite Sınırı Aşıldı: Emir büyüklüğü ($${notional.toLocaleString()}), 20 günlük ADV'nin %${(alphaCfg.maxAdvLiquidityPct * 100).toFixed(0)} limitini ($${(adv20 * alphaCfg.maxAdvLiquidityPct).toLocaleString()}) aşıyor.`,
      dynamicMaxUsd,
      navSharePct,
      advSharePct,
      isVixBrakeActive,
    };
  }

  // 4. NAV / Volatility Limit Check
  if (notional > dynamicMaxUsd) {
    return {
      allowed: false,
      reason: `Order notional ($${notional.toLocaleString()}) exceeds dynamic NAV/volatility risk threshold ($${dynamicMaxUsd.toLocaleString()})${isVixBrakeActive ? " (VIX > 30 freni devrede)" : ""} (Risk Guard Sınırı: azami portföy limiti aşıldı).`,
      dynamicMaxUsd,
      navSharePct,
      advSharePct,
      isVixBrakeActive,
    };
  }

  // 5. Fat-Finger Limit Price Deviation Check (>= 3% from market reference)
  let fatFingerDev: number | undefined = undefined;
  if (order.price && estimatedPrice > 0 && (order.type === "LIMIT" || order.type === "ICEBERG")) {
    fatFingerDev = Number(((Math.abs(order.price - estimatedPrice) / estimatedPrice) * 100).toFixed(2));
    if (fatFingerDev > alphaCfg.fatFingerPriceDeviationPct * 100) {
      return {
        allowed: false,
        reason: `Fat-finger guard: Limit price ($${order.price}) deviates ${fatFingerDev}% from estimated market reference ($${estimatedPrice.toFixed(2)}) (Fat-Finger Koruması: azami izin %${(alphaCfg.fatFingerPriceDeviationPct * 100).toFixed(0)}).`,
        dynamicMaxUsd,
        navSharePct,
        advSharePct,
        isVixBrakeActive,
        fatFingerDeviationPct: fatFingerDev,
      };
    }
  }

  return {
    allowed: true,
    dynamicMaxUsd,
    navSharePct,
    advSharePct,
    isVixBrakeActive,
    fatFingerDeviationPct: fatFingerDev,
  };
}
