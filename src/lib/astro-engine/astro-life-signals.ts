import type { AstroBehaviorDebug, AstroBehaviorState } from "@/lib/astro-engine/astro-behavior";

export type AstroDanceDebug = {
  insideDanceZone: boolean;
  excitement: number;
  wiggleCount: number;
  cooldown: number;
  danceTriggers: number;
};

/** Shared life-layer signals for effects + dev debug (portfolio engine only). */
export const astroLifeSignals: {
  breathingPhase: number;
  glowPulse: number;
  debug: AstroBehaviorDebug;
  dance: AstroDanceDebug;
} = {
  breathingPhase: 0,
  glowPulse: 0,
  debug: {
    behaviorState: "idle" as AstroBehaviorState,
    nextIdleGlanceIn: 0,
    breathingPhase: 0,
  },
  dance: {
    insideDanceZone: false,
    excitement: 0,
    wiggleCount: 0,
    cooldown: 0,
    danceTriggers: 0,
  },
};

export function publishAstroLifeSignals(
  debug: AstroBehaviorDebug,
  glowPulse: number,
  dance?: Partial<AstroDanceDebug>,
) {
  astroLifeSignals.breathingPhase = debug.breathingPhase;
  astroLifeSignals.glowPulse = glowPulse;
  astroLifeSignals.debug = debug;
  if (dance) {
    astroLifeSignals.dance = { ...astroLifeSignals.dance, ...dance };
  }
}
