import { describe, expect, it } from "vitest";
import {
  CENTRAL_BANK_UTC_CALENDAR,
  buildQuark19Split3Command,
  evaluateCentralBankTriggers,
  evaluateMediaPipelineQa,
  sanitizeAlgorithmSafeText,
} from "./newsroomQaEngine";
import {
  buildTerminalArcUrl,
  listStoryArcs,
  transitionStoryArcState,
} from "./storyArcStore";

describe("Globe-Newsroom V2 QA & V3 Story Arc Engine (§7.1-§7.4)", () => {
  it("passes 4-stage fail-closed QA when quorum >=2, math matches, C2PA valid, and visuals clean", () => {
    const res = evaluateMediaPipelineQa({
      sources: [
        { provider: "ECB", domain: "ecb.europa.eu", verifiedAtIso: "2026-11-11T09:00:00Z" },
        { provider: "Yahoo", domain: "finance.yahoo.com", verifiedAtIso: "2026-11-11T09:01:00Z" },
      ],
      scriptText: "EUR/USD holds near 1.0842 ahead of ECB decision.",
      expectedNumericMetrics: { eurusd: 1.0842, ecbRatePct: 3.25 },
      renderedNumericMetrics: { eurusd: 1.0842, ecbRatePct: 3.25 },
      hasC2paManifest: true,
      hasSignature: true,
      euAiActArticle50: true,
      blankTileRatio: 0,
      missingGlyphCount: 0,
      audioSyncDriftMs: 24,
    });

    expect(res.passed).toBe(true);
    expect(res.action).toBe("PUBLISH_READY");
    expect(res.failedGates).toEqual([]);
  });

  it("aborts fail-closed when source quorum < 2, math drifts, C2PA missing, or circuit breaker trips", () => {
    const res = evaluateMediaPipelineQa({
      sources: [
        { provider: "Single", domain: "only-one.com", verifiedAtIso: "2026-11-11T09:00:00Z" },
        { provider: "DuplicateDomain", domain: "only-one.com", verifiedAtIso: "2026-11-11T09:01:00Z" },
      ],
      scriptText: "Hallucinated numbers test.",
      expectedNumericMetrics: { inflationPct: 2.4 },
      renderedNumericMetrics: { inflationPct: 9.8 },
      hasC2paManifest: true,
      hasSignature: false,
      euAiActArticle50: true,
      blankTileRatio: 0.08,
      missingGlyphCount: 3,
      audioSyncDriftMs: 140,
    });

    expect(res.passed).toBe(false);
    expect(res.action).toBe("ABORT_FAIL_CLOSED");
    expect(res.failedGates).toEqual([
      "STAGE_1_SOURCE_QUORUM_LT_2",
      "STAGE_2_ZERO_LLM_MATH_MISMATCH",
      "STAGE_3_C2PA_PROVENANCE_MISSING",
      "STAGE_4_VISUAL_CIRCUIT_BREAKER_TRIPPED",
    ]);
    expect(res.mathMismatches).toEqual(["inflationPct:expected=2.4,actual=9.8"]);
  });

  it("sanitizes banned YouTube/TikTok financial spam terms cleanly", () => {
    const sanitized = sanitizeAlgorithmSafeText(
      "This guaranteed 100x strategy has a secret inside — buy immediately for financial advice!"
    );
    expect(sanitized.replacementsApplied).toEqual([
      "guaranteed",
      "buy immediately",
      "100x",
      "secret inside",
      "financial advice",
    ]);
    expect(sanitized.sanitizedText.toLowerCase()).not.toContain("guaranteed");
    expect(sanitized.sanitizedText.toLowerCase()).not.toContain("100x");
  });

  it("detects T-15m preview and T+5m reaction triggers across all 7 central banks", () => {
    expect(CENTRAL_BANK_UTC_CALENDAR).toHaveLength(7);

    // 12:05 UTC -> 10m before ECB (12:15 UTC) and 5m after BoE (12:00 UTC)
    const testNow = new Date("2026-11-11T12:05:00Z");
    const statuses = evaluateCentralBankTriggers(testNow);
    const ecb = statuses.find((s) => s.bank === "ECB");
    const boe = statuses.find((s) => s.bank === "BOE");

    expect(ecb?.phase).toBe("T_MINUS_15_PREVIEW");
    expect(ecb?.minutesToDecision).toBe(10);
    expect(boe?.phase).toBe("T_PLUS_5_REACTION");
    expect(boe?.minutesToDecision).toBe(-5);
  });

  it("builds OOM-guarded quark19 split=3 command and enforces Story Arc transitions", () => {
    const spec = buildQuark19Split3Command("ecb-morning-2026");
    expect(spec.nodeMaxOldSpaceMb).toBe(768);
    expect(spec.shellCommand).toContain("flock -n");
    expect(spec.shellCommand).toContain("split=3");
    expect(spec.shellCommand).toContain("rm -rf /tmp/nur-render-ecb-morning-2026");

    const arcs = listStoryArcs("ACTIVE");
    expect(arcs.length).toBeGreaterThanOrEqual(1);
    expect(buildTerminalArcUrl(arcs[0].arcId)).toBe(`/terminal?arc=${arcs[0].arcId}`);

    const closed = transitionStoryArcState("taiwan-semi-supply-chain", "CLOSED");
    expect(closed.ok).toBe(true);
    expect(closed.arc?.state).toBe("CLOSED");

    const reopenBlocked = transitionStoryArcState("taiwan-semi-supply-chain", "ACTIVE");
    expect(reopenBlocked.ok).toBe(false);
  });
});

