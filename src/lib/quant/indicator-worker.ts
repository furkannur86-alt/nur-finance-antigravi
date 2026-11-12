/**
 * Indicator Worker - Ana Thread Wrapper
 * Sprint 2, SS9.1 - Web Worker uzerinden indikatör hesaplama arayuzu
 *
 * NurChart ve diger bilesenler bu modulu kullanir.
 * Worker lazy-init ile olusturulur, idle timeout ile sonlandirilir.
 */

/* ---------- Tip tanimlari ---------- */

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
  batch?: Array<{ type: IndicatorType; params?: Record<string, number> }>;
}

export interface IndicatorResponse {
  id: string;
  type: string;
  result: unknown;
  error?: string;
}

export interface PriceData {
  closes: number[];
  highs?: number[];
  lows?: number[];
  opens?: number[];
  volumes?: number[];
}

/* ---------- Worker yonetici ---------- */

let worker: Worker | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let requestId = 0;
const pending = new Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();

/** Worker idle suresi - 60 saniye aktivite yoksa sonlandir */
const IDLE_TIMEOUT_MS = 60_000;

function resetIdleTimer(): void {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    terminateWorker();
  }, IDLE_TIMEOUT_MS);
}

function getWorker(): Worker {
  if (worker) {
    resetIdleTimer();
    return worker;
  }
  worker = new Worker(new URL("../../workers/indicator.worker.ts", import.meta.url));
  worker.addEventListener("message", (event: MessageEvent<IndicatorResponse>) => {
    const { id, result, error } = event.data;
    const p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    if (error) {
      p.reject(new Error(error));
    } else {
      p.resolve(result);
    }
  });
  worker.addEventListener("error", (event) => {
    // Tüm bekleyen istekleri hata ile sonlandir
    for (const [id, p] of pending) {
      p.reject(new Error(event.message || "Worker hata"));
      pending.delete(id);
    }
  });
  resetIdleTimer();
  return worker;
}

/** Worker'i sonlandir ve kaynaklari temizle */
export function terminateWorker(): void {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  if (worker) {
    worker.terminate();
    worker = null;
  }
  // Bekleyen istekleri iptal et
  for (const [, p] of pending) {
    p.reject(new Error("Worker sonlandirildi"));
  }
  pending.clear();
}

/* ---------- Genel hesaplama fonksiyonu ---------- */

/**
 * Belirtilen indikatoru Web Worker uzerinden hesaplar.
 * Sonuc Promise olarak doner; worker otomatik olusturulur ve idle'da sonlanir.
 */
export function compute<T = unknown>(
  type: IndicatorType,
  data: PriceData,
  params?: Record<string, number>,
  batch?: Array<{ type: IndicatorType; params?: Record<string, number> }>
): Promise<T> {
  const id = `ind_${++requestId}_${Date.now()}`;
  const w = getWorker();

  return new Promise<T>((resolve, reject) => {
    pending.set(id, {
      resolve: resolve as (v: unknown) => void,
      reject,
    });
    const msg: IndicatorRequest = { id, type, data, params, batch };
    w.postMessage(msg);
  });
}

/* ---------- Kolaylik fonksiyonlari ---------- */

export function computeSMA(closes: number[], period = 20): Promise<number[]> {
  return compute<number[]>("sma", { closes }, { period });
}

export function computeEMA(closes: number[], period = 20): Promise<number[]> {
  return compute<number[]>("ema", { closes }, { period });
}

export function computeRSI(closes: number[], period = 14): Promise<number[]> {
  return compute<number[]>("rsi", { closes }, { period });
}

export function computeMACD(
  closes: number[],
  fast = 12,
  slow = 26,
  signal = 9
): Promise<{ macd: number[]; signal: number[]; histogram: number[] }> {
  return compute("macd", { closes }, { fast, slow, signal });
}

export function computeBollinger(
  closes: number[],
  period = 20,
  stdDev = 2
): Promise<{ upper: number[]; middle: number[]; lower: number[]; bandwidth: number[]; percentB: number[] }> {
  return compute("bollinger", { closes }, { period, stdDev });
}

export function computeATR(
  highs: number[],
  lows: number[],
  closes: number[],
  period = 14
): Promise<number[]> {
  return compute<number[]>("atr", { closes, highs, lows }, { period });
}

export function computeStochastic(
  highs: number[],
  lows: number[],
  closes: number[],
  kPeriod = 14,
  dPeriod = 3
): Promise<{ k: number[]; d: number[] }> {
  return compute("stochastic", { closes, highs, lows }, { kPeriod, dPeriod });
}

/**
 * Birden fazla indikatoru tek istekte hesaplar.
 * Ana thread-worker arasi round-trip sayisini azaltir.
 */
export function computeBatch(
  data: PriceData,
  indicators: Array<{ type: IndicatorType; params?: Record<string, number> }>
): Promise<Array<{ type: string; result: unknown; error?: string }>> {
  return compute("batch", data, undefined, indicators);
}
