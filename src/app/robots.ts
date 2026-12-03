import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "GPTBot",
          "CCBot",
          "ClaudeBot",
          "Bytespider",
          "Amazonbot",
          "Applebot-Extended",
          "Google-Extended",
          "AhrefsBot",
          "SemrushBot",
          "MJ12bot",
          "DotBot",
        ],
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: ["/", "/landing", "/pricing", "/about", "/enterprise", "/legal/", "/impressum", "/agb"],
        disallow: ["/api/", "/admin/", "/terminal", "/earth", "/reports", "/status", "/auth/"],
      },
    ],
    sitemap: "https://nurfinance.com/sitemap.xml",
  };
}
