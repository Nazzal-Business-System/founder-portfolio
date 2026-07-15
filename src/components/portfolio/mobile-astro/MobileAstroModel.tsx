"use client";

import { ENGINE_FIT_HEIGHT } from "@/lib/astro-engine/config";
import { measureRestFeetOffset, rigYForPlatform } from "@/lib/astro-engine/foot-lock";
import { MOBILE_ASTRO_IDLE_PATH } from "@/lib/astro-engine/mobile-astro";
import { logMobileAstroDevError } from "@/lib/astro-engine/mobile-astro-guards";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";
import { MOBILE_PLATFORM_TOP_Y } from "./MobileAstroPlatform";

type MobileAstroModelProps = {
  reducedMotion: boolean;
  onReady: () => void;
  onFailed: () => void;
};

const _box = new THREE.Box3();
const _center = new THREE.Vector3();
const _size = new THREE.Vector3();

/**
 * Idle-only Astro: one GLB, foot-lock to platform, no tracking/dance/story.
 */
export function MobileAstroModel({ reducedMotion, onReady, onFailed }: MobileAstroModelProps) {
  const gltf = useGLTF(MOBILE_ASTRO_IDLE_PATH);
  const scene = useMemo(() => SkeletonUtils.clone(gltf.scene), [gltf.scene]);
  const invalidate = useThree((state) => state.invalidate);

  const rigRef = useRef<THREE.Group>(null);
  const fitRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const readySentRef = useRef(false);

  useLayoutEffect(() => {
    const fit = fitRef.current;
    const rig = rigRef.current;
    if (!fit || !rig) return;

    try {
      scene.position.set(0, 0, 0);
      scene.rotation.set(0, 0, 0);
      scene.scale.set(1, 1, 1);
      fit.scale.set(1, 1, 1);
      scene.updateMatrixWorld(true);

      _box.setFromObject(scene);
      _box.getCenter(_center);
      _box.getSize(_size);
      const maxDim = Math.max(_size.x, _size.y, _size.z);
      const fitScale = maxDim > 0 ? ENGINE_FIT_HEIGHT / maxDim : 1;
      scene.position.set(-_center.x, -_center.y, -_center.z);
      fit.scale.setScalar(fitScale);
      fit.updateMatrixWorld(true);

      _box.setFromObject(fit);
      const fpX = (_box.min.x + _box.max.x) * 0.5;
      const fpZ = (_box.min.z + _box.max.z) * 0.5;
      scene.position.x -= fpX / fitScale;
      scene.position.z -= fpZ / fitScale;
      fit.updateMatrixWorld(true);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = false;
          obj.receiveShadow = false;
          obj.frustumCulled = true;
        }
      });

      const snap = measureRestFeetOffset(fit, 0);
      rig.position.y = rigYForPlatform(MOBILE_PLATFORM_TOP_Y, snap.restFeetOffsetY);
      rig.rotation.y = -0.28;

      mixerRef.current?.stopAllAction();
      mixerRef.current = null;

      const clip = gltf.animations[0];
      if (clip) {
        const mixer = new THREE.AnimationMixer(scene);
        const action = mixer.clipAction(clip);
        action.reset();
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.play();
        if (reducedMotion) {
          action.paused = true;
          action.time = 0;
          mixer.update(0);
        }
        mixerRef.current = mixer;
      }

      if (!readySentRef.current) {
        readySentRef.current = true;
        onReady();
        invalidate();
      }
    } catch (error) {
      logMobileAstroDevError("model setup failed", error);
      onFailed();
    }

    return () => {
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, [gltf.animations, invalidate, onFailed, onReady, reducedMotion, scene]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    mixerRef.current?.update(Math.min(delta, 0.05));
  });

  return (
    <group ref={rigRef}>
      <group ref={fitRef}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload(MOBILE_ASTRO_IDLE_PATH);
