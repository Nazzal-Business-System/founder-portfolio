/** Lightweight module signals for Astro engine gating — not an animation state machine. */
export const astroTourSignals = {
  isActive: false,
  disableWheelNavigation: false,
  disableDance: false,
};

export function setAstroTourSignals(active: boolean) {
  astroTourSignals.isActive = active;
  astroTourSignals.disableWheelNavigation = active;
  astroTourSignals.disableDance = active;
}
