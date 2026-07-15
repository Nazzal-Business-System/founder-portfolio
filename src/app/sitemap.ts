import type { MetadataRoute } from "next";
import { resolveSiteOrigin } from "@/lib/site-links";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = resolveSiteOrigin();
  if (!base) return [];

  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
