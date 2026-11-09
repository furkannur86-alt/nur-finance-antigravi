import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, getSupabaseAdmin } from "@/lib/db/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const t0 = Date.now();
  const isConfigured = isSupabaseAdminConfigured();

  if (!isConfigured) {
    return NextResponse.json({
      service: "database",
      status: "degraded",
      connected: false,
      latency_ms: Date.now() - t0,
      mode: "local_mock_fallback",
      message: "Supabase service credentials not configured. Running in local zero-knowledge offline mode.",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("user_entitlements").select("id").limit(1);

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return NextResponse.json({
      service: "database",
      status: "healthy",
      connected: true,
      latency_ms: Date.now() - t0,
      mode: "supabase_postgresql",
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        service: "database",
        status: "unhealthy",
        connected: false,
        latency_ms: Date.now() - t0,
        error: err instanceof Error ? err.message : String(err),
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

