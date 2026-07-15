/**
 * Head look offset from cursor NDC (applied as post-multiply after mixer each frame).
 *
 * Coordinate mapping (tested on Astro rig):
 *   Browser clientY increases downward; NDC y is flipped in clientToNdc so NDC y+ is up.
 *   ndcX+ (cursor right)  → positive yaw  → head looks right
 *   ndcX- (cursor left)   → negative yaw  → head looks left
 *   ndcY+ (cursor up)     → negative pitch → head looks up
 *   ndcY- (cursor down)   → positive pitch → head looks down
 */
import * as THREE from "three";

export type NdcPointer = { x: number; y: number };

export function clientToNdc(
  clientX: number,
  clientY: number,
  width: number,
  height: number,
): NdcPointer {
  return {
    x: (clientX / width) * 2 - 1,
    y: -((clientY / height) * 2 - 1),
  };
}

export function ndcToLookYaw(ndcX: number, yawMax: number, intensity: number): number {
  const v = ndcX * yawMax * intensity;
  return THREE.MathUtils.clamp(v, -yawMax, yawMax);
}

/** Cursor up (ndcY +) → negative pitch → head looks up on this rig. */
export function ndcToLookPitch(ndcY: number, pitchMax: number, intensity: number): number {
  const v = -ndcY * pitchMax * intensity;
  return THREE.MathUtils.clamp(v, -pitchMax, pitchMax);
}

const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();

/** Build look-offset quaternion (YXZ order: yaw Y, pitch X). */
export function lookOffsetQuaternion(yaw: number, pitch: number, target = _quat): THREE.Quaternion {
  _euler.set(pitch, yaw, 0, "YXZ");
  return target.setFromEuler(_euler);
}

export function slerpLook(
  current: { yaw: number; pitch: number },
  targetYaw: number,
  targetPitch: number,
  factor: number,
) {
  current.yaw = THREE.MathUtils.lerp(current.yaw, targetYaw, factor);
  current.pitch = THREE.MathUtils.lerp(current.pitch, targetPitch, factor);
}

export function decayLook(current: { yaw: number; pitch: number }, factor: number) {
  current.yaw = THREE.MathUtils.lerp(current.yaw, 0, factor);
  current.pitch = THREE.MathUtils.lerp(current.pitch, 0, factor);
}
