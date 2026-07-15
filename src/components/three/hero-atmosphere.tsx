"use client";

import { useMousePositionRef } from "@/hooks/use-mouse-position-ref";
import { scrollSignals } from "@/lib/scroll-signals";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

const DESKTOP_CONFIG = { particleCount: 64, scale: 1 } as const;
const MOBILE_CONFIG = { particleCount: 32, scale: 0.72 } as const;

type SceneConfig = {
  particleCount: number;
  scale: number;
};

type SectionMood = {
  offsetX: number;
  offsetY: number;
  scale: number;
  rotSpeed: number;
  particleSpeed: number;
  ringOpacity: number;
  nodeSpread: number;
  groupOpacity: number;
  coreScale: number;
  coreOpacity: number;
  wireOpacity: number;
};

const SECTION_MOODS: Record<string, SectionMood> = {
  intro: {
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotSpeed: 1,
    particleSpeed: 1,
    ringOpacity: 0.25,
    nodeSpread: 1,
    groupOpacity: 1,
    coreScale: 0.95,
    coreOpacity: 0.1,
    wireOpacity: 0.28,
  },
  about: {
    offsetX: -1.85,
    offsetY: 0.05,
    scale: 0.76,
    rotSpeed: 0.45,
    particleSpeed: 0.28,
    ringOpacity: 0.08,
    nodeSpread: 0.85,
    groupOpacity: 0.32,
    coreScale: 0.78,
    coreOpacity: 0.035,
    wireOpacity: 0.1,
  },
  work: {
    offsetX: 2.35,
    offsetY: -0.55,
    scale: 0.62,
    rotSpeed: 0.55,
    particleSpeed: 0.3,
    ringOpacity: 0.08,
    nodeSpread: 1.2,
    groupOpacity: 0.28,
    coreScale: 0.68,
    coreOpacity: 0.025,
    wireOpacity: 0.07,
  },
  stack: {
    offsetX: 0,
    offsetY: -0.25,
    scale: 0.8,
    rotSpeed: 1,
    particleSpeed: 0.55,
    ringOpacity: 0.2,
    nodeSpread: 0.95,
    groupOpacity: 0.52,
    coreScale: 0.82,
    coreOpacity: 0.06,
    wireOpacity: 0.14,
  },
  contact: {
    offsetX: 2.1,
    offsetY: -1.55,
    scale: 0.52,
    rotSpeed: 0.3,
    particleSpeed: 0.18,
    ringOpacity: 0.04,
    nodeSpread: 0.6,
    groupOpacity: 0.16,
    coreScale: 0.55,
    coreOpacity: 0.02,
    wireOpacity: 0.05,
  },
};

const NODE_LAYOUT = [
  { color: "#a78bfa", position: [1.9, 0.45, 0.65] as const },
  { color: "#818cf8", position: [-1.75, 0.25, 0.85] as const },
  { color: "#6366f1", position: [0.45, -1.45, -0.75] as const },
  { color: "#c4b5fd", position: [-0.85, 1.35, -1.05] as const },
] as const;

const moodState: SectionMood = { ...SECTION_MOODS.intro };
const targetVec = new THREE.Vector3();

function lerpMood(current: SectionMood, target: SectionMood, alpha: number) {
  (Object.keys(current) as (keyof SectionMood)[]).forEach((key) => {
    current[key] = THREE.MathUtils.lerp(current[key], target[key], alpha);
  });
}

function getTargetMood(): SectionMood {
  const base = SECTION_MOODS[scrollSignals.activeSectionId] ?? SECTION_MOODS.intro;

  if (scrollSignals.activeSectionId !== "intro") {
    return base;
  }

  const hero = scrollSignals.heroProgress;
  return {
    ...base,
    offsetY: base.offsetY + hero * 1.1,
    scale: base.scale * (1 - hero * 0.28),
    groupOpacity: base.groupOpacity * (1 - hero * 0.35),
    coreScale: base.coreScale * (1 - hero * 0.12),
  };
}

