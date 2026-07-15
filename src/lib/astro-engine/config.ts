/** Minimal engine config for portfolio integration (M1: idle + platform only). */
export type AstroEngineConfig = {
  playing: boolean;
  animSpeed: number;
  astro: {
    x: number;
    y: number;
    z: number;
    scale: number;
    rotationY: number;
  };
  platform: {
    y: number;
    size: number;
    offsetX: number;
    offsetZ: number;
  };
  camera: {
    position: [number, number, number];
    lookAt: [number, number, number];
    fov: number;
  };
  effects: {
    glowIntensity: number;
    particlesEnabled: boolean;
  };
  cursorTracking: {
    headTrackingEnabled: boolean;
    headYawMax: number;
    headPitchMax: number;
    headSmoothing: number;
    cursorIntensity: number;
  };
  life: {
    lifeEnabled: boolean;
    breathingEnabled: boolean;
    curiosityEnabled: boolean;
    idleGlanceEnabled: boolean;
  };
  dance: {
    danceEnabled: boolean;
    excitementThreshold: number;
    sensitivity: number;
    minMoveSpeed: number;
    requiredWiggles: number;
    wiggleWindowMs: number;
    cooldownSec: number;
  };
  contactSleep: {
    enabled: boolean;
    playBow: boolean;
    glowDimTarget: number;
    reversible: boolean;
    reducedMotionPolicy: "sleep" | "idle" | "skip";
    /** Manual Y tune on top of measured sleep anchor (fit.local Y). */
    sleepAnchorOffsetY: number;
    /** Hips target height above platform top when calibrating sleep anchor. */
    sleepBodyPlatformGap: number;
    /** Glow dim lerp speed — lower = calmer fade (per-second factor). */
    glowDimSpeed: number;
    /** Sleep anchor settle lerp speed after calibration. */
    anchorSettleSpeed: number;
  };
};

export type AstroLifeConfig = AstroEngineConfig["life"];

export type AstroDanceConfig = AstroEngineConfig["dance"];

/** Excitement gain multiplier for wiggle burst (portfolio dance). */
export const ENGINE_DANCE_EXCITEMENT_GAIN = 22;

/** Direction-change dot threshold for wiggle detection. */
export const ENGINE_DANCE_WIGGLE_DIR_DOT = 0.35;

/** Model fit height in world units. */
export const ENGINE_FIT_HEIGHT = 1.72;

export function platformWorldXZ(config: AstroEngineConfig) {
  return {
    x: config.astro.x + config.platform.offsetX,
    z: config.astro.z + config.platform.offsetZ,
  };
}

export function platformTopY(config: AstroEngineConfig): number {
  // AstroPlatform: cylinder top is at `platform.y`; visible disk sits at +0.001.
  // This is the single authoritative ground plane for sleep + standing.
  return config.platform.y + 0.001;
}
