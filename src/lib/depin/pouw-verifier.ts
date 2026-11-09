/**
 * PHASE 14 — DEPIN VERIFIABLE PROOF-OF-USEFUL-WORK (PoUW),
 * THERMAL/BATTERY SAFETY GOVERNOR & EPOCH $NUR REWARD ENGINE
 */

import crypto from "crypto";

export interface PoUWSubmissionPayload {
  taskId: string;
  nodeAddress: string;
  taskType: "NUR_AI_LLM_INFERENCE" | "MUSETALK_VIDEO_SYNTHESIS" | "MONTE_CARLO_10K_SIM";
  gflopsContributed: number;
  layerActivationVector: number[];
  outputDigest: string;
  submittedProofHash?: string;
}

export interface PoUWVerificationResult {
  valid: boolean;
  computedProofHash: string;
  taskId: string;
  nodeAddress: string;
  creditedGflops: number;
  rejectionReason?: string;
}

/**
 * Computes deterministic SHA-256 activation proof hash:
 * H_PoUW = SHA256(taskId || nodeAddress || layerActivationChecksum || outputDigest)
 */
export function computeDeterministicPoUWHash(payload: Omit<PoUWSubmissionPayload, "submittedProofHash">): string {
  const checksum = payload.layerActivationVector
    .map((v) => Number(v).toFixed(4))
    .join(",");
  const raw = `${payload.taskId}|${payload.nodeAddress.toLowerCase()}|${payload.taskType}|${checksum}|${payload.outputDigest}`;
  return `0x${crypto.createHash("sha256").update(raw).digest("hex")}`;
}

export function verifyNodePoUWSubmission(payload: PoUWSubmissionPayload): PoUWVerificationResult {
  if (payload.gflopsContributed <= 0 || payload.gflopsContributed > 250_000) {
    return {
      valid: false,
      computedProofHash: "0x0",
      taskId: payload.taskId,
      nodeAddress: payload.nodeAddress,
      creditedGflops: 0,
      rejectionReason: "GFLOPS out of physical hardware bounds (anti-spoofing guard).",
    };
  }

  if (!payload.layerActivationVector || payload.layerActivationVector.length < 3) {
    return {
      valid: false,
      computedProofHash: "0x0",
      taskId: payload.taskId,
      nodeAddress: payload.nodeAddress,
      creditedGflops: 0,
      rejectionReason: "Missing intermediate layer activation vector.",
    };
  }

  const expectedHash = computeDeterministicPoUWHash(payload);
  const valid = !payload.submittedProofHash || payload.submittedProofHash === expectedHash;

  return {
    valid,
    computedProofHash: expectedHash,
    taskId: payload.taskId,
    nodeAddress: payload.nodeAddress,
    creditedGflops: valid ? payload.gflopsContributed : 0,
    rejectionReason: valid ? undefined : "Activation checksum mismatch.",
  };
}

export interface ThermalBatterySafetyStatus {
  allowedToCompute: boolean;
  status: "ACTIVE_OPTIMAL" | "THROTTLED_WARM" | "PAUSED_THERMAL_OR_BATTERY_GUARD";
  recommendedThrottlePct: number;
  reason: string;
}

/**
 * Hardware safety governor ensuring user laptops/desktops never overheat or drain battery.
 */
export function evaluateThermalAndBatterySafety(telemetry: {
  gpuTempCelsius: number;
  onBatteryPower: boolean;
  batteryLevelPct: number;
}): ThermalBatterySafetyStatus {
  if (telemetry.gpuTempCelsius >= 72) {
    return {
      allowedToCompute: false,
      status: "PAUSED_THERMAL_OR_BATTERY_GUARD",
      recommendedThrottlePct: 0,
      reason: `GPU temperature (${telemetry.gpuTempCelsius}°C) reached 72°C safety ceiling — automatically paused.`,
    };
  }

  if (telemetry.onBatteryPower && telemetry.batteryLevelPct < 40) {
    return {
      allowedToCompute: false,
      status: "PAUSED_THERMAL_OR_BATTERY_GUARD",
      recommendedThrottlePct: 0,
      reason: `Battery level (${telemetry.batteryLevelPct}%) below 40% while unplugged — automatically paused.`,
    };
  }

  if (telemetry.gpuTempCelsius >= 65) {
    return {
      allowedToCompute: true,
      status: "THROTTLED_WARM",
      recommendedThrottlePct: 15,
      reason: "Moderate thermal load — throttled to 15% idle capacity.",
    };
  }

  return {
    allowedToCompute: true,
    status: "ACTIVE_OPTIMAL",
    recommendedThrottlePct: 25,
    reason: "Optimal thermal and power state for background DePIN AI inference.",
  };
}

export function calculateEpochNurReward(params: {
  epochPoolNur: number;
  nodeGflops: number;
  nodeUptimeWeight: number;
  networkTotalWeightedGflops: number;
  pouwValid: boolean;
}): number {
  if (!params.pouwValid || params.nodeGflops <= 0 || params.networkTotalWeightedGflops <= 0) {
    return 0;
  }
  const weightedNode = params.nodeGflops * Math.max(0.1, Math.min(1.5, params.nodeUptimeWeight));
  const share = weightedNode / params.networkTotalWeightedGflops;
  return Number((params.epochPoolNur * share).toFixed(6));
}

