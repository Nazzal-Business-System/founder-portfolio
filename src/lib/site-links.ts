/**
 * Environment-driven external URLs for portfolio CTAs and site identity.
 * Keep all public URL resolution here — do not scatter process.env reads.
 */

export type ProjectLinkKey = "erp" | "pos" | "ims";

function trimEnv(value: string | undefined): string {
  return (value ?? "").trim();
}

/** Returns a safe absolute http(s) URL, or null when unset/invalid. */
export function resolvePublicUrl(raw: string | undefined): string | null {
  const value = trimEnv(raw);
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export const siteLinks = {
  /** Canonical portfolio origin (metadata, sitemap, self-link). */
  site: resolvePublicUrl(process.env.NEXT_PUBLIC_SITE_URL),
  erp: resolvePublicUrl(process.env.NEXT_PUBLIC_ERP_URL),
  pos: resolvePublicUrl(process.env.NEXT_PUBLIC_POS_URL),
  ims: resolvePublicUrl(process.env.NEXT_PUBLIC_IMS_URL),
  nbsWebsite: resolvePublicUrl(process.env.NEXT_PUBLIC_NBS_WEBSITE_URL),
  github: resolvePublicUrl(process.env.NEXT_PUBLIC_GITHUB_URL),
  linkedin: resolvePublicUrl(process.env.NEXT_PUBLIC_LINKEDIN_URL),
} as const;

/**
 * Production-safe site origin: explicit env, else Vercel system URL, else null.
 * Never hardcodes a deployment hostname.
 */
export function resolveSiteOrigin(): string | null {
  if (siteLinks.site) return siteLinks.site.replace(/\/$/, "");
  const vercel = trimEnv(process.env.VERCEL_URL);
  if (!vercel) return null;
  return `https://${vercel.replace(/^https?:\/\//, "")}`;
}

const PROJECT_URL_BY_LABEL: Record<string, string | null> = {
  ERP: siteLinks.erp,
  POS: siteLinks.pos,
  IMS: siteLinks.ims,
};

const OPEN_LABEL_BY_NODE: Record<string, string> = {
  ERP: "Open ERP",
  POS: "Open POS",
  IMS: "Open IMS",
};

export function getProjectOpenUrl(nodeLabel: string): string | null {
  return PROJECT_URL_BY_LABEL[nodeLabel] ?? null;
}

export function getProjectOpenLabel(nodeLabel: string): string {
  return OPEN_LABEL_BY_NODE[nodeLabel] ?? `Open ${nodeLabel}`;
}

export const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
