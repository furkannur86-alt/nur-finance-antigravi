import type { Metadata } from "next";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export const metadata: Metadata = {
  title: `Datenschutzerklärung / GDPR Privacy — ${LEGAL_ENTITY.brandName}`,
  description: `GDPR / DSGVO privacy policy and data protection notice for ${LEGAL_ENTITY.brandName} (${LEGAL_ENTITY.canonicalOrigin}).`,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
