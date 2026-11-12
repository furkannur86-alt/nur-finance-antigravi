/**
 * NUR FINANCE — GLOBE-NEWSROOM V2 FAIL-CLOSED QA, ALGORITHM-SAFE GLOSSARY,
 * CENTRAL BANK UTC CALENDAR & QUARK-19 SPLIT=3 RENDER GUARD (§7.1-§7.3)
 */

export interface QaSourceAttribution {
  provider: string;
  domain: string;
  verifiedAtIso: string;
}

export interface MediaQaCheckInput {
  sources: QaSourceAttribution[];
  scriptText: string;
  /** Deterministic numeric facts from TypeScript/Python quant engines */
  expectedNumericMetrics: Record<string, number>;
  /** Numeric metrics parsed or rendered inside slide/caption overlays */
  renderedNumericMetrics: Record<string, number>;
  hasC2paManifest: boolean;
  hasSignature: boolean;
  euAiActArticle50: boolean;
  /** Share of blank/unloaded MapLibre/canvas tiles in [0..1] */
  blankTileRatio: number;
  /** Number of missing/tofu font glyphs across CJK/AR/HI/Latn scripts */
  missingGlyphCount: number;
  /** Audio/video sync offset in milliseconds */
  audioSyncDriftMs: number;
}

export interface MediaQaGateResult {
  passed: boolean;
  action: "PUBLISH_READY" | "ABORT_FAIL_CLOSED";
  failedGates: string[];
  details: {
    sourceQuorumPassed: boolean;
    zeroLlmMathPassed: boolean;
    provenancePassed: boolean;
    visualCircuitBreakerPassed: boolean;
  };
  stages: {
    sourceQuorum: boolean;
    zeroLlmMath: boolean;
    c2paSigned: boolean;
    circuitBreakerOk: boolean;
  };
  blockingReasons: string[];
  mathMismatches: string[];
}

const MAX_BLANK_TILE_RATIO = 0.02;
const MAX_AUDIO_SYNC_DRIFT_MS = 80;
const NUMERIC_TOLERANCE = 1e-4;

/**
 * Verifies that zero rendered numbers drift from deterministic TS/Python metrics.
 * Implements §7.1 Stage 2 ("Zero-LLM-Math": LLM scripts prose, never computes numbers).
 */
export function verifyZeroLlmMath(
  expected: Record<string, number>,
  rendered: Record<string, number>
): { passed: boolean; mismatches: string[] } {
  const mismatches: string[] = [];
  for (const [key, expectedVal] of Object.entries(expected)) {
    const actualVal = rendered[key];
    if (actualVal === undefined || !Number.isFinite(actualVal)) {
      mismatches.push(`${key}:missing`);
      continue;
    }
    if (Math.abs(actualVal - expectedVal) > NUMERIC_TOLERANCE) {
      mismatches.push(`${key}:expected=${expectedVal},actual=${actualVal}`);
    }
  }
  return { passed: mismatches.length === 0, mismatches };
}

/**
 * Evaluates all 4 fail-closed Globe-Newsroom V2 QA gates (§7.1).
 * Any failure sets action="ABORT_FAIL_CLOSED" so corrupted assets are never uploaded.
 */
export function evaluateMediaPipelineQa(input: MediaQaCheckInput): MediaQaGateResult {
  const failedGates: string[] = [];

  // Stage 1: >=2 distinct authoritative source domains
  const uniqueDomains = new Set(
    input.sources
      .map((s) => s.domain.trim().toLowerCase())
      .filter((d) => d.length > 0)
  );
  const sourceQuorumPassed = uniqueDomains.size >= 2;
  if (!sourceQuorumPassed) {
    failedGates.push("STAGE_1_SOURCE_QUORUM_LT_2");
  }

  // Stage 2: Zero-LLM-Math numeric lock
  const mathCheck = verifyZeroLlmMath(
    input.expectedNumericMetrics,
    input.renderedNumericMetrics
  );
  const zeroLlmMathPassed = mathCheck.passed;
  if (!zeroLlmMathPassed) {
    failedGates.push("STAGE_2_ZERO_LLM_MATH_MISMATCH");
  }

  // Stage 3: EU AI Act Art. 50 C2PA + cryptographic signature
  const provenancePassed =
    input.hasC2paManifest && input.hasSignature && input.euAiActArticle50;
  if (!provenancePassed) {
    failedGates.push("STAGE_3_C2PA_PROVENANCE_MISSING");
  }

  // Stage 4: Visual & audio sync circuit breaker
  const visualCircuitBreakerPassed =
    input.blankTileRatio <= MAX_BLANK_TILE_RATIO &&
    input.missingGlyphCount === 0 &&
    Math.abs(input.audioSyncDriftMs) <= MAX_AUDIO_SYNC_DRIFT_MS;
  if (!visualCircuitBreakerPassed) {
    failedGates.push("STAGE_4_VISUAL_CIRCUIT_BREAKER_TRIPPED");
  }

  const passed = failedGates.length === 0;
  return {
    passed,
    action: passed ? "PUBLISH_READY" : "ABORT_FAIL_CLOSED",
    failedGates,
    details: {
      sourceQuorumPassed,
      zeroLlmMathPassed,
      provenancePassed,
      visualCircuitBreakerPassed,
    },
    stages: {
      sourceQuorum: sourceQuorumPassed,
      zeroLlmMath: zeroLlmMathPassed,
      c2paSigned: provenancePassed,
      circuitBreakerOk: visualCircuitBreakerPassed,
    },
    blockingReasons: failedGates,
    mathMismatches: mathCheck.mismatches,
  };
}

