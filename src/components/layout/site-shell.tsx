"use client";

import { BackgroundOrbs } from "@/components/layout/background-orbs";
import { AstroAssetPreloader } from "@/components/portfolio/AstroAssetPreloader";
import { PortfolioAstroGuide } from "@/components/portfolio/PortfolioAstroGuide";
import { PortfolioCanvas } from "@/components/three/portfolio-canvas";
import { SiteHeader } from "@/components/layout/site-header";
import { TourSpotlightHost } from "@/components/tour/tour-spotlight-host";
import { AstroTourProvider } from "@/contexts/astro-tour-context";
import { SectionNavigatorProvider } from "@/contexts/section-navigator-context";
import { WorkSceneProvider } from "@/contexts/work-scene-context";
import { useViewportTier } from "@/hooks/use-lg-desktop";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type SiteShellProps = {
  children: ReactNode;
  className?: string;
};

function DesktopChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <AstroAssetPreloader />
      <TourSpotlightHost />
      <PortfolioCanvas />
      <PortfolioAstroGuide />
      {children}
    </>
  );
}

/**
 * Gate WebGL chrome on viewport tier so desktop and mobile-light Astro never coexist.
 */
export function SiteShell({ children, className }: SiteShellProps) {
  const tier = useViewportTier();
  const desktopActive = tier === "desktop";

  return (
    <div
      className={cn(
        "relative bg-[#09090b] text-zinc-100",
        desktopActive ? "h-[100dvh] max-h-[100svh] overflow-hidden" : "min-h-dvh overflow-x-hidden",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <BackgroundOrbs />
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="bg-noise absolute inset-0 opacity-[0.35]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(120,119,198,0.08),_transparent_50%)]" />
      </div>

      <SectionNavigatorProvider>
        <WorkSceneProvider>
          <AstroTourProvider>
            <SiteHeader />
            {desktopActive ? (
              <DesktopChrome>
                <main className="relative z-10 h-full">{children}</main>
              </DesktopChrome>
            ) : (
              <main className="relative z-10 min-h-dvh pb-10">{children}</main>
            )}
          </AstroTourProvider>
        </WorkSceneProvider>
      </SectionNavigatorProvider>
    </div>
  );
}
