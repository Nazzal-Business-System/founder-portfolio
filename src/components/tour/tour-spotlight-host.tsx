"use client";

import { TourSpotlight } from "@/components/tour/tour-spotlight";
import { useAstroTour } from "@/contexts/astro-tour-context";

export function TourSpotlightHost() {
  const { isTourActive, tourStatus, highlightedTargets } = useAstroTour();

  return (
    <TourSpotlight
      active={isTourActive && tourStatus === "presenting"}
      targets={highlightedTargets}
    />
  );
}
