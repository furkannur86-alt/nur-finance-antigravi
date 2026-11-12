/**
 * Client-side Quant & Technical Indicator Worker Bridge.
 *
 * Wraps the 30 pure mathematical functions from `@/lib/financial/functions`
 * and dispatches them to `src/workers/indicator.worker.ts` in browser sessions
 * while falling back cleanly to synchronous inline execution in SSR, Node, and Vitest.
 */

import {
  ADX,
  ATR,
  EMA,
  MACD,
  OBV,
  RSI,
  SMA,
  VWAP,
  beta,
  bollingerBands,
  calmarRatio,
  correlation,
  cumulativeReturns,
  expectedShortfall,
  fibonacciLevels,
  heikinAshi,
  ichimokuCloud,
  informationRatio,
  kellyFraction,
  logReturns,
  maxDrawdown,
  maxDrawdownDuration,
  positionSize,
  returns,
  sharpeRatio,
  sortinoRatio,
  stochastic,
  valueAtRisk,
  volatility,
  williamsR,
} from "@/lib/financial/functions";

export const QUANT_FUNCTIONS = {
  SMA,
  EMA,
  RSI,
  MACD,
  bollingerBands,
  ATR,
  stochastic,
  ADX,
  OBV,
  williamsR,
  VWAP,
  ichimokuCloud,
  fibonacciLevels,
  sharpeRatio,
  sortinoRatio,
  calmarRatio,
  informationRatio,
  beta,
  valueAtRisk,
  expectedShortfall,
  maxDrawdown,
  maxDrawdownDuration,
  volatility,
  correlation,
  kellyFraction,
  positionSize,
  returns,
  logReturns,
  cumulativeReturns,
  heikinAshi,
} as const;

export type QuantFunctionMap = typeof QUANT_FUNCTIONS;
export type QuantFunctionName = keyof QuantFunctionMap;
export type QuantArgs<K extends QuantFunctionName> = Parameters<QuantFunctionMap[K]>;
export type QuantResult<K extends QuantFunctionName> = ReturnType<QuantFunctionMap[K]>;

export interface QuantBatchTask<K extends QuantFunctionName = QuantFunctionName> {
  key: string;
  fn: K;
  args: QuantArgs<K>;
}

interface WorkerSinglePayload {
  id: number;
  kind: "single";
  fn: QuantFunctionName;
  args: unknown[];
}

interface WorkerBatchPayload {
  id: number;
  kind: "batch";
  tasks: Array<{ key: string; fn: QuantFunctionName; args: unknown[] }>;
}

type WorkerRequestPayload = WorkerSinglePayload | WorkerBatchPayload;

interface WorkerResponsePayload {
  id: number;
  ok: boolean;
  result?: unknown;
  error?: string;
}

/**
 * Executes any registered quant indicator or risk metric inline.
 */
export function executeQuantFunction<K extends QuantFunctionName>(
  fn: K,
  args: QuantArgs<K>,
): QuantResult<K> {
  const impl = QUANT_FUNCTIONS[fn];
  if (!impl) {
    throw new Error(`Unknown quant function: ${String(fn)}`);
  }
  return (impl as (...params: unknown[]) => QuantResult<K>)(...args);
}

function executeBatchInline(
  tasks: ReadonlyArray<{ key: string; fn: QuantFunctionName; args: unknown[] }>,
): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const task of tasks) {
    output[task.key] = executeQuantFunction(
      task.fn,
      task.args as QuantArgs<typeof task.fn>,
    );
  }
  return output;
}

interface PendingJob {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  timeoutId: ReturnType<typeof setTimeout>;
}

const DEFAULT_WORKER_TIMEOUT_MS = 15_000;
const WORKER_FAILURE_COOLDOWN_MS = 30_000;

let workerInstance: Worker | null = null;
let workerFailed = false;
let workerFailedAt = 0;
let nextRequestId = 1;
const pendingJobs = new Map<number, PendingJob>();

export function isIndicatorWorkerSupported(): boolean {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return false;
  }
  if (workerFailed && Date.now() - workerFailedAt >= WORKER_FAILURE_COOLDOWN_MS) {
    workerFailed = false;
    workerFailedAt = 0;
  }
  return !workerFailed;
}

function markWorkerFailed(): void {
  workerFailed = true;
  workerFailedAt = Date.now();
}

export function resetIndicatorWorkerFailure(): void {
  workerFailed = false;
  workerFailedAt = 0;
}

function rejectAllPending(reason: Error): void {
  for (const [id, job] of pendingJobs.entries()) {
    clearTimeout(job.timeoutId);
    job.reject(reason);
    pendingJobs.delete(id);
  }
}

