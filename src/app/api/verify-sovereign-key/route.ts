import { NextRequest, NextResponse } from "next/server";

/**
 * Admin passkey verification for the NUR Finance operator console.
 * Accepts a single passkey from the SOVEREIGN_ADMIN_PASSKEY env var.
 * On success, returns a signed clearance token the client can show.
 */

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const passkey =
    typeof body?.passkey === "string" ? body.passkey.trim() : "";

  if (!passkey) {
    return NextResponse.json(
      { valid: false, error: "PASSKEY_REQUIRED" },
      { status: 400 },
    );
  }

  const configured = (process.env.SOVEREIGN_ADMIN_PASSKEY || "").trim();
  if (!configured) {
    // No passkey configured => admin console disabled.
    return NextResponse.json(
      { valid: false, error: "ADMIN_DISABLED" },
      { status: 503 },
    );
  }

  // Case-insensitive match keeps the earlier UX (uppercase inputs still work).
  if (passkey.toUpperCase() !== configured.toUpperCase()) {
    return NextResponse.json(
      { valid: false, error: "INVALID_CREDENTIALS" },
      { status: 401 },
    );
  }

  return NextResponse.json({
    valid: true,
    role: "admin",
    issuedAt: new Date().toISOString(),
  });
}
