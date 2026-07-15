/** Character body contact + intro sleep placement against the platform plane. */

import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import { platformTopY } from "@/lib/astro-engine/config";
import * as THREE from "three";

const _meshBox = new THREE.Box3();

/**
 * Intentional visual clearance above the platform top (world Y units).
 * Keeps the sleeping body resting ON the pad, never intersecting it.
 */
export const INTRO_SLEEP_SURFACE_GAP = 0.02;

/**
 * Intro sleep / standing ground blend results.
 *
 * Coordinate space: Three.js **world Y**, same frame as `platformTopY(config)`.
 * Platform top = AstroPlatform visible disk (`config.platform.y + 0.001`).
 *
 * `sleepGroundY` is applied as `fit.position.y` (local to the fit group) so
 * world contact rises onto the pad. Standing uses foot-lock on `config.astro.y`
 * with `fit.position.y = 0` (`standingGroundY`).
 */
export type IntroGroundSample = {
  /** Platform top in world Y. */
  platformTopWorldY: number;
  /** Lowest character-body mesh point in world Y (fit.y temporarily 0). */
  contactMinWorldY: number;
  /**
   * Pose-specific fit.local Y that places contactMin on the pad + gap.
   * Documented measured formula:
   *   sleepGroundY = (platformTopWorldY + INTRO_SLEEP_SURFACE_GAP) - contactMinWorldY
   */
  sleepGroundY: number;
  /** Standing uses fit.y = 0 once foot-lock owns rig Y. */
  standingGroundY: number;
};

function isMeasurableBodyMesh(obj: THREE.Object3D): obj is THREE.Mesh {
  if (!(obj instanceof THREE.Mesh) && !(obj instanceof THREE.SkinnedMesh)) return false;
  if (!obj.visible) return false;
  if (/helper|collider|hitbox|debug|shadow|effect/i.test(obj.name)) return false;
  return true;
}

/**
 * Lowest intended body contact for the current pose — character meshes only.
 * Excludes helpers/effects and does not include the platform (platform is a sibling).
 */
export function measureCharacterBodyContactMinY(root: THREE.Object3D): number {
  root.updateMatrixWorld(true);
  let minY = Infinity;

  root.traverse((obj) => {
    if (!isMeasurableBodyMesh(obj)) return;
    _meshBox.setFromObject(obj);
    if (_meshBox.isEmpty()) return;
    if (_meshBox.min.y < minY) minY = _meshBox.min.y;
  });

  return Number.isFinite(minY) ? minY : 0;
}

/**
 * Measure intro sleep placement after wake frame 0 is applied and matrices updated.
 * Caller must set `fit.position.y = 0` and update the mixer before calling.
 */
export function sampleIntroSleepGround(
  fit: THREE.Object3D,
  config: AstroEngineConfig,
): IntroGroundSample {
  fit.updateMatrixWorld(true);

  const platformTopWorldY = platformTopY(config);
  const contactMinWorldY = measureCharacterBodyContactMinY(fit);
  const sleepGroundY =
    platformTopWorldY + INTRO_SLEEP_SURFACE_GAP - contactMinWorldY;

  return {
    platformTopWorldY,
    contactMinWorldY,
    sleepGroundY,
    standingGroundY: 0,
  };
}

/** Wake clip progress 0→1 for sleep→standing ground blend. */
export function introWakeGroundBlend(progress01: number): number {
  const t = Math.min(1, Math.max(0, progress01));
  return t * t * (3 - 2 * t);
}

export function isIntroSleepGroundingPhase(phase: string): boolean {
  return phase === "wake-up" || phase === "bridge" || phase === "pending";
}
