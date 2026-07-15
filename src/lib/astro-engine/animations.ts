import { CHARACTERS } from "@/lib/astro-engine/character-registry";

export type AstroAnimId = (typeof CHARACTERS.astro.animations)[number]["id"];

export const DEFAULT_ANIM_ID: AstroAnimId = "idle-3";

export const WAVE_ANIM_ID: AstroAnimId = "big-wave-hello";

export const BOW_ANIM_ID: AstroAnimId = "formal-bow";

export const DANCE_ANIM_ID: AstroAnimId = "funny-dancing";

export const WAKE_UP_ANIM_ID: AstroAnimId = "wake-up-look-up";

export const STAND_UP_ANIM_ID: AstroAnimId = "stand-up";

export const EXERCISE_ANIM_ID: AstroAnimId = "jumping-jacks";

/** Contact-section sleep loop — registered for future use only. */
export const SLEEP_IDLE_ANIM_ID: AstroAnimId = "sleep-idle";

const LOOP_ANIM_IDS = new Set<AstroAnimId>([
  "idle-3",
  "walk-slow-look-around",
  "walking",
  "running",
  "shake-it-off-dance",
  "sleep",
  "sleep-idle",
]);

export function isAnimLoop(id: string): boolean {
  return LOOP_ANIM_IDS.has(id as AstroAnimId);
}

export function isAnimOneShot(id: string): boolean {
  return !isAnimLoop(id);
}
