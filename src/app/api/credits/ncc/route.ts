import { NextRequest, NextResponse } from "next/server";
import {
  calculateNccLoyaltyCredits,
  redeemNccCredits,
  verifyNccRegulatoryCompliance,
  NccAccountBalance,
  NccLoyaltyTier,
  NccRedeemableTier,
} from "@/lib/credits/ncc-engine";

const ALLOWED_TIERS: readonly NccRedeemableTier[] = [
  "pro",
  "quant_pro",
  "professional",
  "institutional",
];

const ALLOWED_LOYALTY_TIERS: readonly NccLoyaltyTier[] = [
  "observer",
  "pro",
  "quant_pro",
  "institutional",
  "enterprise_team",
];

const CLOSED_LOOP_DISCLAIMER =
  "Closed-loop SaaS loyalty discount credits only (EU PSD2 Art. 3(k)). Non-transferable, no fiat cash-out, no external token/crypto issuance, and zero client-side compute or mining (§303a StGB).";

const MAX_NON_NEG_INT = 1_000_000;

function parseNonNegInt(
  value: unknown,
  fieldName: string,
  defaultValue = 0,
  max = MAX_NON_NEG_INT
): { ok: true; value: number } | { ok: false; message: string } {
  if (value === undefined) return { ok: true, value: defaultValue };
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > max
  ) {
    return {
      ok: false,
      message: `${fieldName} must be a non-negative finite integer (0..${max}).`,
    };
  }
  return { ok: true, value };
}

export async function GET() {
  const sampleCredits = calculateNccLoyaltyCredits({
    activeStreakDays: 30,
    reportsReadCount: 100,
    paperTradesCompleted: 150,
    prepaidTierMonths: 10,
    tier: "observer",
  });

  const account: NccAccountBalance = {
    accountId: "nur-loyalty-closed-loop",
    totalNccCredits: sampleCredits, // 750 NCC closed-loop loyalty credits
    activeStreakDays: 30,
    reportsReadCount: 100,
    prepaidTierMonths: 10,
    euroDiscountValue: Number((sampleCredits / 10).toFixed(2)),
    tierEligible: "PRO",
    closedLoopOnly: true,
  };

  const compliance = verifyNccRegulatoryCompliance();

  return NextResponse.json({
    success: true,
    model: "PSD2_ART_3K_CLOSED_LOOP_LOYALTY",
    closedLoopOnly: true,
    disclaimer: CLOSED_LOOP_DISCLAIMER,
    account,
    compliance,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const body = rawBody as Record<string, unknown>;
    const { action, targetTier, currentBalance } = body;

    if (action === "REDEEM") {
      if (typeof targetTier !== "string" || !ALLOWED_TIERS.includes(targetTier as NccRedeemableTier)) {
        return NextResponse.json(
          { success: false, message: "Invalid tier for NCC closed-loop redemption." },
          { status: 400 }
        );
      }

      const parsedBalance = parseNonNegInt(currentBalance, "currentBalance", 750, 10_000_000);
      if (!parsedBalance.ok) {
        return NextResponse.json(
          { success: false, message: parsedBalance.message },
          { status: 400 }
        );
      }

      const result = redeemNccCredits(parsedBalance.value, targetTier as NccRedeemableTier);
      return NextResponse.json({
        ...result,
        closedLoopOnly: true,
        disclaimer: CLOSED_LOOP_DISCLAIMER,
      });
    }

    if (action === "PREVIEW_EARN") {
      if (
        body.tier !== undefined &&
        (typeof body.tier !== "string" || !ALLOWED_LOYALTY_TIERS.includes(body.tier as NccLoyaltyTier))
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid loyalty tier." },
          { status: 400 }
        );
      }

      const tier: NccLoyaltyTier =
        typeof body.tier === "string" ? (body.tier as NccLoyaltyTier) : "observer";

      const streak = parseNonNegInt(body.activeStreakDays, "activeStreakDays", 0, 36500);
      const reports = parseNonNegInt(body.reportsReadCount, "reportsReadCount");
      const trades = parseNonNegInt(body.paperTradesCompleted, "paperTradesCompleted");
      const months = parseNonNegInt(body.prepaidTierMonths, "prepaidTierMonths", 0, 1200);

      if (!streak.ok) return NextResponse.json({ success: false, message: streak.message }, { status: 400 });
      if (!reports.ok) return NextResponse.json({ success: false, message: reports.message }, { status: 400 });
      if (!trades.ok) return NextResponse.json({ success: false, message: trades.message }, { status: 400 });
      if (!months.ok) return NextResponse.json({ success: false, message: months.message }, { status: 400 });

      const credits = calculateNccLoyaltyCredits({
        activeStreakDays: streak.value,
        reportsReadCount: reports.value,
        paperTradesCompleted: trades.value,
        prepaidTierMonths: months.value,
        tier,
      });

      return NextResponse.json({
        success: true,
        earnedCredits: credits,
        euroDiscountEquivalent: Number((credits / 10).toFixed(2)),
        closedLoopOnly: true,
        disclaimer: CLOSED_LOOP_DISCLAIMER,
        compliance: verifyNccRegulatoryCompliance(),
      });
    }

    return NextResponse.json(
      { success: false, message: "Unsupported action. Supported: REDEEM, PREVIEW_EARN" },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}
