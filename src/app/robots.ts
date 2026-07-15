import type { MetadataRoute } from "next";
import { resolveSiteOrigin } from "@/lib/site-links";

export default function robots(): MetadataRoute.Robots {
  const host = resolveSiteOrigin() ?? undefined;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: host ? `${host}/sitemap.xml` : undefined,
    host,
  };
}