function useSceneConfig(): SceneConfig {
  const [config, setConfig] = useState<SceneConfig>(DESKTOP_CONFIG);

  useEffect(() => {
    const update = () => {
      const mobile = window.innerWidth < 768;
      setConfig(mobile ? MOBILE_CONFIG : DESKTOP_CONFIG);
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return config;
}

function createParticlePositions(count: number): Float32Array {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const seed = i * 0.381966;
    const radius = 1.8 + (seed % 1) * 2.8;
    const angle = seed * Math.PI * 2;
    const height = ((seed * 1.73) % 1) * 4 - 2;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }

  return positions;
}

function Particles({
  count,
  materialRef,
}: {
  count: number;
  materialRef: RefObject<THREE.PointsMaterial | null>;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => createParticlePositions(count), [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y =
      state.clock.elapsedTime * 0.025 * moodState.particleSpeed;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        color="#a78bfa"
        size={0.035}
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function CoreShape({
  innerRef,
  wireRef,
  innerMatRef,
  wireMatRef,
  torusMatRef,
  torusRef,
  coreGroupRef,
}: {
  innerRef: RefObject<THREE.Mesh | null>;
  wireRef: RefObject<THREE.Mesh | null>;
  innerMatRef: RefObject<THREE.MeshPhysicalMaterial | null>;
  wireMatRef: RefObject<THREE.MeshBasicMaterial | null>;
  torusMatRef: RefObject<THREE.MeshBasicMaterial | null>;
  torusRef: RefObject<THREE.Mesh | null>;
  coreGroupRef: RefObject<THREE.Group | null>;
}) {
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = moodState.rotSpeed;

    if (innerRef.current) {
      innerRef.current.rotation.x = t * 0.18 * speed;
      innerRef.current.rotation.y = t * 0.22 * speed;
    }
    if (wireRef.current) {
      wireRef.current.rotation.x = t * 0.14 * speed;
      wireRef.current.rotation.y = t * 0.28 * speed;
    }
    if (torusRef.current) {
      torusRef.current.rotation.z = t * 0.32 * speed;
    }
    if (coreGroupRef.current) {
      const s = moodState.coreScale;
      coreGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(coreGroupRef.current.scale.x, s, 0.06),
      );
    }
    if (innerMatRef.current) {
      innerMatRef.current.opacity = THREE.MathUtils.lerp(
        innerMatRef.current.opacity,
        moodState.coreOpacity,
        0.06,
      );
    }
    if (wireMatRef.current) {
      wireMatRef.current.opacity = THREE.MathUtils.lerp(
        wireMatRef.current.opacity,
        moodState.wireOpacity,
        0.06,
      );
    }
    if (torusMatRef.current) {
      torusMatRef.current.opacity = THREE.MathUtils.lerp(
        torusMatRef.current.opacity,
        moodState.ringOpacity,
        0.06,
      );
    }
  });

  return (
    <group ref={coreGroupRef}>
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[1, 1]} />
        <meshPhysicalMaterial
          ref={innerMatRef}
          color="#6366f1"
          transparent
          opacity={0.1}
          roughness={0.15}
          metalness={0.6}
          transmission={0.4}
          thickness={0.8}
        />
      </mesh>

      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshBasicMaterial
          ref={wireMatRef}
          color="#c4b5fd"
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>

      <mesh ref={torusRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.62, 0.01, 8, 80]} />
        <meshBasicMaterial
          ref={torusMatRef}
          color="#818cf8"
          transparent
          opacity={0.25}
        />
      </mesh>
    </group>
  );
}

function ProjectNodes({ nodesRef }: { nodesRef: RefObject<THREE.Group | null> }) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const group = nodesRef.current;
    if (!group) return;

    const spread = moodState.nodeSpread;
    const t = state.clock.elapsedTime;

    NODE_LAYOUT.forEach((node, index) => {
      const mesh = meshRefs.current[index];
      if (!mesh) return;

      targetVec.set(
        node.position[0] * spread,
        node.position[1] * spread + Math.sin(t * 0.6 + index) * 0.06,
        node.position[2] * spread,
      );
      mesh.position.lerp(targetVec, 0.05);

      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        scrollSignals.activeSectionId === "work" ? 0.85 : 0.45,
        0.05,
      );
    });
  });

  return (
    <group ref={nodesRef}>
      {NODE_LAYOUT.map((node, index) => (
        <mesh
          key={node.color}
          ref={(el) => {
            meshRefs.current[index] = el;
          }}
          scale={index % 2 === 0 ? 0.11 : 0.085}
        >
          {index % 2 === 0 ? (
            <sphereGeometry args={[1, 12, 12]} />
          ) : (
            <boxGeometry args={[1, 1, 1]} />
          )}
          <meshStandardMaterial
            color={node.color}
            emissive={node.color}
            emissiveIntensity={0.45}
            transparent
            opacity={0.9}
            roughness={0.3}
            metalness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

export function HeroAtmosphere() {
  const groupRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const innerMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const wireMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const torusMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const torusRef = useRef<THREE.Mesh>(null);
  const particleMatRef = useRef<THREE.PointsMaterial>(null);
  const mouseRef = useMousePositionRef();
  const { particleCount, scale: baseScale } = useSceneConfig();

  useFrame(() => {
    lerpMood(moodState, getTargetMood(), 0.045);

    if (!groupRef.current) return;

    const mouse = mouseRef.current;
    const hero = scrollSignals.heroProgress;
    const targetScale =
      baseScale * moodState.scale * (scrollSignals.activeSectionId === "intro" ? 1 - hero * 0.1 : 1);
    const targetX = mouse.x * 0.38 + moodState.offsetX;
    const targetY = mouse.y * 0.24 + moodState.offsetY + (scrollSignals.activeSectionId === "intro" ? hero * 0.4 : 0);
    const targetRotY = mouse.x * 0.2 + moodState.offsetX * 0.15;
    const targetRotX = mouse.y * 0.14 + moodState.offsetY * 0.1;

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      0.04,
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.04,
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      0.04,
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.04,
    );
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.06),
    );

    if (particleMatRef.current) {
      const heroFade = scrollSignals.activeSectionId === "intro" ? 1 - hero * 0.65 : 1;
      particleMatRef.current.opacity = THREE.MathUtils.lerp(
        particleMatRef.current.opacity,
        0.62 * moodState.groupOpacity * heroFade,
        0.06,
      );
    }

    if (nodesRef.current) {
      nodesRef.current.visible = moodState.groupOpacity > 0.12;
    }
  });

  return (
    <>
      <ambientLight intensity={0.22} />
      <directionalLight position={[5, 5, 5]} intensity={0.55} color="#c4b5fd" />
      <pointLight position={[-4, -2, 3]} intensity={0.35} color="#6366f1" />
      <pointLight position={[2, 3, -2]} intensity={0.2} color="#38bdf8" />
      <pointLight position={[3, 0.5, 2]} intensity={0.28} color="#e9d5ff" />

      <group ref={groupRef}>
        <CoreShape
          innerRef={innerRef}
          wireRef={wireRef}
          innerMatRef={innerMatRef}
          wireMatRef={wireMatRef}
          torusMatRef={torusMatRef}
          torusRef={torusRef}
          coreGroupRef={coreGroupRef}
        />
        <ProjectNodes nodesRef={nodesRef} />
        <Particles count={particleCount} materialRef={particleMatRef} />
      </group>
    </>
  );
}
