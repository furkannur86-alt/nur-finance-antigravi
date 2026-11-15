import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "./route";
import { NextRequest } from "next/server";

function createMockRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/ai/heygen/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/ai/heygen/stream (Streaming Avatar WebRTC)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.HEYGEN_API_KEY;
  });

  it("creates a mock WebRTC stream session when no HEYGEN_API_KEY is configured", async () => {
    const req = createMockRequest({
      action: "create-session",
      anchorId: "umay-nur",
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.mockFallback).toBe(true);
    expect(json.sessionId).toMatch(/^mock-stream-sess-/);
    expect(json.anchor).toBe("Umay Nur");
    expect(json.sdp.type).toBe("offer");
    expect(json.iceServers.length).toBeGreaterThan(0);
    expect(json.compliance).toContain("EU AI Act Art. 50");
  });

  it("handles start-session action in mock mode", async () => {
    const req = createMockRequest({
      action: "start-session",
      sessionId: "mock-stream-sess-12345",
      sdp: { type: "answer", sdp: "mock-sdp-answer" },
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.status).toBe("connected");
  });

  it("handles speak action in mock mode with length-based duration estimation", async () => {
    const req = createMockRequest({
      action: "speak",
      sessionId: "mock-stream-sess-12345",
      text: "Breaking news: Federal Reserve holds benchmark interest rate steady at 5.25 percent.",
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.status).toBe("speaking");
    expect(json.estimatedDurationSec).toBeGreaterThanOrEqual(2);
    expect(json.compliance).toContain("EU AI Act Art. 50");
  });

  it("handles stop-session action gracefully", async () => {
    const req = createMockRequest({
      action: "stop-session",
      sessionId: "mock-stream-sess-12345",
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.status).toBe("closed");
  });

  it("responds to keepalive ping heartbeat", async () => {
    const req = createMockRequest({
      action: "ping",
      sessionId: "mock-stream-sess-12345",
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.status).toBe("alive");
    expect(typeof json.timestamp).toBe("number");
  });

  it("returns 400 for unknown actions or missing parameters", async () => {
    const req = createMockRequest({
      action: "invalid-action",
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.ok).toBe(false);
  });
});

