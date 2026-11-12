/**
 * NUR-FCDS Module 2 — EU DORA (Regulation (EU) 2022/2554) 5-Pillar Gap & Incident Classifier
 */

export interface DoraPillarAssessmentInput {
  ictRiskManagementPct: number;
  incidentReportingPct: number;
  digitalResilienceTestingPct: number;
  ictThirdPartyRiskPct: number;
  informationSharingPct: number;
}

export interface DoraReadinessReport {
  overallScorePct: number;
  complianceBand: "COMPLIANT" | "MINOR_GAPS" | "REMEDIATION_REQUIRED";
  pillars: Array<{
    id:
      | "ICT_RISK"
      | "INCIDENT_REPORTING"
      | "RESILIENCE_TESTING"
      | "THIRD_PARTY_RISK"
      | "INFO_SHARING";
    scorePct: number;
  }>;
}

export interface DoraIncidentInput {
  downtimeMinutes: number;
  affectedClientsCount: number;
  criticalFunctionImpacted: boolean;
  dataIntegrityCompromised: boolean;
}

export interface DoraIncidentClassification {
  severity: "MAJOR_REPORTABLE" | "SIGNIFICANT_INTERNAL" | "MINOR";
  notifyAuthorityWithinHours: number | null;
  triggers: string[];
}

const clampPct = (v: number): number => Math.max(0, Math.min(100, v));

export function evaluateDoraReadiness(
  input: DoraPillarAssessmentInput
): DoraReadinessReport {
  const pillars: DoraReadinessReport["pillars"] = [
    { id: "ICT_RISK", scorePct: clampPct(input.ictRiskManagementPct) },
    { id: "INCIDENT_REPORTING", scorePct: clampPct(input.incidentReportingPct) },
    { id: "RESILIENCE_TESTING", scorePct: clampPct(input.digitalResilienceTestingPct) },
    { id: "THIRD_PARTY_RISK", scorePct: clampPct(input.ictThirdPartyRiskPct) },
    { id: "INFO_SHARING", scorePct: clampPct(input.informationSharingPct) },
  ];

  const overallScorePct = +(
    pillars.reduce((acc, p) => acc + p.scorePct, 0) / pillars.length
  ).toFixed(1);

  const complianceBand: DoraReadinessReport["complianceBand"] =
    overallScorePct >= 85
      ? "COMPLIANT"
      : overallScorePct >= 65
        ? "MINOR_GAPS"
        : "REMEDIATION_REQUIRED";

  return { overallScorePct, complianceBand, pillars };
}

export function classifyDoraIctIncident(
  incident: DoraIncidentInput
): DoraIncidentClassification {
  const triggers: string[] = [];

  if (incident.criticalFunctionImpacted) triggers.push("CRITICAL_FUNCTION_IMPACT");
  if (incident.dataIntegrityCompromised) triggers.push("DATA_INTEGRITY_BREACH");
  if (incident.downtimeMinutes >= 120) triggers.push("DOWNTIME_GE_120M");
  if (incident.affectedClientsCount >= 500) triggers.push("CLIENT_REACH_GE_500");

  if (
    incident.dataIntegrityCompromised ||
    (incident.criticalFunctionImpacted && incident.downtimeMinutes >= 120) ||
    triggers.length >= 2
  ) {
    return {
      severity: "MAJOR_REPORTABLE",
      notifyAuthorityWithinHours: 4, // EU DORA Art. 19 initial notification SLA target
      triggers,
    };
  }

  if (triggers.length === 1) {
    return {
      severity: "SIGNIFICANT_INTERNAL",
      notifyAuthorityWithinHours: 24,
      triggers,
    };
  }

  return {
    severity: "MINOR",
    notifyAuthorityWithinHours: null,
    triggers: [],
  };
}