function getOrCreateWorker(): Worker | null {
  if (!isIndicatorWorkerSupported()) return null;
  if (workerInstance) return workerInstance;

  try {
    const worker = new Worker(
      new URL("../../workers/indicator.worker.ts", import.meta.url),
      { type: "module", name: "nur-quant-indicator-worker" },
    );

    worker.addEventListener("message", (event: MessageEvent<WorkerResponsePayload>) => {
      const payload = event.data;
      if (!payload || typeof payload.id !== "number") return;
      const job = pendingJobs.get(payload.id);
      if (!job) return;

      clearTimeout(job.timeoutId);
      pendingJobs.delete(payload.id);

      if (payload.ok) {
        job.resolve(payload.result);
      } else {
        job.reject(new Error(payload.error || "Quant worker error"));
      }
    });

    worker.addEventListener("error", () => {
      markWorkerFailed();
      workerInstance = null;
      worker.terminate();
      rejectAllPending(new Error("Quant Web Worker crashed; falling back to inline mode"));
    });

    workerInstance = worker;
    return workerInstance;
  } catch {
    markWorkerFailed();
    return null;
  }
}

function dispatchToWorker<T>(
  buildPayload: (id: number) => WorkerRequestPayload,
  fallback: () => T,
  timeoutMs = DEFAULT_WORKER_TIMEOUT_MS,
): Promise<T> {
  const worker = getOrCreateWorker();
  if (!worker) {
    return Promise.resolve().then(fallback);
  }

  const id = nextRequestId++;
  return new Promise<T>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      pendingJobs.delete(id);
      resolve(fallback());
    }, timeoutMs);

    pendingJobs.set(id, {
      resolve: (val) => resolve(val as T),
      reject: () => {
        // Recover cleanly via inline execution if the worker errors mid-flight.
        try {
          resolve(fallback());
        } catch (err) {
          reject(err);
        }
      },
      timeoutId,
    });

    try {
      worker.postMessage(buildPayload(id));
    } catch {
      clearTimeout(timeoutId);
      pendingJobs.delete(id);
      markWorkerFailed();
      resolve(fallback());
    }
  });
}

/**
 * Computes a single quant indicator or risk metric off the main thread when
 * `Worker` is available, with automatic inline fallback in SSR/Node/tests.
 */
export function computeIndicator<K extends QuantFunctionName>(
  fn: K,
  ...args: QuantArgs<K>
): Promise<QuantResult<K>> {
  return dispatchToWorker<QuantResult<K>>(
    (id) => ({ id, kind: "single", fn, args }),
    () => executeQuantFunction(fn, args),
  );
}

/**
 * Computes multiple quant functions in one worker round-trip (or inline batch).
 */
export function computeIndicatorsBatch(
  tasks: ReadonlyArray<QuantBatchTask>,
): Promise<Record<string, unknown>> {
  if (tasks.length === 0) return Promise.resolve({});
  return dispatchToWorker<Record<string, unknown>>(
    (id) => ({
      id,
      kind: "batch",
      tasks: tasks.map((t) => ({ key: t.key, fn: t.fn, args: t.args })),
    }),
    () => executeBatchInline(tasks),
  );
}

/**
 * Terminates the active quant Web Worker and clears any pending promises.
 */
export function disposeIndicatorWorker(): void {
  if (workerInstance) {
    workerInstance.terminate();
    workerInstance = null;
  }
  resetIndicatorWorkerFailure();
  rejectAllPending(new Error("Quant indicator worker disposed"));
}

// Convenience typed wrappers for frequent chart & portfolio tasks
export const computeSMA = (data: number[], period: number) =>
  computeIndicator("SMA", data, period);

export const computeEMA = (data: number[], period: number) =>
  computeIndicator("EMA", data, period);

export const computeRSI = (data: number[], period = 14) =>
  computeIndicator("RSI", data, period);

export const computeMACD = (
  data: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
) => computeIndicator("MACD", data, fastPeriod, slowPeriod, signalPeriod);

export const computeBollingerBands = (
  data: number[],
  period = 20,
  stdDevMultiplier = 2,
) => computeIndicator("bollingerBands", data, period, stdDevMultiplier);

export const computeATR = (
  highs: number[],
  lows: number[],
  closes: number[],
  period = 14,
) => computeIndicator("ATR", highs, lows, closes, period);

export const computeVWAP = (
  highs: number[],
  lows: number[],
  closes: number[],
  volumes: number[],
) => computeIndicator("VWAP", highs, lows, closes, volumes);

export const computeOBV = (closes: number[], volumes: number[]) =>
  computeIndicator("OBV", closes, volumes);

export const computeSharpeRatio = (rets: number[], riskFreeRate = 0.02) =>
  computeIndicator("sharpeRatio", rets, riskFreeRate);

export const computeValueAtRisk = (rets: number[], confidence = 0.95) =>
  computeIndicator("valueAtRisk", rets, confidence);
