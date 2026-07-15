"use client";

import { logContextEvent, trackRendererMount } from "@/lib/webgl-renderer-diagnostics";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { MobileAstroModel } from "./MobileAstroModel";
import { MobileAstroPlatform } from "./MobileAstroPlatform";

type MobileAstroCanvasProps = {
  reducedMotion: boolean;
  visible: boolean;
  onReady: () => void;
  onFailed: () => void;
  onContextLostChange?: (lost: boolean) => void;
};

function subscribeVisibility(onStoreChange: () => void) {
  document.addEventListener("visibilitychange", onStoreChange);
  return () => document.removeEventListener("visibilitychange", onStoreChange);
}

function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => !document.hidden,
    () => true,
  );
}

/**
 * Compact R3F stage: fixed camera, idle Astro, cheap lights, no post-FX.
 * Parent must keep `pointer-events-none` — never owns touch/wheel.
 */
export function MobileAstroCanvas({
  reducedMotion,
  visible,
  onReady,
  onFailed,
  onContextLostChange,
}: MobileAstroCanvasProps) {
  const pageVisible = usePageVisible();
  const [contextLost, setContextLost] = useState(false);
  const listenersBoundRef = useRef(false);
  const onContextLostChangeRef = useRef(onContextLostChange);

  useEffect(() => {
    onContextLostChangeRef.current = onContextLostChange;
  }, [onContextLostChange]);

  useEffect(() => trackRendererMount("mobile-astro"), []);

  const frameloop: "always" | "demand" | "never" =
    contextLost || !visible || !pageVisible
      ? "never"
      : reducedMotion
        ? "demand"
        : "always";

  return (
    <Canvas
      camera={{ position: [0, 0.08, 3.15], fov: 40, near: 0.1, far: 40 }}
      dpr={[1, 1]}
      frameloop={frameloop}
      shadows={false}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: false,
        stencil: false,
        depth: true,
      }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        camera.lookAt(0, -0.32, 0);
        gl.domElement.style.pointerEvents = "none";
        gl.domElement.style.touchAction = "pan-y";

        if (!listenersBoundRef.current) {
          listenersBoundRef.current = true;
          const canvas = gl.domElement;
          const handleLost = (event: Event) => {
            event.preventDefault();
            logContextEvent("mobile-astro", "lost");
            setContextLost(true);
            onContextLostChangeRef.current?.(true);
          };
          const handleRestored = () => {
            logContextEvent("mobile-astro", "restored");
            setContextLost(false);
            onContextLostChangeRef.current?.(false);
            gl.setSize(canvas.clientWidth, canvas.clientHeight, false);
          };
          canvas.addEventListener("webglcontextlost", handleLost);
          canvas.addEventListener("webglcontextrestored", handleRestored);
        }
      }}
      className="!pointer-events-none absolute inset-0"
      style={{
        pointerEvents: "none",
        touchAction: "pan-y",
        opacity: contextLost ? 0 : 1,
      }}
    >
      <ambientLight intensity={0.42} color="#ddd6fe" />
      <directionalLight position={[3.5, 5.5, 3]} intensity={0.72} color="#f5f3ff" />
      <directionalLight position={[-2.5, 2.2, -1.5]} intensity={0.28} color="#8b5cf6" />
      <MobileAstroPlatform />
      <Suspense fallback={null}>
        <MobileAstroModel
          reducedMotion={reducedMotion}
          onReady={onReady}
          onFailed={onFailed}
        />
      </Suspense>
    </Canvas>
  );
}
