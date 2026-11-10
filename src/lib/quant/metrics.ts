export function pctReturnsFromClose(closes: number[]): number[] {
  const r: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    r.push((closes[i] - closes[i - 1]) / closes[i - 1]);
  }
  return r;
}

export function logReturnsFromClose(closes: number[]): number[] {
  const r: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    r.push(Math.log(closes[i] / closes[i - 1]));
  }
  return r;
}

export function mean(xs: number[]): number {
  if (xs.length === 0) return 0;
  let s = 0;
  for (const x of xs) s += x;
  return s / xs.length;
}

export function stddev(xs: number[], ddof = 1): number {
  if (xs.length <= ddof) return 0;
  const m = mean(xs);
  let ss = 0;
  for (const x of xs) ss += (x - m) ** 2;
  return Math.sqrt(ss / (xs.length - ddof));
}

export function annualizedVol(dailyReturns: number[], tradingDays = 252): number {
  return stddev(dailyReturns) * Math.sqrt(tradingDays);
}

export function sharpe(dailyReturns: number[], riskFreeAnnual = 0, tradingDays = 252): number {
  const annRet = mean(dailyReturns) * tradingDays;
  const vol = annualizedVol(dailyReturns, tradingDays);
  return vol === 0 ? 0 : (annRet - riskFreeAnnual) / vol;
}

export function sortino(dailyReturns: number[], riskFreeAnnual = 0, tradingDays = 252): number {
  const annRet = mean(dailyReturns) * tradingDays;
  const downside = dailyReturns.filter((r) => r < 0);
  const downVol = downside.length > 1 ? stddev(downside) * Math.sqrt(tradingDays) : 0;
  return downVol === 0 ? 0 : (annRet - riskFreeAnnual) / downVol;
}

export function maxDrawdown(closes: number[]): number {
  if (closes.length === 0) return 0;
  let peak = closes[0];
  let mdd = 0;
  for (const c of closes) {
    if (c > peak) peak = c;
    const dd = (peak - c) / peak;
    if (dd > mdd) mdd = dd;
  }
  return mdd;
}

export function cagr(startValue: number, endValue: number, years: number): number {
  if (startValue <= 0 || years <= 0) return 0;
  return (endValue / startValue) ** (1 / years) - 1;
}

export function calmar(dailyCloses: number[], years: number): number {
  if (dailyCloses.length < 2 || years <= 0) return 0;
  const g = cagr(dailyCloses[0], dailyCloses[dailyCloses.length - 1], years);
  const mdd = maxDrawdown(dailyCloses);
  return mdd === 0 ? 0 : g / mdd;
}

export function totalReturn(closes: number[]): number {
  if (closes.length < 2) return 0;
  return (closes[closes.length - 1] - closes[0]) / closes[0];
}

export function winRate(returns: number[]): number {
  if (returns.length === 0) return 0;
  return returns.filter((r) => r > 0).length / returns.length;
}

export function linearRegressionSlope(ys: number[]): number {
  const n = ys.length;
  if (n < 2) return 0;
  let sx = 0, sy = 0, sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) {
    sx += i;
    sy += ys[i];
    sxy += i * ys[i];
    sxx += i * i;
  }
  const denom = n * sxx - sx * sx;
  return denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
}

export function covariance(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  const mx = mean(xs.slice(0, n));
  const my = mean(ys.slice(0, n));
  let s = 0;
  for (let i = 0; i < n; i++) s += (xs[i] - mx) * (ys[i] - my);
  return s / (n - 1);
}

export function beta(assetReturns: number[], benchmarkReturns: number[]): number {
  const v = stddev(benchmarkReturns) ** 2;
  return v === 0 ? 0 : covariance(assetReturns, benchmarkReturns) / v;
}

export function alpha(
  assetReturns: number[],
  benchmarkReturns: number[],
  riskFreeAnnual = 0,
  tradingDays = 252,
): number {
  const ra = mean(assetReturns) * tradingDays;
  const rb = mean(benchmarkReturns) * tradingDays;
  const b = beta(assetReturns, benchmarkReturns);
  return ra - (riskFreeAnnual + b * (rb - riskFreeAnnual));
}

export function simpleMovingAverage(closes: number[], period: number): number[] {
  if (period <= 0 || closes.length < period) return [];
  const result: number[] = [];
  let windowSum = 0;
  for (let i = 0; i < period; i++) windowSum += closes[i];
  result.push(windowSum / period);
  for (let i = period; i < closes.length; i++) {
    windowSum += closes[i] - closes[i - period];
    result.push(windowSum / period);
  }
  return result;
}

/**
 * Fisher-Pearson sample skewness (3rd standardized moment)
 * Positive = right-tail skew; Negative = left-tail crash risk
 */
export function skewness(xs: number[]): number {
  const n = xs.length;
  if (n < 3) return 0;
  const m = mean(xs);
  const s = stddev(xs);
  if (s === 0) return 0;
  let sumCubed = 0;
  for (let i = 0; i < n; i++) {
    sumCubed += ((xs[i] - m) / s) ** 3;
  }
  return (n / ((n - 1) * (n - 2))) * sumCubed;
}

/**
 * Pearson sample kurtosis (4th standardized moment)
 * Normal distribution = 3.0; Kurtosis > 3.0 indicates fat tails / leptokurtic shocks
 */
export function kurtosis(xs: number[]): number {
  const n = xs.length;
  if (n < 4) return 3.0;
  const m = mean(xs);
  const s = stddev(xs);
  if (s === 0) return 3.0;
  let sumFourth = 0;
  for (let i = 0; i < n; i++) {
    sumFourth += ((xs[i] - m) / s) ** 4;
  }
  return sumFourth / n;
}