// ─── Algorithm-Safe Glossary (§7.3) ───────────────────────────────────────────

const BANNED_SPAM_REPLACEMENTS: Array<{
  pattern: RegExp;
  replacement: string;
  term: string;
}> = [
  {
    pattern: /\bguaranteed\b/gi,
    replacement: "historically modeled",
    term: "guaranteed",
  },
  {
    pattern: /\bbuy immediately\b/gi,
    replacement: "monitor institutional liquidity",
    term: "buy immediately",
  },
  {
    pattern: /\b100x\b/gi,
    replacement: "high-beta asymmetric",
    term: "100x",
  },
  {
    pattern: /\bsecret inside\b/gi,
    replacement: "quantitative signal structure",
    term: "secret inside",
  },
  {
    pattern: /\bfinancial advice\b/gi,
    replacement: "informational market analytics",
    term: "financial advice",
  },
];

export function sanitizeAlgorithmSafeText(text: string): {
  sanitizedText: string;
  replacementsApplied: string[];
} {
  let out = text;
  const replacementsApplied: string[] = [];

  for (const rule of BANNED_SPAM_REPLACEMENTS) {
    if (rule.pattern.test(out)) {
      replacementsApplied.push(rule.term);
      out = out.replace(rule.pattern, rule.replacement);
    }
  }

  return {
    sanitizedText: out,
    replacementsApplied,
  };
}

// ─── Global Central Bank UTC Calendar (§7.3) ──────────────────────────────────

export interface CentralBankDecisionWindow {
  bank: "FED" | "ECB" | "BOJ" | "CBRT" | "BOE" | "PBOC" | "RBI";
  fullName: string;
  currency: string;
  decisionUtcHour: number;
  decisionUtcMinute: number;
  previewLeadMinutes: 15;
  reactionPostMinutes: 5;
  primaryTickers: string[];
}

export const CENTRAL_BANK_UTC_CALENDAR: CentralBankDecisionWindow[] = [
  {
    bank: "PBOC",
    fullName: "People's Bank of China",
    currency: "CNY",
    decisionUtcHour: 1,
    decisionUtcMinute: 15,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["000300.SS", "USD/CNY", "FXI"],
  },
  {
    bank: "BOJ",
    fullName: "Bank of Japan",
    currency: "JPY",
    decisionUtcHour: 3,
    decisionUtcMinute: 0,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["^N225", "USD/JPY", "EWJ"],
  },
  {
    bank: "RBI",
    fullName: "Reserve Bank of India",
    currency: "INR",
    decisionUtcHour: 4,
    decisionUtcMinute: 30,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["^NSEI", "USD/INR", "INDA"],
  },
  {
    bank: "CBRT",
    fullName: "Central Bank of the Republic of Türkiye",
    currency: "TRY",
    decisionUtcHour: 11,
    decisionUtcMinute: 0,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["XU100.IS", "USD/TRY", "THYAO.IS"],
  },
  {
    bank: "BOE",
    fullName: "Bank of England",
    currency: "GBP",
    decisionUtcHour: 12,
    decisionUtcMinute: 0,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["^FTSE", "GBP/USD", "EWU"],
  },
  {
    bank: "ECB",
    fullName: "European Central Bank",
    currency: "EUR",
    decisionUtcHour: 12,
    decisionUtcMinute: 15,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["^GDAXI", "EUR/USD", "EWG"],
  },
  {
    bank: "FED",
    fullName: "Federal Reserve (FOMC)",
    currency: "USD",
    decisionUtcHour: 19,
    decisionUtcMinute: 0,
    previewLeadMinutes: 15,
    reactionPostMinutes: 5,
    primaryTickers: ["^GSPC", "TLT", "DX-Y.NYB"],
  },
];

