import {
  decayLook,
  lookOffsetQuaternion,
  ndcToLookPitch,
  ndcToLookYaw,
  slerpLook,
  type NdcPointer,
} from "@/lib/astro-engine/cursor-ndc";
import * as THREE from "three";

/** Ignore raw cursor movement below this NDC distance (reduces tremble). */
export const HEAD_MOUSE_DEADZONE = 0.015;

export const HEAD_LOOK_EPSILON = 0.004;

export type HeadTrackingTuning = {
  yawMax: number;
  pitchMax: number;
  smoothing: number;
  intensity: number;
};

export const DEFAULT_HEAD_TRACKING_TUNING: HeadTrackingTuning = {
  yawMax: 0.65,
  pitchMax: 0.32,
  smoothing: 0.09,
  intensity: 1.15,
};

export type IdleLookBones = {
  head: THREE.Bone | null;
  headName: string;
  candidates: string[];
};

export type IdleHeadBind = {
  headQuat: THREE.Quaternion;
  headStored: boolean;
};

export type SmoothLook = { yaw: number; pitch: number };

export type HeadMouseFilter = {
  filtered: NdcPointer;
  lastRaw: NdcPointer;
};

export type HeadLookState = {
  smooth: SmoothLook;
  mouseFilter: HeadMouseFilter;
  appliedQuat: THREE.Quaternion;
};

const HEAD_PRIORITY = [/^mixamorigHead$/i, /^Head$/i, /^head$/i];

const _offsetQuat = new THREE.Quaternion();
const _targetQuat = new THREE.Quaternion();

function pickBone(bones: THREE.Bone[], patterns: RegExp[]): THREE.Bone | null {
  for (const pattern of patterns) {
    const hit = bones.find((b) => pattern.test(b.name));
    if (hit) return hit;
  }
  return null;
}

export function createHeadLookState(): HeadLookState {
  return {
    smooth: { yaw: 0, pitch: 0 },
    mouseFilter: { filtered: { x: 0, y: 0 }, lastRaw: { x: 0, y: 0 } },
    appliedQuat: new THREE.Quaternion(),
  };
}

/** Discover Head bone only; list candidates for debug. */
export function discoverIdleLookBones(root: THREE.Object3D): IdleLookBones {
  const allBones: THREE.Bone[] = [];
  root.traverse((obj) => {
    if (obj instanceof THREE.Bone) allBones.push(obj);
  });

  const candidates = allBones
    .map((b) => b.name)
    .filter((n) => /head|neck|spine|chest|upper/i.test(n));

  const head = pickBone(allBones, HEAD_PRIORITY);

  return {
    head,
    headName: head?.name ?? "",
    candidates,
  };
}

export function createIdleHeadBind(): IdleHeadBind {
  return {
    headQuat: new THREE.Quaternion(),
    headStored: false,
  };
}

/** Store bind-pose Head local quaternion once after model load. */
export function captureIdleHeadBind(bones: IdleLookBones, bind: IdleHeadBind) {
  if (bones.head && !bind.headStored) {
    bind.headQuat.copy(bones.head.quaternion);
    bind.headStored = true;
  }
}

/** Update filtered cursor — only when movement exceeds deadzone. */
export function filterMouseWithDeadzone(
  raw: NdcPointer,
  filter: HeadMouseFilter,
  deadzone = HEAD_MOUSE_DEADZONE,
): boolean {
  const dx = raw.x - filter.lastRaw.x;
  const dy = raw.y - filter.lastRaw.y;
  const moved = Math.hypot(dx, dy) >= deadzone;
  if (moved) {
    filter.filtered.x = raw.x;
    filter.filtered.y = raw.y;
    filter.lastRaw.x = raw.x;
    filter.lastRaw.y = raw.y;
  }
  return moved;
}

/**
 * Idle Head-only look — runs AFTER mixer.update.
 * target = originalHeadQuaternion * lookOffset; no neck/spine; no accumulation.
 */
export function applyIdleHeadTracking(opts: {
  head: THREE.Bone | null;
  bind: IdleHeadBind;
  state: HeadLookState;
  rawMouse: NdcPointer;
  /** When set, used for yaw/pitch targets instead of filtered raw (curiosity lag). */
  lookMouse?: NdcPointer;
  tuning: HeadTrackingTuning;
  allowed: boolean;
  delta: number;
  extraYaw?: number;
  extraPitch?: number;
}): { yawTarget: number; pitchTarget: number; mouseMoved: boolean } {
  const { head, bind, state, rawMouse, lookMouse, tuning, allowed, delta } = opts;
  const extraYaw = opts.extraYaw ?? 0;
  const extraPitch = opts.extraPitch ?? 0;
  const slerpFactor = 1 - Math.pow(1 - tuning.smoothing, delta * 60);
  const mouseMoved = filterMouseWithDeadzone(rawMouse, state.mouseFilter);
  const mouse = lookMouse ?? state.mouseFilter.filtered;

  const yawTarget = ndcToLookYaw(mouse.x, tuning.yawMax, tuning.intensity);
  const pitchTarget = ndcToLookPitch(mouse.y, tuning.pitchMax, tuning.intensity);

  if (allowed) {
    slerpLook(state.smooth, yawTarget, pitchTarget, slerpFactor);
  } else {
    decayLook(state.smooth, slerpFactor);
  }

  const totalYaw = state.smooth.yaw + extraYaw;
  const totalPitch = state.smooth.pitch + extraPitch;

  const hasLook =
    Math.abs(totalYaw) > HEAD_LOOK_EPSILON || Math.abs(totalPitch) > HEAD_LOOK_EPSILON;

  if (head && bind.headStored) {
    if (allowed && hasLook) {
      lookOffsetQuaternion(totalYaw, totalPitch, _offsetQuat);
      _targetQuat.copy(bind.headQuat).multiply(_offsetQuat);
      const angle = state.appliedQuat.angleTo(_targetQuat);
      if (angle < 0.0015) {
        state.appliedQuat.copy(_targetQuat);
      } else {
        state.appliedQuat.slerp(_targetQuat, slerpFactor);
      }
      head.quaternion.copy(state.appliedQuat);
    } else if (!allowed) {
      state.appliedQuat.copy(head.quaternion);
    }
  }

  return { yawTarget, pitchTarget, mouseMoved };
}
