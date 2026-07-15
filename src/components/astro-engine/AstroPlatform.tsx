"use client";

import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import { platformWorldXZ } from "@/lib/astro-engine/config";
import { useMemo } from "react";
import * as THREE from "three";

type AstroPlatformProps = {
  config: AstroEngineConfig;
};

const CRATERS = [
  { x: 0.18, z: 0.1, r: 0.09, depth: 0.012 },
  { x: -0.22, z: -0.14, r: 0.07, depth: 0.01 },
  { x: 0.08, z: -0.24, r: 0.055, depth: 0.008 },
  { x: -0.1, z: 0.22, r: 0.05, depth: 0.008 },
];

export function AstroPlatform({ config }: AstroPlatformProps) {
  const { y, size } = config.platform;
  const { x: px, z: pz } = platformWorldXZ(config);

  const radius = 0.58 * size;
  const height = 0.14 * size;
  const centerY = y - height * 0.5;
  const topY = height * 0.5;

  const padMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2b2738",
        roughness: 0.94,
        metalness: 0.06,
      }),
    [],
  );

  const topMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#353042",
        roughness: 0.98,
        metalness: 0.04,
      }),
    [],
  );

  const craterMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1c1926",
        roughness: 1,
        metalness: 0,
      }),
    [],
  );

  const rimMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#3f3654",
        roughness: 0.82,
        metalness: 0.1,
        emissive: "#5b21b6",
        emissiveIntensity: 0.06,
      }),
    [],
  );

  return (
    <group position={[px, centerY, pz]}>
      <mesh castShadow={false} receiveShadow material={padMaterial}>
        <cylinderGeometry args={[radius * 1.04, radius * 1.08, height, 32, 1]} />
      </mesh>

      <mesh position={[0, topY + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={topMaterial}>
        <circleGeometry args={[radius * 0.98, 32]} />
      </mesh>

      {CRATERS.map((crater, i) => (
        <mesh
          key={i}
          position={[crater.x * size, topY - crater.depth, crater.z * size]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={craterMaterial}
          receiveShadow={false}
          castShadow={false}
        >
          <circleGeometry args={[crater.r * size, 16]} />
        </mesh>
      ))}

      <mesh position={[0, topY + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={rimMaterial}>
        <ringGeometry args={[radius * 0.9, radius * 1.01, 48]} />
      </mesh>

      <mesh position={[0, topY + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 1.01, radius * 1.04, 48]} />
        <meshStandardMaterial
          color="#1a1528"
          roughness={0.9}
          metalness={0.08}
          emissive="#4c1d95"
          emissiveIntensity={0.04}
        />
      </mesh>
    </group>
  );
}
