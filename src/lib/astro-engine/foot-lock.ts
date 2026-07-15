import * as THREE from "three";

const _box = new THREE.Box3();

export type FootLockSnapshot = {
  restFeetOffsetY: number;
  measuredAtRigY: number;
};

export function measureRestFeetOffset(
  fitRoot: THREE.Object3D,
  rigWorldY: number,
  target = _box,
): FootLockSnapshot {
  fitRoot.updateMatrixWorld(true);
  target.setFromObject(fitRoot);
  const feetWorldY = target.min.y;
  return {
    restFeetOffsetY: feetWorldY - rigWorldY,
    measuredAtRigY: rigWorldY,
  };
}

export function rigYForPlatform(platformTopY: number, restFeetOffsetY: number): number {
  return platformTopY - restFeetOffsetY;
}

export function feetWorldYFromOffset(rigWorldY: number, restFeetOffsetY: number): number {
  return rigWorldY + restFeetOffsetY;
}
