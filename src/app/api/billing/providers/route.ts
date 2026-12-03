import { NextResponse } from "next/server";
import { getPaymentProviderCatalog } from "@/lib/billing/multiRailProviders";

export async function GET() {
  return NextResponse.json(
    {
      providers: getPaymentProviderCatalog(),
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
