import type { MetadataRoute } from "next";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${LEGAL_ENTITY.brandName} — Sovereign Geo-Financial Intelligence`,
    short_name: LEGAL_ENTITY.brandName,
    description:
      "Institutional 3D Geo-Financial Terminal, Quant Risk Analytics & Globe-Newsroom Intelligence.",
    start_url: "/terminal",
    display: "standalone",
    background_color: "#030712",
    theme_color: "#00c896",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

