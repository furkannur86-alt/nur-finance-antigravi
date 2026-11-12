/**
 * NUR-FCDS Module 5 — Read-Only Wallet Drainer & Approval Simulation Shield
 * Strictly defensive static/simulation inspection; performs zero custody or signing.
 */

export interface ContractCallInspectionInput {
  spenderAddress: string;
  methodSignature: "approve" | "setApprovalForAll" | "permit" | "transferFrom" | "swap";
  allowanceIsUnlimited: boolean;
  spenderContractAgeDays: number;
  verifiedSourceOnExplorer: boolean;
}

export interface DrainerInspectionVerdict {
  riskLevel: "CRITICAL" | "HIGH" | "LOW";
  riskScore: number; // 0..100
  blockRecommended: boolean;
  warnings: string[];
}

export function inspectWalletApprovalRisk(
  input: ContractCallInspectionInput
): DrainerInspectionVerdict {
  const warnings: string[] = [];
  let riskScore = 0;

  if (input.methodSignature === "setApprovalForAll") {
    warnings.push("COLLECTION_WIDE_APPROVAL_SET_FOR_ALL");
    riskScore += 40;
  } else if (input.methodSignature === "permit" || input.methodSignature === "approve") {
    if (input.allowanceIsUnlimited) {
      warnings.push("UNLIMITED_TOKEN_ALLOWANCE");
      riskScore += 35;
    }
  }

  if (!input.verifiedSourceOnExplorer) {
    warnings.push("UNVERIFIED_SPENDER_BYTECODE");
    riskScore += 35;
  }

  if (input.spenderContractAgeDays < 7) {
    warnings.push("NEWLY_DEPLOYED_SPENDER_LT_7D");
    riskScore += 25;
  }

  const bounded = Math.min(100, riskScore);
  const riskLevel: DrainerInspectionVerdict["riskLevel"] =
    bounded >= 70 ? "CRITICAL" : bounded >= 35 ? "HIGH" : "LOW";

  return {
    riskLevel,
    riskScore: bounded,
    blockRecommended: bounded >= 70,
    warnings,
  };
}

