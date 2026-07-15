import type { AstroEngineConfig } from "@/lib/astro-engine/config";

/** Frozen portfolio defaults — rig Y snaps via foot-lock on load. */
export const PORTFOLIO_ASTRO_CONFIG: AstroEngineConfig = {
  playing: true,
  animSpeed: 1,
  astro: {
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    rotationY: -0.42,
  },
  platform: {
    y: -1.2,
    size: 1.05,
    offsetX: 0,
    offsetZ: 0,
  },
  camera: {
    position: [0, 0.42, 4.85],
    lookAt: [0, -0.12, 0],
    fov: 40,
  },
  effects: {
    glowIntensity: 0.52,
    particlesEnabled: true,
  },
  cursorTracking: {
    headTrackingEnabled: true,
    headYawMax: 0.65,
    headPitchMax: 0.32,
    headSmoothing: 0.09,
    cursorIntensity: 1.15,
  },
  life: {
    lifeEnabled: true,
    breathingEnabled: true,
    curiosityEnabled: true,
    idleGlanceEnabled: true,
  },
  dance: {
    danceEnabled: true,
    excitementThreshold: 5,
    sensitivity: 0.9,
    minMoveSpeed: 0.012,
    requiredWiggles: 5,
    wiggleWindowMs: 1800,
    cooldownSec: 8,
  },
  contactSleep: {
    enabled: true,
    playBow: true,
    glowDimTarget: 0.24,
    reversible: true,
    reducedMotionPolicy: "sleep",
    sleepAnchorOffsetY: -0.035,
    sleepBodyPlatformGap: 0.04,
    glowDimSpeed: 0.72,
    anchorSettleSpeed: 2.1,
  },
};
