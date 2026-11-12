/**
 * Indicator Web Worker
 * Sprint 2, SS9.1 - Agir hesaplamalari ana thread'den ayristirmak icin Web Worker
 *
 * Ana thread fiyat verisi gonderir, worker hesaplanmis indikatorleri dondurur.
 * Desteklenen indikatorler: SMA, EMA, RSI, MACD, Bollinger, ATR, Stochastic,
 * OBV, VWAP, Williams %R, ADX. "batch" modu tek mesajda birden fazla indikatoru hesaplar.
 */
/// <reference lib="webworker" />
declare const self: DedicatedWorkerGlobalScope;
export {};

import {
  SMA,
  EMA,
  RSI,
  MACD,
  bollingerBands,
  ATR,
  stochastic,
  OBV,
  VWAP,
  williamsR,
  ADX,
} from "../lib/financial/functions";

/* ---------- Mesaj protokolu tipleri ---------- */

export type IndicatorType =
  | "sma"
  | "ema"
  | "rsi"
  | "macd"
  | "bollinger"
  | "atr"
  | "stochastic"
  | "obv"
  | "vwap"
  | "williams"
  | "adx"
  | "batch";

export interface IndicatorRequest {
  id: string;
  type: IndicatorType;
  data: {
    closes: number[];
    highs?: number[];
    lows?: number[];
    opens?: number[];
    volumes?: number[];
  };
  params?: Record<string, number>;
  /** batch modunda birden fazla indikatoru ayni anda hesaplar */
  batch?: Array<{ type: IndicatorType; params?: Record<string, number> }>;
}

export interface IndicatorResponse {
  id: string;
  type: string;
  result: unknown;
  error?: string;
}

/* ---------- Hesaplama motoru ---------- */

function computeIndicator(req: IndicatorRequest): unknown {
  const { closes, highs, lows, volumes } = req.data;
  const p = req.params ?? {};

  switch (req.type) {
    case "sma":
      return SMA(closes, p.period ?? 20);
    case "ema":
      return EMA(closes, p.period ?? 20);
    case "rsi":
      return RSI(closes, p.period ?? 14);
    case "macd":
      return MACD(closes, p.fast ?? 12, p.slow ?? 26, p.signal ?? 9);
    case "bollinger":
      return bollingerBands(closes, p.period ?? 20, p.stdDev ?? 2);
    case "atr":
      if (!highs || !lows) throw new Error("ATR icin highs ve lows gerekli");
      return ATR(highs, lows, closes, p.period ?? 14);
    case "stochastic":
      if (!highs || !lows) throw new Error("Stochastic icin highs ve lows gerekli");
      return stochastic(highs, lows, closes, p.kPeriod ?? 14, p.dPeriod ?? 3);
    case "obv":
      if (!volumes) throw new Error("OBV icin volumes gerekli");
      return OBV(closes, volumes);
    case "vwap":
      if (!highs || !lows || !volumes) throw new Error("VWAP icin highs, lows ve volumes gerekli");
      return VWAP(highs, lows, closes, volumes);
    case "williams":
      if (!highs || !lows) throw new Error("Williams %R icin highs ve lows gerekli");
      return williamsR(highs, lows, closes, p.period ?? 14);
    case "adx":
      if (!highs || !lows) throw new Error("ADX icin highs ve lows gerekli");
      return ADX(highs, lows, closes, p.period ?? 14);
    case "batch": {
      if (!req.batch) throw new Error("Batch modunda batch dizisi gerekli");
      return req.batch.map((sub) => {
        try {
          return {
            type: sub.type,
            result: computeIndicator({ ...req, type: sub.type, params: sub.params }),
          };
        } catch (e) {
          return {
            type: sub.type,
            result: null,
            error: e instanceof Error ? e.message : "Bilinmeyen hata",
          };
        }
      });
    }
    default:
      throw new Error(`Bilinmeyen indikatör tipi: ${req.type}`);
  }
}

/* ---------- Worker mesaj dinleyicisi ---------- */

self.addEventListener("message", (event: MessageEvent<IndicatorRequest>) => {
  const req = event.data;
  try {
    const result = computeIndicator(req);
    const response: IndicatorResponse = { id: req.id, type: req.type, result };
    self.postMessage(response);
  } catch (e) {
    const response: IndicatorResponse = {
      id: req.id,
      type: req.type,
      result: null,
      error: e instanceof Error ? e.message : "Worker hesaplama hatasi",
    };
    self.postMessage(response);
  }
});
