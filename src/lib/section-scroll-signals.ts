import type { SectionId } from "@/lib/sections";
import { getSectionIndex, SECTIONS } from "@/lib/sections";
import { scrollSignals } from "@/lib/scroll-signals";

export function syncScrollSignals(
  activeSectionId: SectionId,
  isTransitioning: boolean,
  transitionProgress: number,
): void {
  const index = getSectionIndex(activeSectionId);
  const maxIndex = SECTIONS.length - 1;

  scrollSignals.activeSectionId = activeSectionId;
  scrollSignals.activeSectionIndex = index;
  scrollSignals.pageProgress = maxIndex > 0 ? index / maxIndex : 0;

  if (activeSectionId === "contact") {
    scrollSignals.sectionProgress = isTransitioning ? transitionProgress : 1;
  } else {
    scrollSignals.sectionProgress = isTransitioning ? transitionProgress : 1;
  }

  if (activeSectionId === "intro" && !isTransitioning) {
    scrollSignals.heroProgress = 0;
  } else if (activeSectionId === "intro" && isTransitioning) {
    scrollSignals.heroProgress = transitionProgress;
  } else {
    scrollSignals.heroProgress = 1;
  }
}

export function resetScrollSignals(): void {
  scrollSignals.pageProgress = 0;
  scrollSignals.heroProgress = 0;
  scrollSignals.activeSectionIndex = 0;
  scrollSignals.activeSectionId = "intro";
  scrollSignals.sectionProgress = 0;
}
