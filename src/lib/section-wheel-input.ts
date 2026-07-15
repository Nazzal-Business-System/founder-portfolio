/** Wheel → section navigation. One meaningful gesture advances one section. */

export type WheelNavigationDecision = {
  direction: 1 | -1;
};

/**
 * Immediate wheel → section mapping.
 * No accumulation thresholds or artificial dampening — any non-zero delta counts.
 */
export function evaluateWheelNavigation(event: WheelEvent): WheelNavigationDecision | null {
  if (event.deltaY === 0) return null;
  return { direction: event.deltaY > 0 ? 1 : -1 };
}
