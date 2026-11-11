import { mean, stddev } from "@/lib/quant/metrics";

export interface OhlcvBar {
  /** Unix timestamp in seconds (UTCTimestamp for lightweight-charts) */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TimeValuePoint {
  time: number;
  value: number;
}

export interface MacdPoint {
  time: number;
  macd: number;
  signal: number;
  histogram: number;
}

export interface BollingerPoint {
  time: number;
  upper: number;
  middle: number;
  lower: number;
}

export interface StochasticPoint {
  time: number;
  k: number;
  d: number;
}

/**
 * Simple Moving Average aligned to bar timestamps.
 */
export function calculateSMA(bars: OhlcvBar[], period: number): TimeValuePoint[] {
  if (period <= 0 || bars.length < period) return [];
  const out: TimeValuePoint[] = [];
  let sum = 0;
  for (let i = 0; i < bars.length; i++) {
    sum += bars[i].close;
    if (i >= period) sum -= bars[i - period].close;
    if (i >= period - 1) {
      out.push({ time: bars[i].time, value: +(sum / period).toFixed(6) });
    }
  }
  return out;
}

/**
 * True Exponential Moving Average with smoothing factor k = 2 / (period + 1),
 * seeded with the initial SMA over `period` bars.
 */
export function calculateEMA(bars: OhlcvBar[], period: number): TimeValuePoint[] {
  if (period <= 0 || bars.length < period) return [];
  const k = 2 / (period + 1);
  let seedSum = 0;
  for (let i = 0; i < period; i++) seedSum += bars[i].close;
  let ema = seedSum / period;

  const out: TimeValuePoint[] = [{ time: bars[period - 1].time, value: +ema.toFixed(6) }];
  for (let i = period; i < bars.length; i++) {
    ema = bars[i].close * k + ema * (1 - k);
    out.push({ time: bars[i].time, value: +ema.toFixed(6) });
  }
  return out;
}

/**
 * Compute EMA directly on a generic time-value series (used internally by MACD signal line).
 */
export function calculateSeriesEMA(series: TimeValuePoint[], period: number): TimeValuePoint[] {
  if (period <= 0 || series.length < period) return [];
  const k = 2 / (period + 1);
  let seedSum = 0;
  for (let i = 0; i < period; i++) seedSum += series[i].value;
  let ema = seedSum / period;

  const out: TimeValuePoint[] = [{ time: series[period - 1].time, value: +ema.toFixed(6) }];
  for (let i = period; i < series.length; i++) {
    ema = series[i].value * k + ema * (1 - k);
    out.push({ time: series[i].time, value: +ema.toFixed(6) });
  }
  return out;
}

/**
 * Wilder's Relative Strength Index (RSI), standard 14-period smoothing.
 */
export function calculateRSI(bars: OhlcvBar[], period: number = 14): TimeValuePoint[] {
  if (period <= 0 || bars.length <= period) return [];

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const diff = bars[i].close - bars[i - 1].close;
    if (diff >= 0) gainSum += diff;
    else lossSum += Math.abs(diff);
  }

  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;

  const calcRsiVal = (g: number, l: number) => {
    if (l === 0) return g === 0 ? 50 : 100;
    const rs = g / l;
    return 100 - 100 / (1 + rs);
  };

  const out: TimeValuePoint[] = [
    { time: bars[period].time, value: +calcRsiVal(avgGain, avgLoss).toFixed(2) },
  ];

