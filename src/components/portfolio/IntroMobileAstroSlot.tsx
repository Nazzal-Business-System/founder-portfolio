"use client";

import { MobileAstroStage } from "@/components/portfolio/mobile-astro/MobileAstroStage";
import { useViewportTier } from "@/hooks/use-lg-desktop";

/**
 * Mount mobile-light Astro only on the mobile/tablet tier.
 * Never rely on CSS `lg:hidden` — that still creates a WebGL context.
 */
export function IntroMobileAstroSlot() {
  const tier = useViewportTier();
  if (tier !== "mobile") return null;

  return (
    <div className="mt-6 mb-1">
      <MobileAstroStage />
    </div>
  );
}
