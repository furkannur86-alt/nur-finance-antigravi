/**
 * NUR-FCDS Module 1 — ISO 20022 / FIX / SWIFT Message Anomaly & IDS Engine
 * Non-custodial telemetry inspector for institutional payment & execution messages.
 */

export interface FinancialMessageSample {
  messageId: string;
  protocol: "ISO20022_PACS008" | "FIX_4_4" | "SWIFT_MT103";
  bicOrSender: string;
  receiverBic: string;
  notionalUsd: number;
  currency: string;
  sentAtIso: string;
  uetr?: string;
}

export interface MessageInspectionResult {
  messageId: string;
  verdict: "PASS" | "REVIEW" | "ALERT";
  riskScore: number; // 0..100
  findings: string[];
}

const BIC_RE = /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function inspectFinancialMessage(
  msg: FinancialMessageSample,
  seenIds: Set<string> = new Set(),
  nowMs: number = Date.now()
): MessageInspectionResult {
  const findings: string[] = [];
  let riskScore = 0;

  if (seenIds.has(msg.messageId)) {
    findings.push("DUPLICATE_MESSAGE_ID_REPLAY");
    riskScore += 45;
  }
  seenIds.add(msg.messageId);

  if (msg.protocol !== "FIX_4_4") {
    if (!BIC_RE.test(msg.bicOrSender.trim().toUpperCase())) {
      findings.push("INVALID_SENDER_BIC");
      riskScore += 30;
    }
    if (!BIC_RE.test(msg.receiverBic.trim().toUpperCase())) {
      findings.push("INVALID_RECEIVER_BIC");
      riskScore += 30;
    }
  }

  if (msg.uetr && !UUID_V4_RE.test(msg.uetr.trim())) {
    findings.push("MALFORMED_UETR_UUIDV4");
    riskScore += 20;
  }

  if (!Number.isFinite(msg.notionalUsd) || msg.notionalUsd <= 0) {
    findings.push("INVALID_NOTIONAL");
    riskScore += 35;
  } else if (msg.notionalUsd >= 10_000_000) {
    findings.push("LARGE_VALUE_OUTLIER_GT_10M");
    riskScore += 25;
  }

  const sentMs = Date.parse(msg.sentAtIso);
  if (!Number.isFinite(sentMs) || Math.abs(nowMs - sentMs) > 5 * 60_000) {
    findings.push("TIMESTAMP_SKEW_OR_STALE_GT_5M");
    riskScore += 20;
  }

  const bounded = Math.min(100, riskScore);
  const verdict: MessageInspectionResult["verdict"] =
    bounded >= 50 ? "ALERT" : bounded >= 20 ? "REVIEW" : "PASS";

  return {
    messageId: msg.messageId,
    verdict,
    riskScore: bounded,
    findings,
  };
}

