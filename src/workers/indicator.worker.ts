/**
 * Dedicated Web Worker entry point for NUR Finance Quant & Chart Indicators.
 *
 * Isolated under `src/workers/` and importing ONLY pure calculation modules
 * (`@/lib/financial/functions` and `@/lib/quant/chart-indicators`) so Webpack
 * bundles the worker into a standalone chunk without self-referential circularity.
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
import {
  calculateATR,
  calculateBollingerBands,
  calculateEMA,
  calculateMACD,
  calculateOBV,
  calculateRSI,
  calculateSMA,
  calculateStochastic,
  calculateVWAP,
} from "@/lib/quant/chart-indicators";

const WORKER_QUANT_FUNCTIONS = {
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
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateATR,
  calculateVWAP,
  calculateOBV,
  calculateStochastic,
} as const;

type WorkerFnName = keyof typeof WORKER_QUANT_FUNCTIONS;

interface WorkerSinglePayload {
  id: number;
  kind: "single";
  fn: WorkerFnName;
  args: unknown[];
}

interface WorkerBatchPayload {
  id: number;
  kind: "batch";
  tasks: Array<{ key: string; fn: WorkerFnName; args: unknown[] }>;
}

type WorkerRequestPayload = WorkerSinglePayload | WorkerBatchPayload;

interface WorkerResponsePayload {
  id: number;
  ok: boolean;
  result?: unknown;
  error?: string;
}

function runWorkerFn(fn: WorkerFnName, args: unknown[]): unknown {
  const impl = WORKER_QUANT_FUNCTIONS[fn];
  if (!impl) {
    throw new Error(`Unknown quant function: ${String(fn)}`);
  }
  return (impl as (...params: unknown[]) => unknown)(...args);
}

self.onmessage = (event: MessageEvent<WorkerRequestPayload>) => {
  const payload = event.data;
  if (!payload || typeof payload.id !== "number") return;

  try {
    let result: unknown;
    if (payload.kind === "batch") {
      const output: Record<string, unknown> = {};
      for (const task of payload.tasks) {
        output[task.key] = runWorkerFn(task.fn, task.args);
      }
      result = output;
    } else {
      result = runWorkerFn(payload.fn, payload.args);
    }

    const response: WorkerResponsePayload = {
      id: payload.id,
      ok: true,
      result,
    };
    self.postMessage(response);
  } catch (err) {
    const response: WorkerResponsePayload = {
      id: payload.id,
      ok: false,
      error: err instanceof Error ? err.message : "Quant worker computation failed",
    };
    self.postMessage(response);
  }
};
