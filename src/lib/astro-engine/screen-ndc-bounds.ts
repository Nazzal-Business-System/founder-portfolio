import * as THREE from "three";

const _corner = new THREE.Vector3();

/** Project an axis-aligned world bbox to screen NDC extents. */
export function computeScreenNdcBounds(
  box: THREE.Box3,
  camera: THREE.Camera,
  corner = _corner,
): { minX: number; maxX: number; minY: number; maxY: number } | null {
  if (box.isEmpty()) return null;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const xs = [box.min.x, box.max.x];
  const ys = [box.min.y, box.max.y];
  const zs = [box.min.z, box.max.z];

  for (const x of xs) {
    for (const y of ys) {
      for (const z of zs) {
        corner.set(x, y, z).project(camera);
        minX = Math.min(minX, corner.x);
        maxX = Math.max(maxX, corner.x);
        minY = Math.min(minY, corner.y);
        maxY = Math.max(maxY, corner.y);
      }
    }
  }

  if (!Number.isFinite(minX)) return null;

  return { minX, maxX, minY, maxY };
}
