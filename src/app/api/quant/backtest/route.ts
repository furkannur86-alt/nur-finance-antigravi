import { NextRequest, NextResponse } from "next/server";
import {
  sharpe,
  sortino,
  maxDrawdown,
  calmar,
  alpha,
  beta,
  totalReturn,
  winRate,
  pctReturnsFromClose,
  annualizedVol,
  cagr,
} from "@/lib/quant/metrics";

export const dynamic = "force-dynamic";

interface BacktestPayload {
  strategy: "buy_and_hold" | "momentum_12_1" | "sma_crossover";
  symbols: string[];
  startDate: string;
  endDate: string;
  initialCapital?: number;
  benchmarkSymbol?: string;
}

function generateDummyCloses(days: number, start: number): number[] {
  const closes: number[] = [start];
  for (let i = 1; i < days; i++) {
    const dailyReturn = (Math.random() - 0.48) * 0.02;
    closes.push(closes[i - 1] * (1 + dailyReturn));
  }
  return closes;
}

export async function POST(req: NextRequest) {
  let body: BacktestPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const validStrategies = ["buy_and_hold", "momentum_12_1", "sma_crossover"];
  if (!validStrategies.includes(body.strategy)) {
    return NextResponse.json(
      { error: `strategy must be one of: ${validStrategies.join(", ")}` },
      { status: 400 },
    );
  }
  if (!Array.isArray(body.symbols) || body.symbols.length === 0) {
    return NextResponse.json({ error: "symbols required" }, { status: 400 });
  }
  if (!body.startDate || !body.endDate) {
    return NextResponse.json({ error: "startDate and endDate required" }, { status: 400 });
  }

  const start = new Date(body.startDate);
  const end = new Date(body.endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
    return NextResponse.json({ error: "invalid date range" }, { status: 400 });
  }

  const tradingDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24) * (252 / 365));
  const capital = body.initialCapital ?? 100_000;

  // Placeholder: generate synthetic equity curves until real OHLCV ingest is wired
  const portfolioCloses = generateDummyCloses(tradingDays, capital);
  const benchmarkCloses = generateDummyCloses(tradingDays, capital);

  const portfolioReturns = pctReturnsFromClose(portfolioCloses);
  const benchmarkReturns = pctReturnsFromClose(benchmarkCloses);

  const years = tradingDays / 252;

  const stats = {
    totalReturn: totalReturn(portfolioCloses),
    cagr: cagr(portfolioCloses[0], portfolioCloses[portfolioCloses.length - 1], years),
    annualizedVol: annualizedVol(portfolioReturns),
    sharpe: sharpe(portfolioReturns),
    sortino: sortino(portfolioReturns),
    maxDrawdown: maxDrawdown(portfolioCloses),
    calmar: calmar(portfolioCloses, years),
    alpha: alpha(portfolioReturns, benchmarkReturns),
    beta: beta(portfolioReturns, benchmarkReturns),
    winRate: winRate(portfolioReturns),
  };

  const equityCurveSample = portfolioCloses.filter((_, i) => i % Math.max(1, Math.floor(tradingDays / 100)) === 0);

  return NextResponse.json({
    strategy: body.strategy,
    symbols: body.symbols,
    startDate: body.startDate,
    endDate: body.endDate,
    initialCapital: capital,
    tradingDays,
    stats,
    equityCurve: equityCurveSample.map((v, i) => ({
      day: i * Math.max(1, Math.floor(tradingDays / 100)),
      value: Math.round(v * 100) / 100,
    })),
    note: "synthetic data — wire real OHLCV via /api/quant/ingest for production results",
    generatedAt: new Date().toISOString(),
  });
}
