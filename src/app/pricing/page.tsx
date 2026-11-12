import type { Metadata } from "next";
import PricingPageClient from "./PricingPageClient";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "NUR Finance platformu fiyatlandirma planlari. Explorer, Smart Mining, Analyst, Quant Pro ve kurumsal secenekler.",
};

export default function PricingPage() {
  return <PricingPageClient />;
}
