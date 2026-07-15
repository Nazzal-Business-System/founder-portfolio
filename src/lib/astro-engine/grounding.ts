import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import { rigYForPlatform } from "@/lib/astro-engine/foot-lock";
import * as THREE from "three";

const _box = new THREE.Box3();

export function measureVisibleWorldBbox(root: THREE.Object3D, target = _box): THREE.Box3 {
  root.updateMatrixWorld(true);
  target.setFromObject(root);
  return target;
}

export function feetWorldYFromBbox(box: THREE.Box3): number {
  return box.min.y;
}

export function snapAstroYWithFootLock(
  config: AstroEngineConfig,
  restFeetOffsetY: number,
  platformTopY: number,
): AstroEngineConfig {
  // restFeetOffsetY is already world-space (feetY − rigY) after fit scale.
  return {
    ...config,
    astro: {
      ...config.astro,
      y: rigYForPlatform(platformTopY, restFeetOffsetY),
    },
  };
}
