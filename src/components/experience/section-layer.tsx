"use client";

import type { SectionNavigatorSnapshot } from "@/lib/section-navigator-motion";
import {
  getSectionLayerMotion,
  shouldRenderSectionLayer,
} from "@/lib/section-navigator-motion";
import { portfolioAstroStripWidthCss } from "@/lib/astro-engine/portfolio-anchor";
import type { SectionId } from "@/lib/sections";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type SectionLayerProps = {
  sectionId: SectionId;
  state: SectionNavigatorSnapshot;
  className?: string;
  children: ReactNode;
};

export function SectionLayer({
  sectionId,
  state,
  className,
  children,
}: SectionLayerProps) {
  if (!shouldRenderSectionLayer(sectionId, state)) {
    return null;
  }

  const motion = getSectionLayerMotion(sectionId, state);
  const astroSafePad = portfolioAstroStripWidthCss();
  const isPrimary =
    sectionId === state.activeSectionId &&
    (!state.isTransitioning || motion.opacity > 0.55);

  if (!motion.visible) {
    return null;
  }

  const isSettled =
    !state.isTransitioning || state.previousSectionId === null;

  return (
    <section
      id={sectionId}
      data-section={sectionId}
      data-section-role={
        state.isTransitioning && sectionId === state.previousSectionId
          ? "previous"
          : "active"
      }
      aria-hidden={!isPrimary}
      className={cn(
        "absolute inset-0 overflow-hidden will-change-[opacity,transform] lg:[padding-right:var(--astro-safe-pad)]",
        className,
      )}
      style={{
        opacity: isSettled && sectionId === state.activeSectionId ? 1 : motion.opacity,
        transform: `translate3d(0, ${motion.translateY}px, 0)`,
        pointerEvents: motion.pointerEvents ? "auto" : "none",
        zIndex: motion.zIndex,
        ["--astro-safe-pad" as string]: astroSafePad,
      }}
    >
      <div className="flex h-full w-full items-center px-6 pt-16 pb-12 sm:px-10 sm:pt-20 sm:pb-14 lg:px-14 xl:px-16">
        <div className="w-full lg:max-w-[min(100%,68vw)]">{children}</div>
      </div>
    </section>
  );
}
