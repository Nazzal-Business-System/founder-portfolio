import type { SectionId } from "@/lib/sections";

/** One wheel gesture threshold (deltaY). */
export const SECTION_WHEEL_THRESHOLD = 12;

/** Section transition duration. */
export const SECTION_TRANSITION_MS = 600;

/** Lock after transition completes (buffer so one wheel gesture = one section). */
export const SECTION_TRANSITION_COOLDOWN_MS = 320;

export type SectionTransitionDirection = 1 | -1;

export type SectionNavigatorSnapshot = {
  activeSectionId: SectionId;
  previousSectionId: SectionId | null;
  isTransitioning: boolean;
  transitionDirection: SectionTransitionDirection;
  transitionProgress: number;
};

export type SectionLayerMotion = {
  opacity: number;
  translateY: number;
  /** Kept for API compatibility — always 0 (filters stall WebGL during scroll). */
  blur: number;
  visible: boolean;
  pointerEvents: boolean;
  zIndex: number;
};

export function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

const HIDDEN_LAYER: SectionLayerMotion = {
  opacity: 0,
  translateY: 0,
  blur: 0,
  visible: false,
  pointerEvents: false,
  zIndex: 0,
};

export function shouldRenderSectionLayer(
  sectionId: SectionId,
  state: SectionNavigatorSnapshot,
): boolean {
  if (!state.isTransitioning) {
    return sectionId === state.activeSectionId;
  }

  return (
    sectionId === state.activeSectionId ||
    sectionId === state.previousSectionId
  );
}

export function getSectionLayerMotion(
  sectionId: SectionId,
  state: SectionNavigatorSnapshot,
): SectionLayerMotion {
  if (!shouldRenderSectionLayer(sectionId, state)) {
    return HIDDEN_LAYER;
  }

  const {
    activeSectionId,
    previousSectionId,
    isTransitioning,
    transitionDirection,
    transitionProgress,
  } = state;

  if (!isTransitioning || previousSectionId === null) {
    return {
      opacity: 1,
      translateY: 0,
      blur: 0,
      visible: true,
      pointerEvents: true,
      zIndex: 20,
    };
  }

  const t = easeOutCubic(transitionProgress);
  const offset = 24;

  if (sectionId === previousSectionId) {
    const opacity = 1 - t;
    return {
      opacity,
      translateY: -transitionDirection * offset * t,
      blur: 0,
      visible: opacity > 0.02,
      pointerEvents: false,
      zIndex: 15,
    };
  }

  if (sectionId === activeSectionId) {
    return {
      opacity: t,
      translateY: transitionDirection * offset * (1 - t),
      blur: 0,
      visible: t > 0.02,
      pointerEvents: t > 0.9,
      zIndex: 20,
    };
  }

  return HIDDEN_LAYER;
}
