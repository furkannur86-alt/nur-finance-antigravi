import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Regime = "RISK_ON" | "RISK_OFF" | "NEUTRAL";

interface IasamSignal {
  regime: Regime;
  confidence: number;
  indicators: {
    yieldCurveSlope: number | null;
    vix: number | null;
    creditSpread: number | null;
    momentum200d: number | null;
  };
  generatedAt: string;
}

function classifyRegime(slope: number, vix: number, spread: number): { regime: Regime; confidence: number } {
  let score = 0;

  if (slope > 0.5) score += 1;
  else if (slope < -0.2) score -= 1;

  if (vix < 18) score += 1;
  else if (vix > 28) score -= 1;

  if (spread < 1.5) score += 1;
  else if (spread > 3.0) score -= 1;

  if (score >= 2) return { regime: "RISK_ON", confidence: 0.8 + (score - 2) * 0.1 };
  if (score <= -2) return { regime: "RISK_OFF", confidence: 0.8 + (Math.abs(score) - 2) * 0.1 };
  return { regime: "NEUTRAL", confidence: 0.5 + Math.abs(score) * 0.1 };
}

export async function GET() {
  // Placeholder values — replace with real data feeds (FRED yield curve, CBOE VIX, ICE credit spreads)
  const yieldCurveSlope = 0.35;
  const vix = 22.5;
  const creditSpread = 1.8;
  const momentum200d = 0.04;

  const { regime, confidence } = classifyRegime(yieldCurveSlope, vix, creditSpread);

  const signal: IasamSignal = {
    regime,
    confidence: Math.min(confidence, 1),
    indicators: {
      yieldCurveSlope,
      vix,
      creditSpread,
      momentum200d,
    },
    generatedAt: new Date().toISOString(),
  };

  return NextResponse.json(signal);
}
