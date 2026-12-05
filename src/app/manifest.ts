import type { MetadataRoute } from "next";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${LEGAL_ENTITY.brandName} — Sovereign Financial Intelligence`,
    short_name: LEGAL_ENTITY.brandName,
    description:
      "Institutional 3D Geo-Financial Terminal, Quant Risk Analytics & Cyber Defense Intelligence.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#05070b",
    theme_color: "#dc2626",
    categories: ["finance", "business"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
