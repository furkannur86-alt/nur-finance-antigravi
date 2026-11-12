import type { MetadataRoute } from "next";
import { REGIONAL_DISTRIBUTION_MATRIX } from "@/lib/media/omnichannelCatalog";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = LEGAL_ENTITY.canonicalOrigin;
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);

  const regionalReportEntries: MetadataRoute.Sitemap =
    REGIONAL_DISTRIBUTION_MATRIX.map((spec) => ({
      url: `${base}/reports/${spec.region}/${todayIso}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    }));

  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/earth`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/terminal`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/reports`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/media`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${base}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/cyber-defense`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/enterprise`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/status`, lastModified: now, changeFrequency: "hourly", priority: 0.6 },
    ...regionalReportEntries,
    { url: `${base}${LEGAL_ENTITY.legalRoutes.impressum}`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}${LEGAL_ENTITY.legalRoutes.privacy}`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}${LEGAL_ENTITY.legalRoutes.terms}`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}${LEGAL_ENTITY.legalRoutes.disclaimer}`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}${LEGAL_ENTITY.legalRoutes.cancel}`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/widerruf`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