  for (let i = period + 1; i < bars.length; i++) {
    const diff = bars[i].close - bars[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out.push({
      time: bars[i].time,
      value: +calcRsiVal(avgGain, avgLoss).toFixed(2),
    });
  }

  return out;
}

/**
 * MACD (12, 26, 9) using true EMAs.
 */
export function calculateMACD(
  bars: OhlcvBar[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9,
): MacdPoint[] {
  const fast = calculateEMA(bars, fastPeriod);
  const slow = calculateEMA(bars, slowPeriod);
  if (fast.length === 0 || slow.length === 0) return [];

  const fastByTime = new Map<number, number>(fast.map((p) => [p.time, p.value]));
  const macdLine: TimeValuePoint[] = [];
  for (const s of slow) {
    const f = fastByTime.get(s.time);
    if (f !== undefined) {
      macdLine.push({ time: s.time, value: f - s.value });
    }
  }

  const signalSeries = calculateSeriesEMA(macdLine, signalPeriod);
  const signalByTime = new Map<number, number>(signalSeries.map((p) => [p.time, p.value]));

  const out: MacdPoint[] = [];
  for (const m of macdLine) {
    const sig = signalByTime.get(m.time);
    if (sig !== undefined) {
      out.push({
        time: m.time,
        macd: +m.value.toFixed(6),
        signal: +sig.toFixed(6),
        histogram: +(m.value - sig).toFixed(6),
      });
    }
  }
  return out;
}

/**
 * Bollinger Bands (20, 2.0) backed by reusable `mean` and population stddev.
 */
export function calculateBollingerBands(
  bars: OhlcvBar[],
  period: number = 20,
  mult: number = 2,
): BollingerPoint[] {
  if (period <= 1 || bars.length < period) return [];
  const out: BollingerPoint[] = [];
  for (let i = period - 1; i < bars.length; i++) {
    const slice = bars.slice(i - period + 1, i + 1).map((b) => b.close);
    const mid = mean(slice);
    const sd = stddev(slice, 0);
    out.push({
      time: bars[i].time,
      upper: +(mid + mult * sd).toFixed(6),
      middle: +mid.toFixed(6),
      lower: +(mid - mult * sd).toFixed(6),
    });
  }
  return out;
}

/**
 * Average True Range (ATR) with Wilder smoothing.
 */
export function calculateATR(bars: OhlcvBar[], period: number = 14): TimeValuePoint[] {
  if (period <= 0 || bars.length <= period) return [];
  const trueRanges: number[] = [];
  for (let i = 1; i < bars.length; i++) {
    const cur = bars[i];
    const prevClose = bars[i - 1].close;
    const tr = Math.max(
      cur.high - cur.low,
      Math.abs(cur.high - prevClose),
      Math.abs(cur.low - prevClose),
    );
    trueRanges.push(tr);
  }

  let atr = mean(trueRanges.slice(0, period));
  const out: TimeValuePoint[] = [{ time: bars[period].time, value: +atr.toFixed(6) }];
  for (let i = period; i < trueRanges.length; i++) {
    atr = (atr * (period - 1) + trueRanges[i]) / period;
    out.push({ time: bars[i + 1].time, value: +atr.toFixed(6) });
  }
  return out;
}

/**
 * Cumulative session Volume-Weighted Average Price (VWAP).
 */
export function calculateVWAP(bars: OhlcvBar[]): TimeValuePoint[] {
  let cumPV = 0;
  let cumVol = 0;
  const out: TimeValuePoint[] = [];
  for (const bar of bars) {
    const typical = (bar.high + bar.low + bar.close) / 3;
    const vol = Math.max(0, bar.volume);
    cumPV += typical * vol;
    cumVol += vol;
    out.push({
      time: bar.time,
      value: +(cumVol > 0 ? cumPV / cumVol : typical).toFixed(6),
    });
  }
  return out;
}

/**
 * On-Balance Volume (OBV).
 */
export function calculateOBV(bars: OhlcvBar[]): TimeValuePoint[] {
  if (bars.length === 0) return [];
  let obv = 0;
  const out: TimeValuePoint[] = [{ time: bars[0].time, value: 0 }];
  for (let i = 1; i < bars.length; i++) {
    if (bars[i].close > bars[i - 1].close) obv += bars[i].volume;
    else if (bars[i].close < bars[i - 1].close) obv -= bars[i].volume;
    out.push({ time: bars[i].time, value: obv });
  }
  return out;
}

/**
 * Slow Stochastic Oscillator (%K, %D).
 */
export function calculateStochastic(
  bars: OhlcvBar[],
  kPeriod: number = 14,
  dPeriod: number = 3,
): StochasticPoint[] {
  if (bars.length < kPeriod) return [];
  const rawK: TimeValuePoint[] = [];
  for (let i = kPeriod - 1; i < bars.length; i++) {
    const window = bars.slice(i - kPeriod + 1, i + 1);
    const highest = Math.max(...window.map((w) => w.high));
    const lowest = Math.min(...window.map((w) => w.low));
    const range = highest - lowest;
    const kVal = range === 0 ? 50 : ((bars[i].close - lowest) / range) * 100;
    rawK.push({ time: bars[i].time, value: +kVal.toFixed(2) });
  }

  const out: StochasticPoint[] = [];
  for (let i = dPeriod - 1; i < rawK.length; i++) {
    const dSlice = rawK.slice(i - dPeriod + 1, i + 1).map((p) => p.value);
    out.push({
      time: rawK[i].time,
      k: rawK[i].value,
      d: +mean(dSlice).toFixed(2),
    });
  }
  return out;
}

/**
 * Deduplicate and strictly sort bars ascending by timestamp so Canvas2D charting never throws.
 */
export function sanitizeOhlcvBars(bars: OhlcvBar[]): OhlcvBar[] {
  const byTime = new Map<number, OhlcvBar>();
  for (const bar of bars) {
    if (
      !Number.isFinite(bar.time) ||
      !Number.isFinite(bar.open) ||
      !Number.isFinite(bar.high) ||
      !Number.isFinite(bar.low) ||
      !Number.isFinite(bar.close)
    ) {
      continue;
    }
    const cleanOpen = bar.open;
    const cleanClose = bar.close;
    const cleanHigh = Math.max(bar.high, cleanOpen, cleanClose);
    const cleanLow = Math.min(bar.low, cleanOpen, cleanClose);
    byTime.set(Math.floor(bar.time), {
      time: Math.floor(bar.time),
      open: cleanOpen,
      high: cleanHigh,
      low: cleanLow,
      close: cleanClose,
      volume: Math.max(0, Number.isFinite(bar.volume) ? bar.volume : 0),
    });
  }
  return Array.from(byTime.values()).sort((a, b) => a.time - b.time);
}

