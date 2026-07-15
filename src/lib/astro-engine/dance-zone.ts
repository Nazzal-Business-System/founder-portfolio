/** Expanded screen-space zone for cursor-dance excitement (NDC). */
export const DANCE_ZONE_WIDTH_EXPAND = 1.8;
export const DANCE_ZONE_HEIGHT_EXPAND = 1.6;
/** Minimum half-axis in pixels so the zone stays generous on screen. */
export const DANCE_ZONE_MIN_RADIUS_PX = 240;

export type DanceZoneNdc = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
};

export type DanceZoneScreen = {
  left: number;
  top: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  radius: number;
};

export function computeDanceZoneNdc(
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  viewport: { width: number; height: number },
): DanceZoneNdc {
  const centerX = (bounds.minX + bounds.maxX) * 0.5;
  const centerY = (bounds.minY + bounds.maxY) * 0.5;
  const halfW = ((bounds.maxX - bounds.minX) * 0.5) * DANCE_ZONE_WIDTH_EXPAND;
  const halfH = ((bounds.maxY - bounds.minY) * 0.5) * DANCE_ZONE_HEIGHT_EXPAND;

  const minRadiusNdcX = DANCE_ZONE_MIN_RADIUS_PX / (viewport.width * 0.5);
  const minRadiusNdcY = DANCE_ZONE_MIN_RADIUS_PX / (viewport.height * 0.5);

  const radiusX = Math.max(halfW, minRadiusNdcX);
  const radiusY = Math.max(halfH, minRadiusNdcY);

  return {
    minX: centerX - radiusX,
    maxX: centerX + radiusX,
    minY: centerY - radiusY,
    maxY: centerY + radiusY,
    centerX,
    centerY,
    radiusX,
    radiusY,
  };
}

export function isCursorInDanceZone(
  mouse: { x: number; y: number },
  zone: DanceZoneNdc,
): boolean {
  const inRect =
    mouse.x >= zone.minX &&
    mouse.x <= zone.maxX &&
    mouse.y >= zone.minY &&
    mouse.y <= zone.maxY;
  if (inRect) return true;

  const dx = (mouse.x - zone.centerX) / zone.radiusX;
  const dy = (mouse.y - zone.centerY) / zone.radiusY;
  return dx * dx + dy * dy <= 1;
}

export function danceZoneToScreen(
  zone: DanceZoneNdc,
  viewport: { width: number; height: number },
): DanceZoneScreen {
  const left = ((zone.minX + 1) * 0.5) * viewport.width;
  const right = ((zone.maxX + 1) * 0.5) * viewport.width;
  const top = ((1 - zone.maxY) * 0.5) * viewport.height;
  const bottom = ((1 - zone.minY) * 0.5) * viewport.height;
  const centerX = ((zone.centerX + 1) * 0.5) * viewport.width;
  const centerY = ((1 - zone.centerY) * 0.5) * viewport.height;
  const radius = Math.max(zone.radiusX * viewport.width * 0.5, zone.radiusY * viewport.height * 0.5);

  return {
    left,
    top,
    width: right - left,
    height: bottom - top,
    centerX,
    centerY,
    radius,
  };
}