export interface CentralBankTriggerStatus {
  bank: CentralBankDecisionWindow["bank"];
  decisionUtcLabel: string;
  phase: "T_MINUS_15_PREVIEW" | "T_PLUS_5_REACTION" | "SCHEDULED";
  minutesToDecision: number;
  primaryTickers: string[];
}

/** Checks whether a UTC timestamp falls inside US Eastern Daylight Time (EDT = UTC-4). */
export function isUsDaylightSavingTime(utcDate: Date): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      timeZoneName: "short",
    }).formatToParts(utcDate);
    const tzName = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    if (tzName === "EDT") return true;
    if (tzName === "EST") return false;
  } catch {
    // Fall through to deterministic rule-based EDT check
  }
  const month = utcDate.getUTCMonth(); // 0-indexed
  if (month > 2 && month < 10) return true;
  if (month < 2 || month > 10) return false;
  return month === 2 ? utcDate.getUTCDate() >= 10 : utcDate.getUTCDate() < 4;
}

export function evaluateCentralBankTriggers(
  nowUtc: Date = new Date()
): CentralBankTriggerStatus[] {
  const nowMinutes = nowUtc.getUTCHours() * 60 + nowUtc.getUTCMinutes();
  const fedUtcHour = isUsDaylightSavingTime(nowUtc) ? 18 : 19;

  return CENTRAL_BANK_UTC_CALENDAR.map((cb) => {
    const effectiveHour = cb.bank === "FED" ? fedUtcHour : cb.decisionUtcHour;
    const targetMinutes = effectiveHour * 60 + cb.decisionUtcMinute;
    const diff = targetMinutes - nowMinutes; // positive = before decision
    let phase: CentralBankTriggerStatus["phase"] = "SCHEDULED";

    if (diff >= 0 && diff <= cb.previewLeadMinutes) {
      phase = "T_MINUS_15_PREVIEW";
    } else if (diff < 0 && Math.abs(diff) <= cb.reactionPostMinutes) {
      phase = "T_PLUS_5_REACTION";
    }

    const hh = String(effectiveHour).padStart(2, "0");
    const mm = String(cb.decisionUtcMinute).padStart(2, "0");
    return {
      bank: cb.bank,
      decisionUtcLabel: `${hh}:${mm} UTC`,
      phase,
      minutesToDecision: diff,
      primaryTickers: cb.primaryTickers,
    };
  });
}

// ─── quark19 OOM-Safe Split=3 Command Spec (§7.2) ─────────────────────────────

export interface Quark19RenderCommandSpec {
  lockFile: string;
  nodeMaxOldSpaceMb: 768;
  sequentialCaptureRequired: true;
  tempDirPrefix: string;
  cleanupGlob: string;
  outputs: {
    vertical9x16: string;
    landscape16x9: string;
    square1x1: string;
  };
  shellCommand: string;
}

export function buildQuark19Split3Command(jobId: string): Quark19RenderCommandSpec {
  const safeId = jobId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "daily-brief";
  const tempDir = `/tmp/nur-render-${safeId}`;
  const outputs = {
    vertical9x16: `${tempDir}/out-9x16.mp4`,
    landscape16x9: `${tempDir}/out-16x9.mp4`,
    square1x1: `${tempDir}/out-1x1.mp4`,
  };

  // Sequential execution guard: Chromium capture exits cleanly BEFORE FFmpeg split=3 runs (-threads 3 + AAC audio map).
  const outputEncodeFlags = "-c:v libx264 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart";
  const shellCommand = [
    `mkdir -p ${tempDir}`,
    `flock -n /tmp/nur-quark19-render.lock -c "NODE_OPTIONS=--max-old-space-size=768 node scripts/quark19-capture.mjs --out ${tempDir}/frames.mp4 && ffmpeg -y -threads 3 -i ${tempDir}/frames.mp4 -filter_complex '[0:v]split=3[v9][v16][v1];[v9]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[out9];[v16]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080[out16];[v1]scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080[out1]' -map '[out9]' -map '0:a?' ${outputEncodeFlags} ${outputs.vertical9x16} -map '[out16]' -map '0:a?' ${outputEncodeFlags} ${outputs.landscape16x9} -map '[out1]' -map '0:a?' ${outputEncodeFlags} ${outputs.square1x1}"`,
    `rm -rf ${tempDir}`,
  ].join(" && ");

  return {
    lockFile: "/tmp/nur-quark19-render.lock",
    nodeMaxOldSpaceMb: 768,
    sequentialCaptureRequired: true,
    tempDirPrefix: tempDir,
    cleanupGlob: "/tmp/nur-render-*",
    outputs,
    shellCommand,
  };
}

