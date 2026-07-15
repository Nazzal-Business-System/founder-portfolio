"use client";

import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import { platformWorldXZ } from "@/lib/astro-engine/config";
import { astroLifeSignals } from "@/lib/astro-engine/astro-life-signals";
import { astroStorySignals } from "@/lib/astro-engine/astro-story-signals";
import { createHeroGlowTextures } from "@/lib/astro-engine/glow-textures";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** Slow rim pulse period in seconds. */
const RIM_PULSE_PERIOD = 6;

type AstroEffectsProps = {
  config: AstroEngineConfig;
};

export function AstroEffects({ config }: AstroEffectsProps) {
  const spotlightRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const floorLightRef = useRef<THREE.PointLight>(null);
  const bounceLightRef = useRef<THREE.PointLight>(null);

  const pad = platformWorldXZ(config);
  const baseIntensity = config.effects.glowIntensity;
  const dimTarget = config.contactSleep.glowDimTarget;
  const platformY = config.platform.y;
  const discR = 0.62 * config.platform.size;
  const ringRadius = 0.52 * config.platform.size;

  const textures = useMemo(() => createHeroGlowTextures(), []);

  const particleGeo = useMemo(() => {
    const count = 18;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const r = 0.22 + (i % 3) * 0.04;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = (i % 5) * 0.04 + 0.03;
      positions[i * 3 + 2] = Math.sin(angle) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const glowDim = astroStorySignals.debug.glowDim;
    const intensity = THREE.MathUtils.lerp(baseIntensity, dimTarget, glowDim);
    const pulse = 0.5 + 0.5 * Math.sin((t / RIM_PULSE_PERIOD) * Math.PI * 2);
    const slowPulse = 0.5 + 0.5 * Math.sin(t * 0.9 + 0.3);
    const lifeBreath =
      config.life.lifeEnabled && config.life.breathingEnabled ? astroLifeSignals.glowPulse : 0;
    const breathBoost = (lifeBreath - 0.5) * 0.06;

    if (floorLightRef.current) {
      floorLightRef.current.position.set(pad.x, platformY + 0.04, pad.z);
      floorLightRef.current.intensity = 0.28 + intensity * 0.85 + pulse * intensity * 0.15 + breathBoost;
    }

    if (bounceLightRef.current) {
      bounceLightRef.current.position.set(pad.x, platformY + 0.35, pad.z + 0.15);
      bounceLightRef.current.intensity = 0.18 + intensity * 0.35 + slowPulse * 0.08;
    }

    if (shadowRef.current) {
      shadowRef.current.position.set(pad.x, platformY + 0.008, pad.z);
      const s = discR * 1.55;
      shadowRef.current.scale.set(s, s * 0.72, 1);
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.38 + intensity * 0.22;
    }

    if (spotlightRef.current) {
      spotlightRef.current.position.set(pad.x, platformY + 0.012, pad.z);
      const s = discR * (1.28 + intensity * 0.2);
      spotlightRef.current.scale.set(s, s, 1);
      const mat = spotlightRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.18 + intensity * 0.38 + pulse * intensity * 0.08 + breathBoost * 0.5;
    }

    if (beamRef.current) {
      beamRef.current.position.set(pad.x, platformY + 0.028, pad.z);
      const beamW = discR * (2.4 + intensity * 0.3);
      beamRef.current.scale.set(beamW, discR * 0.18, 1);
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.14 + intensity * 0.32 + slowPulse * intensity * 0.1;
    }

    if (ringRef.current) {
      ringRef.current.position.set(pad.x, platformY + 0.014, pad.z);
      ringRef.current.rotation.z = t * 0.05;
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.08 + intensity * 0.22 + pulse * intensity * 0.12 + breathBoost * 0.8;
      mat.opacity = 0.45 + intensity * 0.3;
    }

    if (particlesRef.current && config.effects.particlesEnabled) {
      particlesRef.current.position.set(pad.x, platformY + 0.05, pad.z);
      particlesRef.current.rotation.y = t * 0.03;
      const pos = particlesRef.current.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        const baseY = (i % 5) * 0.04 + 0.03;
        pos.setY(i, baseY + Math.sin(t * 0.45 + i * 0.7) * 0.025);
      }
      pos.needsUpdate = true;
      particlesRef.current.visible = true;
      const pMat = particlesRef.current.material as THREE.PointsMaterial;
      pMat.opacity = 0.18 + intensity * 0.26;
    } else if (particlesRef.current) {
      particlesRef.current.visible = false;
    }
  });

  if (baseIntensity <= 0.01 && dimTarget <= 0.01) return null;

  return (
    <group>
      <pointLight
        ref={floorLightRef}
        color="#a78bfa"
        distance={4.2}
        decay={2}
        intensity={0.5}
      />

      <pointLight
        ref={bounceLightRef}
        color="#7c3aed"
        distance={2.8}
        decay={2}
        intensity={0.3}
      />

      <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={textures.contactShadow}
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </mesh>

      <mesh ref={spotlightRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={textures.spotlight}
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh ref={beamRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={textures.beam}
          transparent
          opacity={0.26}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ringRadius * 0.84, ringRadius * 0.98, 64]} />
        <meshStandardMaterial
          color="#1a1028"
          emissive="#9333ea"
          emissiveIntensity={0.12}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          color="#c4b5fd"
          size={0.014}
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
