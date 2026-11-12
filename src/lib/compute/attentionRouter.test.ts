import { describe, it, expect } from "vitest";
import {
  computeTraderDensityScore,
  getNeuroGraphCausalLog,
  routeEventCompute,
} from "./attentionRouter";

describe("v8.3 Attention-Telemetry Compute Router & Neuro-Graph", () => {
  it("escalates to HIGH_TRADER_DEEP_RESEARCH when concurrent popouts & trader weight spike", () => {
    const decision = routeEventCompute(
      {
        eventId: "strait_of_hormuz",
        globeMode: "FINANCE_NEURAL",
        activeViewers: 18,
        concurrentPopouts: 6,
        avgDwellSeconds: 240,
        watchlistAttachments: 4,
        traderTierWeight: 12,
        socialEngagementScore: 65,
      },
      {
        coords: { lat: 26.56, lon: 56.25 },
        entities: ["XOM", "FRO", "DAL"],
        category: "CHOKEPOINT",
        initialFefScore: 91,
      },
    );

    expect(decision.tier).toBe("HIGH_TRADER_DEEP_RESEARCH");
    expect(decision.aiResearchDepth).toBe("MULTI_SOURCE_DEEP");
    expect(decision.refreshIntervalSec).toBe(15);
    expect(decision.neuroGraphLogged).toBe(true);
  });

  it("throttles real-time quant compute for low-density events while routing to social & logging Neuro-Graph", () => {
    const score = computeTraderDensityScore({
      eventId: "milan_fashion_week",
      globeMode: "MEDIA_NEWSROOM",
      activeViewers: 2,
      concurrentPopouts: 0,
      avgDwellSeconds: 45,
      watchlistAttachments: 0,
      traderTierWeight: 1,
      socialEngagementScore: 82,
    });
    expect(score).toBeLessThan(15);

    const decision = routeEventCompute(
      {
        eventId: "milan_fashion_week",
        globeMode: "MEDIA_NEWSROOM",
        activeViewers: 2,
        concurrentPopouts: 0,
        avgDwellSeconds: 45,
        watchlistAttachments: 0,
        traderTierWeight: 1,
        socialEngagementScore: 82,
      },
      {
        coords: { lat: 45.46, lon: 9.19 },
        entities: ["LVMH"],
        category: "FASHION",
        initialFefScore: 22,
      },
    );

    expect(decision.tier).toBe("LOW_DENSITY_SOCIAL_ROUTE");
    expect(decision.aiResearchDepth).toBe("BATCH_LIGHTWEIGHT");
    expect(decision.routeToSocialEngine).toBe(true);
    expect(decision.neuroGraphLogged).toBe(true);
    expect(getNeuroGraphCausalLog().some((n) => n.eventId === "milan_fashion_week")).toBe(true);
  });
});

