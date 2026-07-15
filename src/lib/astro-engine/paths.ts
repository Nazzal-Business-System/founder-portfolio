import { resolveModelPath } from "@/lib/astro-engine/character-registry";
import {
  BOW_ANIM_ID,
  DEFAULT_ANIM_ID,
  DANCE_ANIM_ID,
  EXERCISE_ANIM_ID,
  SLEEP_IDLE_ANIM_ID,
  STAND_UP_ANIM_ID,
  WAKE_UP_ANIM_ID,
  WAVE_ANIM_ID,
  type AstroAnimId,
} from "@/lib/astro-engine/animations";

export function resolveEngineAnimPath(animationId: string): string {
  return resolveModelPath("astro", animationId);
}

/**
 * Idle mesh + wake (intro sleep pose) — required before first visible frame.
 * Suspense / reveal must not complete on idle alone (avoids standing flash).
 */
export const ENGINE_CRITICAL_PRELOAD_PATHS = [
  resolveEngineAnimPath(DEFAULT_ANIM_ID),
  resolveEngineAnimPath(WAKE_UP_ANIM_ID),
] as const;

/** Secondary clips — progressive load after intro sleep is visible. */
export const ENGINE_SECONDARY_ANIM_ENTRIES: ReadonlyArray<{
  id: AstroAnimId;
  path: string;
}> = [
  { id: WAVE_ANIM_ID, path: resolveEngineAnimPath(WAVE_ANIM_ID) },
  { id: BOW_ANIM_ID, path: resolveEngineAnimPath(BOW_ANIM_ID) },
  { id: DANCE_ANIM_ID, path: resolveEngineAnimPath(DANCE_ANIM_ID) },
  { id: STAND_UP_ANIM_ID, path: resolveEngineAnimPath(STAND_UP_ANIM_ID) },
  { id: EXERCISE_ANIM_ID, path: resolveEngineAnimPath(EXERCISE_ANIM_ID) },
  { id: SLEEP_IDLE_ANIM_ID, path: resolveEngineAnimPath(SLEEP_IDLE_ANIM_ID) },
];

export const ENGINE_SECONDARY_PRELOAD_PATHS = ENGINE_SECONDARY_ANIM_ENTRIES.map(
  (entry) => entry.path,
);

/** All portfolio engine clips (critical + secondary). */
export const ENGINE_PRELOAD_PATHS = [
  ...ENGINE_CRITICAL_PRELOAD_PATHS,
  ...ENGINE_SECONDARY_PRELOAD_PATHS,
];
