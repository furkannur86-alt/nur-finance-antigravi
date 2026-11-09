import { NextRequest, NextResponse } from "next/server";

// DePIN & Mining Remote Orchestrator & Configuration Engine
// Allows the central admin console to configure regional nodes and telemetry parameters.

interface DePINRemoteConfig {
  globalMiningEnabled: boolean;
  masterVaultSweepRatio: number;
  hftArbitrageEnabled: boolean;
  neuralSpeechEnabled: boolean;
  breakingNewsOverride: string | null;
  regionsConfig: Record<string, {
    miningActive: boolean;
    orderRoutingActive: boolean;
    customTickerAlert: string | null;
    difficultyMultiplier: number;
  }>;
}

const activeDePINConfig: DePINRemoteConfig = {
  globalMiningEnabled: true,
  masterVaultSweepRatio: Number(process.env.NUR_VAULT_SWEEP_RATIO ?? 0.95),
  hftArbitrageEnabled: true,
  neuralSpeechEnabled: true,
  breakingNewsOverride: null,
  regionsConfig: {
    "TR-NORTH": { miningActive: true, orderRoutingActive: true, customTickerAlert: null, difficultyMultiplier: 1.0 },
    "EU-CENTRAL": { miningActive: true, orderRoutingActive: true, customTickerAlert: null, difficultyMultiplier: 1.0 },
    "US-EAST": { miningActive: true, orderRoutingActive: true, customTickerAlert: null, difficultyMultiplier: 1.0 },
    "APAC-SOUTH": { miningActive: true, orderRoutingActive: true, customTickerAlert: null, difficultyMultiplier: 1.0 },
    "GLOBAL-HUB": { miningActive: true, orderRoutingActive: true, customTickerAlert: null, difficultyMultiplier: 1.0 },
  },
};

export async function GET() {
  return NextResponse.json({
    success: true,
    protocol: "NUR-DePIN-V3",
    vaultTarget: process.env.NUR_VAULT_ID ?? "nur-vault-default",
    config: activeDePINConfig,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ success: false, error: "CONFIG_PAYLOAD_REQUIRED" }, { status: 400 });
  }

  if (typeof body.globalMiningEnabled === "boolean") activeDePINConfig.globalMiningEnabled = body.globalMiningEnabled;
  if (typeof body.masterVaultSweepRatio === "number") activeDePINConfig.masterVaultSweepRatio = body.masterVaultSweepRatio;
  if (typeof body.hftArbitrageEnabled === "boolean") activeDePINConfig.hftArbitrageEnabled = body.hftArbitrageEnabled;
  if (typeof body.neuralSpeechEnabled === "boolean") activeDePINConfig.neuralSpeechEnabled = body.neuralSpeechEnabled;
  if (typeof body.breakingNewsOverride === "string" || body.breakingNewsOverride === null) {
    activeDePINConfig.breakingNewsOverride = body.breakingNewsOverride;
  }

  if (body.regionUpdate && body.regionUpdate.regionCode) {
    const rCode = body.regionUpdate.regionCode;
    activeDePINConfig.regionsConfig[rCode] = {
      ...(activeDePINConfig.regionsConfig[rCode] || { miningActive: true, orderRoutingActive: true, customTickerAlert: null, difficultyMultiplier: 1.0 }),
      ...body.regionUpdate,
    };
  }

  return NextResponse.json({
    success: true,
    message: "DEPIN_REMOTE_CONFIG_PROPAGATED",
    config: activeDePINConfig,
    affectedRegions: Object.keys(activeDePINConfig.regionsConfig).length,
    propagatedAt: new Date().toISOString(),
  });
}
