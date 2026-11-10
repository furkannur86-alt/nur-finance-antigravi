import { NextRequest, NextResponse } from "next/server";
import { runStrategy, STRATEGIES } from "@/lib/strategies";
import { fetchHistory } from "@/lib/market/yahoo-finance";
import { fetchEODHDHistory } from "@/lib/market/eodhd";
import { generatePriceHistory } from "@/lib/data/mockMarketData";
import { getStoredHistory } from "@/lib/db/ingest";
import { isSupabaseAdminConfigured } from "@/lib/db/supabase";
import { simulateMonteCarlo } from "@/lib/quant/monte-carlo";
import { pctReturnsFromClose, mean, stddev, skewness, kurtosis } from "@/lib/quant/metrics";
import {
  calculateDeflatedSharpe,
  applyInstitutionalFrictions,
  generateCpcvSplits,
} from "@/lib/quant/backtest-guard";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const symbol = searchParams.get("symbol") || "AAPL";
    const strategyId = searchParams.get("strategy") || "sma_crossover";
    const range = searchParams.get("range") || "1y";
    const exchange = searchParams.get("exchange");

    const config = STRATEGIES.find((s) => s.id === strategyId);
    if (!config) {
      return NextResponse.json(
        { error: "Unknown strategy", available: STRATEGIES.map((s) => s.id) },
        { status: 400 },
      );
    }

    const params: Record<string, number> = {};
    for (const [key, meta] of Object.entries(config.params)) {
      const val = searchParams.get(key);
      params[key] = val ? parseFloat(val) : meta.default;
    }

    let closes: number[] = [];
    let highs: number[] = [];
    let lows: number[] = [];
    let volumes: number[] = [];
    let source = "live";

    // Try stored historical data first (Supabase)
    if (isSupabaseAdminConfigured()) {
      const ex = exchange || "US";
      const days = range === "6mo" ? 180 : range === "2y" ? 730 : range === "5y" ? 1825 : range === "10y" ? 3650 : range === "max" ? 12000 : 365;
      const from = new Date(Date.now() - days * 86400000).toISOString().split("T")[0];
      const stored = await getStoredHistory(symbol, ex, from);
      if (stored.length > 0) {
        closes = stored.map((b) => b.close);
        highs = stored.map((b) => b.high);
        lows = stored.map((b) => b.low);
        volumes = stored.map((b) => b.volume);
        source = "database";
      }
    }

    if (exchange && closes.length === 0) {
      const eodhSymbol = `${symbol}.${exchange}`;
      const days = range === "6mo" ? 180 : range === "2y" ? 730 : 365;
      const from = new Date(Date.now() - days * 86400000).toISOString().split("T")[0];
      const bars = await fetchEODHDHistory(eodhSymbol, from);
      if (bars.length > 0) {
        closes = bars.map((b) => b.close);
        highs = bars.map((b) => b.high);
        lows = bars.map((b) => b.low);
        volumes = bars.map((b) => b.volume);
        source = "eodhd";
      }
    }

    if (closes.length === 0) {
      const bars = await fetchHistory(symbol, range);
      if (bars.length > 0) {
        const valid = bars.filter((b) => b.close > 0);
        closes = valid.map((b) => b.close);
        highs = valid.map((b) => b.high);
        lows = valid.map((b) => b.low);
        volumes = valid.map((b) => b.volume);
        source = "yahoo";
      }
    }

    if (closes.length === 0) {
      source = "mock";
      const baseMap: Record<string, number> = {
        AAPL: 198, MSFT: 425, GOOGL: 176, NVDA: 875, TSLA: 248,
      };
      const days = range === "6mo" ? 180 : range === "2y" ? 500 : 365;
      const mock = generatePriceHistory(symbol, days, baseMap[symbol] || 100);
      closes = mock.map((d) => d.value);
      highs = mock.map((d) => d.value * 1.01);
      lows = mock.map((d) => d.value * 0.99);
      volumes = mock.map(() => Math.floor(Math.random() * 10_000_000));
    }

    if (closes.length < 30) {
      return NextResponse.json({ error: "Not enough data for backtest" }, { status: 400 });
    }

    const result = runStrategy(strategyId, closes, highs, lows, volumes, params, symbol);
    const buyHoldReturn = Math.round(((closes[closes.length - 1] - closes[0]) / closes[0]) * 10000) / 100;

    // Section 4.6: López de Prado (2018) Deflated Sharpe Ratio & Overfitting Guard
    const strategyReturns = pctReturnsFromClose(result.equity);
    const skew = Number(skewness(strategyReturns).toFixed(3));
    const kurt = Number(kurtosis(strategyReturns).toFixed(3));
    const sampleYears = Math.max(0.2, closes.length / 252);
    const testedTrials = Math.max(1, parseInt(searchParams.get("trials") || "20", 10));

    const dsrAudit = calculateDeflatedSharpe({
      annualizedReturn: result.totalReturn / 100 / sampleYears,
      annualizedVol: Math.max(0.01, stddev(strategyReturns) * Math.sqrt(252)),
      sharpeRatio: result.sharpeRatio,
      skewness: skew,
      kurtosis: kurt,
      sampleLengthYears: sampleYears,
      numTrialsTested: testedTrials,
    });

    // Section 4.6.4: Institutional Transaction Cost & Market Impact Deduction
    const turnoverRatio = (result.trades || 10) / Math.max(1, closes.length / 21);
    const frictionAudit = applyInstitutionalFrictions(result.totalReturn / 100, turnoverRatio);

    // Section 4.6.1: Combinatorial Purged Cross-Validation (CPCV) Splitting
    const cpcvSplits = generateCpcvSplits(closes.length, 5, 2, 12);

    // Run Monte Carlo high-capacity stochastic projection forward
    const dailyReturns = pctReturnsFromClose(closes);
    const annDrift = mean(dailyReturns) * 252;
    const annVol = Math.max(0.05, stddev(dailyReturns) * Math.sqrt(252));
    const lastPrice = closes[closes.length - 1];

    const useAntithetic = searchParams.get("antithetic") !== "false"; // Default to true for institutional variance reduction
    const useSobol = searchParams.get("sobol") === "true";
    const enableGARCH = searchParams.get("garch") === "true";
    const mcPaths = Math.min(50000, Math.max(500, parseInt(searchParams.get("paths") || "5000", 10)));

    const mcResult = simulateMonteCarlo({
      initialPrice: lastPrice,
      mu: annDrift,
      sigma: annVol,
      timeHorizonDays: 252,
      numPaths: mcPaths,
      enableJumpDiffusion: true,
      jumpIntensity: 2.0,
      jumpMean: -0.06,
      jumpStdDev: 0.12,
      enableGARCH,
      useAntitheticVariates: useAntithetic,
      useQuasiSobol: useSobol,
      ruinThreshold: lastPrice * 0.70, // 30% catastrophic drawdown
    });

    return NextResponse.json({
      source,
      result,
      benchmark: { strategy: "Buy & Hold", totalReturn: buyHoldReturn },
      strategyInfo: { id: config.id, name: config.name, category: config.category, description: config.description },
      dsrAudit,
      frictionAudit: {
        rawGrossReturn: result.totalReturn,
        netReturnPct: Number((frictionAudit.netReturn * 100).toFixed(2)),
        totalCostBps: frictionAudit.totalCostBps,
        frictionImpactPct: frictionAudit.frictionImpactPct,
      },
      cpcvAudit: {
        totalSplits: cpcvSplits.length,
        embargoDays: 12,
        groupCount: 5,
        testGroupCount: 2,
      },
      monteCarlo: {
        lastPrice,
        engineConfig: {
          paths: mcPaths,
          antithetic: useAntithetic,
          sobol: useSobol,
          garch: enableGARCH,
        },
        var95: Number(mcResult.var95.toFixed(2)),
        var99: Number(mcResult.var99.toFixed(2)),
        cvar95: Number(mcResult.cvar95.toFixed(2)),
        cvar99: Number(mcResult.cvar99.toFixed(2)),
        ruinProbability: Number((mcResult.ruinProbability * 100).toFixed(1)),
        expectedReturnAnnual: Number((mcResult.expectedReturnAnnual * 100).toFixed(2)),
        meanTerminalPrice: Number(mcResult.meanTerminalPrice.toFixed(2)),
        medianTerminalPrice: Number(mcResult.medianTerminalPrice.toFixed(2)),
        percentiles: mcResult.percentiles,
        samplePaths: mcResult.samplePaths.slice(0, 20),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Backtest failed", detail: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 },
    );
  }
}
