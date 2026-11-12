import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/callback", "/messages/", "/terminal?*"],
      },
    ],
    sitemap: "https://nurfinans.com/sitemap.xml",
  };
}
