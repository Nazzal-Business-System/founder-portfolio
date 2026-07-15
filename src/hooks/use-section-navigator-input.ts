"use client";

import { useAstroTour } from "@/contexts/astro-tour-context";
import { useSectionNavigator } from "@/contexts/section-navigator-context";
import { useLgDesktop } from "@/hooks/use-lg-desktop";
import { isSectionId } from "@/lib/sections";
import { astroTourSignals } from "@/lib/astro-tour/astro-tour-signals";
import { evaluateWheelNavigation } from "@/lib/section-wheel-input";
import { useEffect } from "react";

/**
 * Desktop-only section paging input.
 * Mobile/tablet use native document scroll — no overflow lock, no wheel ownership.
 */
export function useSectionNavigatorInput() {
  const isDesktop = useLgDesktop();
  const { navigateByDirection, navigateTo } = useSectionNavigator();
  const { isTourActive, exitTour } = useAstroTour();

  useEffect(() => {
    if (!isDesktop) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onWheel = (event: WheelEvent) => {
      if (astroTourSignals.disableWheelNavigation || isTourActive) {
        event.preventDefault();
        return;
      }

      const decision = evaluateWheelNavigation(event);
      if (!decision) return;

      navigateByDirection(decision.direction);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTourActive) return;

      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (
        event.key === "ArrowDown" ||
        event.key === "PageDown" ||
        (event.key === " " && !event.shiftKey)
      ) {
        event.preventDefault();
        navigateByDirection(1);
        return;
      }

      if (
        event.key === "ArrowUp" ||
        event.key === "PageUp" ||
        (event.key === " " && event.shiftKey)
      ) {
        event.preventDefault();
        navigateByDirection(-1);
        return;
      }

      if (event.key === "Home") {
        event.preventDefault();
        navigateTo("intro");
        return;
      }

      if (event.key === "End") {
        event.preventDefault();
        navigateTo("contact");
      }
    };

    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;

      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const sectionId = href.slice(1);
      if (!isSectionId(sectionId)) return;

      event.preventDefault();

      if (isTourActive) {
        exitTour();
      }

      navigateTo(sectionId);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onAnchorClick);

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onAnchorClick);
    };
  }, [exitTour, isDesktop, isTourActive, navigateByDirection, navigateTo]);
}
