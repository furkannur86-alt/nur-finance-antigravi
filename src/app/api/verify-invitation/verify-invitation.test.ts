/**
 * NUR FINANCE — INVITATION & SOVEREIGN ACCESS GATEKEEPER (IP-5) UNIT TESTS
 *
 * Validates Asymmetric Sovereign Invitation Gateway:
 * - Empty code rejection (400)
 * - Authorized VIP leadership codes (200, valid: true)
 * - Unauthorized / tampering codes (200, valid: false)
 */

import { describe, it, expect } from "vitest";
import { POST } from "./route";
import { NextRequest } from "next/server";

describe("Gatekeeper: Sovereign VIP Invitation Verification (IP-5)", () => {
  it("rejects empty code with 400 Bad Request", async () => {
    const req = new NextRequest("http://localhost:3000/api/verify-invitation", {
      method: "POST",
      body: JSON.stringify({ code: "" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.valid).toBe(false);
  });

  it("authorizes valid leadership invite code successfully", async () => {
    const req = new NextRequest("http://localhost:3000/api/verify-invitation", {
      method: "POST",
      body: JSON.stringify({ code: "nur-vip-2026" }), // case insensitive
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.valid).toBe(true);
    expect(data.detail).toContain("NUR Finance B");
  });

  it("denies invalid / forged invite code safely without leakage", async () => {
    const req = new NextRequest("http://localhost:3000/api/verify-invitation", {
      method: "POST",
      body: JSON.stringify({ code: "FORGED-KEY-999" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.valid).toBe(false);
    expect(data.detail).toContain("geçersiz");
  });
});

