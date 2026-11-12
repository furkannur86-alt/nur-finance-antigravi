import { NextResponse } from "next/server";
import { evaluateAllEnabledRules } from "../alertEngine";

/**
 * POST /api/alerts/evaluate
 * Evaluates all enabled AlertRules against live market snapshots and returns triggered HUD notifications.
 */
export async function POST() {
  const result = await evaluateAllEnabledRules();
  return NextResponse.json(result);
}
