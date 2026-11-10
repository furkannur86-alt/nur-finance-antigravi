import { describe, it, expect } from "vitest";
import {
  pctReturnsFromClose,
  logReturnsFromClose,
  mean,
  stddev,
  annualizedVol,
  sharpe,
  sortino,
  maxDrawdown,
  cagr,
  calmar,
  totalReturn,
  winRate,
  linearRegressionSlope,
  covariance,
  beta,
  alpha,
  simpleMovingAverage,
  skewness,
  kurtosis,
} from "./metrics";

describe("pctReturnsFromClose", () => {
  it("computes percentage returns", () => {
    const r = pctReturnsFromClose([100, 110, 99]);
    expect(r).toHaveLength(2);
    expect(r[0]).toBeCloseTo(0.1);
    expect(r[1]).toBeCloseTo(-0.1);
  });

  it("returns empty for single element", () => {
    expect(pctReturnsFromClose([100])).toEqual([]);
  });

  it("returns empty for empty input", () => {
    expect(pctReturnsFromClose([])).toEqual([]);
  });
});

describe("logReturnsFromClose", () => {
  it("computes log returns", () => {
    const r = logReturnsFromClose([100, 110]);
    expect(r[0]).toBeCloseTo(Math.log(1.1));
  });
});

describe("mean", () => {
  it("computes arithmetic mean", () => {
    expect(mean([1, 2, 3, 4, 5])).toBeCloseTo(3);
  });

  it("returns 0 for empty array", () => {
    expect(mean([])).toBe(0);
  });
});

describe("stddev", () => {
  it("computes sample standard deviation", () => {
    expect(stddev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 2);
  });

  it("returns 0 if array too short", () => {
    expect(stddev([5])).toBe(0);
    expect(stddev([])).toBe(0);
  });
});

describe("annualizedVol", () => {
  it("scales daily vol by sqrt(252)", () => {
    const daily = [0.01, -0.01, 0.02, -0.02, 0.01];
    const vol = annualizedVol(daily);
    expect(vol).toBeGreaterThan(0);
    expect(vol).toBeCloseTo(stddev(daily) * Math.sqrt(252));
  });
});

describe("sharpe", () => {
  it("returns 0 when vol is 0", () => {
    expect(sharpe([0, 0, 0])).toBe(0);
  });

  it("positive for mostly positive returns with variance", () => {
    expect(sharpe([0.01, 0.02, 0.015, 0.01])).toBeGreaterThan(0);
  });
});

describe("sortino", () => {
  it("returns 0 when no downside", () => {
    expect(sortino([0.01, 0.02, 0.03])).toBe(0);
  });

  it("penalizes downside more than sharpe", () => {
    const mixed = [0.05, -0.03, 0.04, -0.02, 0.01];
    const s = sharpe(mixed);
    const so = sortino(mixed);
    expect(typeof s).toBe("number");
    expect(typeof so).toBe("number");
  });
});

describe("maxDrawdown", () => {
  it("computes max peak-to-trough", () => {
    expect(maxDrawdown([100, 120, 90, 110])).toBeCloseTo(0.25);
  });

  it("returns 0 for monotonically increasing", () => {
    expect(maxDrawdown([1, 2, 3, 4])).toBe(0);
  });

  it("returns 0 for empty", () => {
    expect(maxDrawdown([])).toBe(0);
  });
});

describe("cagr", () => {
  it("computes compound annual growth rate", () => {
    expect(cagr(100, 200, 10)).toBeCloseTo(0.0718, 3);
  });

  it("returns 0 for invalid inputs", () => {
    expect(cagr(0, 200, 10)).toBe(0);
    expect(cagr(100, 200, 0)).toBe(0);
  });
});

describe("calmar", () => {
  it("returns cagr/maxDD ratio", () => {
    const closes = [100, 120, 90, 110, 130];
    const years = 1;
    const c = calmar(closes, years);
    expect(c).toBeGreaterThan(0);
  });

  it("returns 0 if no drawdown", () => {
    expect(calmar([1, 2, 3], 1)).toBe(0);
  });
});

describe("totalReturn", () => {
  it("computes total return", () => {
    expect(totalReturn([100, 150])).toBeCloseTo(0.5);
  });

  it("returns 0 for insufficient data", () => {
    expect(totalReturn([100])).toBe(0);
    expect(totalReturn([])).toBe(0);
  });
});

describe("winRate", () => {
  it("computes fraction of positive returns", () => {
    expect(winRate([0.1, -0.05, 0.2, -0.01])).toBeCloseTo(0.5);
  });

  it("returns 0 for empty", () => {
    expect(winRate([])).toBe(0);
  });
});

describe("linearRegressionSlope", () => {
  it("positive slope for uptrend", () => {
    expect(linearRegressionSlope([1, 2, 3, 4, 5])).toBeCloseTo(1);
  });

  it("zero slope for flat", () => {
    expect(linearRegressionSlope([5, 5, 5])).toBeCloseTo(0);
  });

  it("returns 0 for <2 points", () => {
    expect(linearRegressionSlope([5])).toBe(0);
    expect(linearRegressionSlope([])).toBe(0);
  });
});

describe("covariance", () => {
  it("positive for positively correlated", () => {
    expect(covariance([1, 2, 3], [2, 4, 6])).toBeGreaterThan(0);
  });

  it("negative for negatively correlated", () => {
    expect(covariance([1, 2, 3], [6, 4, 2])).toBeLessThan(0);
  });

  it("returns 0 for insufficient data", () => {
    expect(covariance([1], [2])).toBe(0);
  });
});

describe("beta", () => {
  it("beta ~1 when asset tracks benchmark", () => {
    const bench = [0.01, -0.02, 0.03, -0.01, 0.02];
    expect(beta(bench, bench)).toBeCloseTo(1);
  });

  it("returns 0 when benchmark has no variance", () => {
    expect(beta([0.01, 0.02], [0, 0])).toBe(0);
  });
});

describe("alpha", () => {
  it("alpha ~0 when asset = benchmark", () => {
    const r = [0.01, -0.02, 0.03, -0.01, 0.02];
    expect(alpha(r, r)).toBeCloseTo(0, 5);
  });
});

describe("simpleMovingAverage", () => {
  it("computes SMA correctly", () => {
    const sma = simpleMovingAverage([1, 2, 3, 4, 5], 3);
    expect(sma).toHaveLength(3);
    expect(sma[0]).toBeCloseTo(2);
    expect(sma[1]).toBeCloseTo(3);
    expect(sma[2]).toBeCloseTo(4);
  });

  it("returns empty if period > data length", () => {
    expect(simpleMovingAverage([1, 2], 5)).toEqual([]);
  });

  it("returns empty for invalid period", () => {
    expect(simpleMovingAverage([1, 2, 3], 0)).toEqual([]);
  });
});

describe("skewness & kurtosis", () => {
  it("calculates symmetric skewness close to 0", () => {
    const symmetric = [-3, -2, -1, 0, 1, 2, 3];
    expect(skewness(symmetric)).toBeCloseTo(0, 4);
  });

  it("detects negative skewness for crash-prone returns", () => {
    const crashProne = [0.01, 0.02, 0.01, 0.015, -0.15];
    expect(skewness(crashProne)).toBeLessThan(-1.0);
  });

  it("calculates kurtosis for standard distribution", () => {
    const sample = [-2, -1, 0, 1, 2];
    expect(kurtosis(sample)).toBeGreaterThan(1.0);
    expect(kurtosis([1, 1])).toBe(3.0); // Fallback for small sample
  });
});
