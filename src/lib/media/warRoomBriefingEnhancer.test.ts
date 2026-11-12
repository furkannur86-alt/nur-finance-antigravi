import { describe, it, expect } from "vitest";
import { generateWarRoomBriefingScript } from "./warRoomBriefingEnhancer";

describe("warRoomBriefingEnhancer Engine", () => {
  it("generates a 4-part enhanced Turkish script from a Suez chokepoint shock", () => {
    const result = generateWarRoomBriefingScript({
      eventId: "suez_blockade",
      shockIntensity: 85,
      language: "tr",
    });

    expect(result.canonicalChokepoint).toBe("choke-suez");
    expect(result.sections.hook).toBeDefined();
    expect(result.sections.hardFacts).toBeDefined();
    expect(result.sections.digitalTwinImpact).toContain("NUR G29 Dijital İkiz");
    expect(result.sections.outro).toContain("NUR Terminalinde");
    expect(result.spokenScript).toBeDefined();
    expect(result.metrics.estimatedDurationSec).toBeGreaterThanOrEqual(15);
  });

  it("generates English script for Taiwan Strait disruption", () => {
    const result = generateWarRoomBriefingScript({
      eventId: "taiwan_strait_tensions",
      shockIntensity: 90,
      language: "en",
    });

    expect(result.canonicalChokepoint).toBe("choke-taiwan");
    expect(result.sections.digitalTwinImpact).toContain("NUR G29 Digital Twin");
    expect(result.sections.outro).toContain("NUR Terminal");
  });

  it("generates German script with correct localization", () => {
    const result = generateWarRoomBriefingScript({
      eventId: "hormuz_strait",
      shockIntensity: 75,
      language: "de",
    });

    expect(result.canonicalChokepoint).toBe("choke-hormuz");
    expect(result.sections.digitalTwinImpact).toContain("NUR G29 Digital-Twin-Modell");
    expect(result.sections.outro).toContain("NUR Terminal");
  });
});

