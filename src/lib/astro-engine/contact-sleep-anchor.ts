import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import { platformTopY } from "@/lib/astro-engine/config";
import { SLEEP_IDLE_ANIM_ID } from "@/lib/astro-engine/animations";
import type { ContactStoryPhase } from "@/lib/astro-engine/story-events";
import * as THREE from "three";

const _box = new THREE.Box3();
const _center = new THREE.Vector3();
const _hipsWorld = new THREE.Vector3();

export type ContactGroundingMode = "off" | "root-lock" | "sleep-anchor";

export type ContactSleepAnchorSample = {
  modelWorldY: number;
  hipsWorldY: number;
  feetMinWorldY: number;
  platformTopY: number;
  targetGroundY: number;
  measuredOffsetY: number;
};

/**
 * Contact sleep placement — hips-led anchor (lying/resting pose; feet are unreliable).
 * Measures once after sleep-idle blend settles; applied via fit.position.y only.
 */
export function sampleContactSleepAnchor(
  fit: THREE.Object3D,
  hips: THREE.Bone | null,
  config: AstroEngineConfig,
): ContactSleepAnchorSample {
  fit.updateMatrixWorld(true);
  _box.setFromObject(fit);
  const feetMinWorldY = _box.min.y;
  _box.getCenter(_center);
  const modelWorldY = _center.y;

  let hipsWorldY = modelWorldY;
  if (hips) {
    hips.getWorldPosition(_hipsWorld);
    hipsWorldY = _hipsWorld.y;
  }

  const topY = platformTopY(config);
  const gap = config.contactSleep.sleepBodyPlatformGap;
  const targetGroundY = topY + gap;
  const anchorY = hipsWorldY;
  const measuredOffsetY =
    targetGroundY - anchorY + config.contactSleep.sleepAnchorOffsetY;

  return {
    modelWorldY,
    hipsWorldY,
    feetMinWorldY,
    platformTopY: topY,
    targetGroundY,
    measuredOffsetY,
  };
}

export function resolveContactGroundingMode(
  contactSleepGrounded: boolean,
  contactSleepAnchorActive: boolean,
): ContactGroundingMode {
  if (contactSleepAnchorActive) return "sleep-anchor";
  if (contactSleepGrounded) return "root-lock";
  return "off";
}

/** Ramp sleep anchor with crossfade weight — avoids vertical pop bow → sleep-idle. */
export function contactSleepAnchorRamp(
  animId: string,
  contactActive: boolean,
  contactPhase: ContactStoryPhase,
  actionWeight: number,
): number {
  if (!contactActive || animId !== SLEEP_IDLE_ANIM_ID) return 0;
  if (contactPhase === "sleeping") return 1;
  if (contactPhase === "entering") {
    return THREE.MathUtils.smoothstep(actionWeight, 0.3, 0.92);
  }
  return 0;
}
