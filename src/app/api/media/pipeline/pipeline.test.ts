import { describe, it, expect } from "vitest";
import { GET, POST } from "./route";
import { NextRequest } from "next/server";

describe("Media Pipeline API Route (/api/media/pipeline)", () => {
  it("GET returns Google Flow Veo lock and unboxing show specification", async () => {
    const req = new NextRequest("http://localhost:3000/api/media/pipeline?symbol=NVDA");
    const res = await GET(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.version).toContain("NUR-Media-Empire");
    expect(json.googleFlowVeo31Lock).toBeDefined();
    expect(json.compliance.euAiActArticle50).toBe(true);
    expect(json.compliance.c2paProvenanceVersion).toBe("2.1");
  });

  it("POST handles launch_trading_desk action and returns 5-PIP session + distribution plan", async () => {
    const req = new NextRequest("http://localhost:3000/api/media/pipeline", {
      method: "POST",
      body: JSON.stringify({
        action: "launch_trading_desk",
        topic: "FOMC Rate Cut & Global Tech Spillover",
        marketEvent: "Fed Cuts Rates 25bps",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.action).toBe("launch_trading_desk");
    expect(json.session.topic).toBe("FOMC Rate Cut & Global Tech Spillover");
    expect(json.session.anchors.length).toBe(5);
    expect(json.distributionPlan.channels.length).toBeGreaterThan(0);
    expect(json.credits.total).toBeGreaterThan(0);
  });
});
