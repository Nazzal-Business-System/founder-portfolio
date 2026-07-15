"use client";

/**
 * Low-poly pad for mobile-light Astro — no shadows, no crater mesh extras.
 */
export function MobileAstroPlatform({
  y = -0.98,
  size = 0.88,
}: {
  y?: number;
  size?: number;
}) {
  const radius = 0.55 * size;
  const height = 0.1 * size;
  const centerY = y - height * 0.5;
  const topY = height * 0.5;

  return (
    <group position={[0, centerY, 0]}>
      <mesh>
        <cylinderGeometry args={[radius * 1.02, radius * 1.06, height, 24, 1]} />
        <meshStandardMaterial color="#2b2738" roughness={0.94} metalness={0.06} />
      </mesh>
      <mesh position={[0, topY + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 0.96, 24]} />
        <meshStandardMaterial color="#353042" roughness={0.98} metalness={0.04} />
      </mesh>
      <mesh position={[0, topY + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.88, radius * 0.99, 24]} />
        <meshStandardMaterial
          color="#3f3654"
          roughness={0.85}
          metalness={0.08}
          emissive="#5b21b6"
          emissiveIntensity={0.08}
        />
      </mesh>
    </group>
  );
}

export const MOBILE_PLATFORM_TOP_Y = -0.98 + 0.001;
