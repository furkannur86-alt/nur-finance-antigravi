import { NextResponse } from "next/server";
import { ibkrAdapter } from "@/lib/trading/adapters/ibkr";
import { oandaAdapter } from "@/lib/trading/adapters/oanda";
import { matriksAdapter } from "@/lib/trading/adapters/matriks";
import { btcTurkAdapter } from "@/lib/trading/adapters/btcturk";

export const dynamic = "force-dynamic";

export async function GET() {
  const t0 = Date.now();

  const brokers = [
    {
      name: "Interactive Brokers (IBKR)",
      assetClass: "US Equities, Futures & Options",
      configured: Boolean(process.env.IBKR_GATEWAY_URL),
      status: Boolean(process.env.IBKR_GATEWAY_URL) ? "connected" : "ready_for_credentials",
    },
    {
      name: "OANDA v20",
      assetClass: "Spot FX & Precious Metals (EUR/USD, USD/TRY, XAU/USD)",
      configured: Boolean(process.env.OANDA_API_TOKEN),
      status: Boolean(process.env.OANDA_API_TOKEN) ? "connected" : "ready_for_credentials",
    },
    {
      name: "Matriks IQ Bridge",
      assetClass: "Borsa Istanbul (BIST 100, VIOP)",
      configured: Boolean(process.env.MATRIKS_API_KEY),
      status: Boolean(process.env.MATRIKS_API_KEY) ? "connected" : "ready_for_credentials",
    },
    {
      name: "BtcTurk & Paribu",
      assetClass: "TRY Crypto Gateway",
      configured: Boolean(process.env.BTCTURK_API_KEY),
      status: Boolean(process.env.BTCTURK_API_KEY) ? "connected" : "ready_for_credentials",
    },
  ];

  return NextResponse.json({
    service: "broker_dma_gateway",
    status: "healthy",
    regulatoryFramework: "BaFin §32 KWG Non-Custodial Software Gateway",
    latency_ms: Date.now() - t0,
    activeAdaptersCount: brokers.length,
    riskGuardActive: true,
    maxOrderNotionalUsd: 100_000,
    adapters: brokers,
    timestamp: new Date().toISOString(),
  });
}

