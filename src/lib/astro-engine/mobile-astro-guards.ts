"use client";

/**
 * Decide whether the branded CSS fallback should replace WebGL Astro.
 * WebGL support is checked separately by the stage host.
 */
export function shouldPreferMobileAstroFallback(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  try {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
      deviceMemory?: number;
    };

    if (nav.connection?.saveData) return true;

    const type = nav.connection?.effectiveType;
    if (type === "slow-2g" || type === "2g") return true;

    if (typeof nav.deviceMemory === "number" && nav.deviceMemory > 0 && nav.deviceMemory <= 2) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

export { checkWebGLSupport } from "@/lib/webgl-support";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function logMobileAstroDevError(message: string, error?: unknown) {
  if (process.env.NODE_ENV !== "development") return;
  if (error !== undefined) {
    console.error(`[MobileAstro] ${message}`, error);
    return;
  }
  console.error(`[MobileAstro] ${message}`);
}
