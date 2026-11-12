/**
 * NUR Finance — Alerts API
 *
 * Manages AlertRule CRUD and evaluates rules against live market data.
 *
 * GET    /api/alerts            — list all rules
 * POST   /api/alerts            — create a rule
 * PUT    /api/alerts            — update a rule (body: {id, ...fields})
 * DELETE /api/alerts?id=<id>    — delete a rule
 * POST   /api/alerts/evaluate   — evaluate all enabled rules, return triggered notifications
 *
 * Storage: in-memory Map (replace with Supabase in production)
 */

import { NextRequest, NextResponse } from "next/server";
import { AlertRule } from "@/types";
import {
  alertStore,
  evaluateAllEnabledRules,
  makeAlertId,
  validateAlertFields,
} from "./alertEngine";

export async function GET() {
  const rules = Array.from(alertStore.values());
  return NextResponse.json({ rules, count: rules.length });
}

export async function POST(req: NextRequest) {
  if (req.nextUrl.pathname.endsWith("/evaluate")) {
    const result = await evaluateAllEnabledRules();
    return NextResponse.json(result);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "JSON body must be an object" }, { status: 400 });
  }

  const validation = validateAlertFields(rawBody as Record<string, unknown>, true);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const { name, category, condition, threshold, targetSymbol, enabled, soundEnabled } =
    validation.data;

  if (category === "PRICE" && !targetSymbol) {
    return NextResponse.json(
      { error: "targetSymbol is required for PRICE alerts" },
      { status: 400 }
    );
  }

  const rule: AlertRule = {
    id: makeAlertId(),
    name: name!,
    category: category!,
    targetSymbol,
    condition: condition!,
    threshold: threshold!,
    enabled: enabled ?? true,
    soundEnabled: soundEnabled ?? false,
  };

  alertStore.set(rule.id, rule);
  return NextResponse.json({ rule }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "JSON body must be an object" }, { status: 400 });
  }

  const body = rawBody as Record<string, unknown>;
  if (typeof body.id !== "string" || body.id.trim().length === 0) {
    return NextResponse.json({ error: "id required for update" }, { status: 400 });
  }

  const existing = alertStore.get(body.id.trim());
  if (!existing) {
    return NextResponse.json({ error: "rule not found" }, { status: 404 });
  }

  const validation = validateAlertFields(body, false);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const updated: AlertRule = {
    ...existing,
    ...validation.data,
    id: existing.id,
  };

  if (updated.category === "PRICE" && !updated.targetSymbol) {
    return NextResponse.json(
      { error: "targetSymbol is required for PRICE alerts" },
      { status: 400 }
    );
  }

  alertStore.set(updated.id, updated);
  return NextResponse.json({ rule: updated });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "id query parameter required" }, { status: 400 });
  }

  if (!alertStore.has(id)) {
    return NextResponse.json({ error: "rule not found" }, { status: 404 });
  }

  alertStore.delete(id);
  return NextResponse.json({ ok: true });
}
