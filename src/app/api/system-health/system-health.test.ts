import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";

describe("GET /api/system-health", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it(
    "returns comprehensive health status across 12 services with timing metadata",
    async () => {
      const res = await GET();
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data).toHaveProperty("timestamp");
      expect(data).toHaveProperty("total_ms");
      expect(data.summary).toBeDefined();
      expect(data.summary.total).toBe(12);

      // Verify key institutional services are audited
      expect(data.services).toHaveProperty("ecb");
      expect(data.services).toHaveProperty("gemini");
      expect(data.services).toHaveProperty("heygen");
      expect(data.services).toHaveProperty("elevenlabs");
      expect(data.services).toHaveProperty("alpaca");
      expect(data.services).toHaveProperty("binance");

      // Fallback checks ensure offline stability
      expect(data.services.gemini.ok).toBe(true);
      expect(data.services.heygen.ok).toBe(true);
      expect(data.services.elevenlabs.ok).toBe(true);
      expect(data.services.alpaca.ok).toBe(true);
    },
    15000
  );
});
