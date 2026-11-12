import type { Metadata } from "next";
import Sprint4VerticalsPanel from "@/components/verticals/Sprint4VerticalsPanel";

export const metadata: Metadata = {
  title: "Enterprise & Sovereign Verticals | NUR Finance",
  description:
    "Institutional ESG/CSRD, DORA/MiCA RegTech, Sovereign OSINT Tier I, Subsurface Reserves, and NUR-FCDS Cyber Defense telemetry. Request a Sovereign Brief.",
};

export default function EnterpriseVerticalsPage() {
  return <Sprint4VerticalsPanel />;
}

