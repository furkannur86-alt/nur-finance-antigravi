import { NextRequest, NextResponse } from "next/server";
import { scanAiCopilotPrompt } from "@/lib/security/fcds/ai-copilot-firewall";
import {
  CRITICAL_EXCHANGE_ROA_BASELINES,
  evaluateBgpRpkiObservation,
  type BgpRouteObservation,
} from "@/lib/security/fcds/bgp-rpki-monitor";
import {
  classifyDoraIctIncident,
  evaluateDoraReadiness,
  type DoraIncidentInput,
} from "@/lib/security/fcds/dora-compliance-engine";
import {
  inspectFinancialMessage,
  type FinancialMessageSample,
} from "@/lib/security/fcds/swift-fix-ids";
import {
  inspectWalletApprovalRisk,
  type ContractCallInspectionInput,
} from "@/lib/security/fcds/wallet-drainer-shield";

export async function GET() {
  const bgpAudit = CRITICAL_EXCHANGE_ROA_BASELINES.map(evaluateBgpRpkiObservation);
  const doraBaseline = evaluateDoraReadiness({
    ictRiskManagementPct: 94,
    incidentReportingPct: 92,
    digitalResilienceTestingPct: 88,
    ictThirdPartyRiskPct: 90,
    informationSharingPct: 86,
  });

  return NextResponse.json({
    suite: "NUR-FCDS-v1",
    packages: [
      { id: "sentinel", name: "Sentinel B2B", monthlyUsd: 3500 },
      { id: "vanguard", name: "Vanguard Institutional", monthlyUsd: 9500 },
      { id: "fortress", name: "Fortress Sovereign SLA", monthlyUsd: 25000 },
    ],
    doraReadiness: doraBaseline,
    bgpRpkiAudit: bgpAudit,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      module?: "prompt_firewall" | "swift_ids" | "dora_incident" | "bgp_rpki" | "wallet_shield";
      prompt?: string;
      message?: FinancialMessageSample;
      incident?: DoraIncidentInput;
      bgp?: BgpRouteObservation;
      approval?: ContractCallInspectionInput;
    };

    switch (body.module) {
      case "prompt_firewall":
        return NextResponse.json(scanAiCopilotPrompt(body.prompt ?? ""));
      case "swift_ids":
        if (!body.message) {
          return NextResponse.json({ error: "Missing message payload" }, { status: 400 });
        }
        return NextResponse.json(inspectFinancialMessage(body.message));
      case "dora_incident":
        if (!body.incident) {
          return NextResponse.json({ error: "Missing incident payload" }, { status: 400 });
        }
        return NextResponse.json(classifyDoraIctIncident(body.incident));
      case "bgp_rpki":
        if (!body.bgp) {
          return NextResponse.json({ error: "Missing bgp observation" }, { status: 400 });
        }
        return NextResponse.json(evaluateBgpRpkiObservation(body.bgp));
      case "wallet_shield":
        if (!body.approval) {
          return NextResponse.json({ error: "Missing contract approval input" }, { status: 400 });
        }
        return NextResponse.json(inspectWalletApprovalRisk(body.approval));
      default:
        return NextResponse.json({ error: "Unknown FCDS module" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

