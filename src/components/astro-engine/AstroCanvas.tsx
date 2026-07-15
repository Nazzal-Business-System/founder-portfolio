"use client";

import { AstroEffects } from "@/components/astro-engine/AstroEffects";
import { AstroModel } from "@/components/astro-engine/AstroModel";
import { AstroPlatform } from "@/components/astro-engine/AstroPlatform";
import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import type { AstroGuideClickOptions } from "@/lib/astro-engine/astro-guide-messages";
import type { AstroAnimId } from "@/lib/astro-engine/animations";
import { clientToNdc } from "@/lib/astro-engine/cursor-ndc";
import { ENGINE_CRITICAL_PRELOAD_PATHS } from "@/lib/astro-engine/paths";
import type { TrackingEnv } from "@/lib/astro-engine/tracking-env";
import { logContextEvent, trackRendererMount } from "@/lib/webgl-renderer-diagnostics";
import { PerspectiveCamera, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, memo, useEffect, useRef, useState } from "react";
import * as THREE from "three";

ENGINE_CRITICAL_PRELOAD_PATHS.forEach((path) => useGLTF.preload(path));

type EngineSceneProps = {
  config: AstroEngineConfig;
  mouseRef: React.RefObject<{ x: number; y: number }>;
  trackingEnvRef: React.RefObject<TrackingEnv>;
  modalOpen?: boolean;
  onAstroClick?: (options?: AstroGuideClickOptions) => void;
  playAnimationRef?: React.MutableRefObject<((id: AstroAnimId) => void) | null>;
  currentAnimIdRef?: React.MutableRefObject<string>;
  onFootLockReady: (
    restFeetOffsetY: number,
    options?: { mode?: "initial" | "standing" },
  ) => void;
  onLoadStatus?: (status: { ok: boolean; clipName: string | null }) => void;
};

const EngineScene = memo(function EngineScene({
  config,
  mouseRef,
  trackingEnvRef,
  modalOpen,
  onAstroClick,
  playAnimationRef,
  currentAnimIdRef,
  onFootLockReady,
  onLoadStatus,
}: EngineSceneProps) {
  const lookAt = useRef(new THREE.Vector3(...config.camera.lookAt));

  useEffect(() => {
    lookAt.current.set(...config.camera.lookAt);
  }, [config.camera.lookAt]);

  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={config.camera.position}
        fov={config.camera.fov}
        near={0.05}
        far={100}
        onUpdate={(self) => self.lookAt(lookAt.current)}
      />
      <ambientLight intensity={0.34} color="#ddd6fe" />
      <directionalLight
        position={[5, 7, 4]}
        intensity={0.9}
        color="#f5f3ff"
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[-4, 3, -2]} intensity={0.38} color="#8b5cf6" />

      <AstroPlatform config={config} />
      <AstroEffects config={config} />

      <Suspense fallback={null}>
        <AstroModel
          config={config}
          mouseRef={mouseRef}
          trackingEnvRef={trackingEnvRef}
          modalOpen={modalOpen}
          onAstroClick={onAstroClick}
          playAnimationRef={playAnimationRef}
          currentAnimIdRef={currentAnimIdRef}
          onFootLockReady={onFootLockReady}
          onLoadStatus={onLoadStatus}
        />
      </Suspense>
    </>
  );
});

type AstroCanvasProps = {
  config: AstroEngineConfig;
  modalOpen?: boolean;
  onAstroClick?: (options?: AstroGuideClickOptions) => void;
  playAnimationRef?: React.MutableRefObject<((id: AstroAnimId) => void) | null>;
  currentAnimIdRef?: React.MutableRefObject<string>;
  onFootLockReady: (
    restFeetOffsetY: number,
    options?: { mode?: "initial" | "standing" },
  ) => void;
  onLoadStatus?: (status: { ok: boolean; clipName: string | null }) => void;
  onContextLostChange?: (lost: boolean) => void;
};

export function AstroCanvas({
  config,
  modalOpen,
  onAstroClick,
  playAnimationRef,
  currentAnimIdRef,
  onFootLockReady,
  onLoadStatus,
  onContextLostChange,
}: AstroCanvasProps) {
  const mouseRef = useRef({ x: 0, y: 0 });
  const pendingMouseRef = useRef({ x: 0, y: 0 });
  const mouseRafRef = useRef(0);
  const trackingEnvRef = useRef<TrackingEnv>({ reducedMotion: false, lgViewport: true });
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const listenersBoundRef = useRef(false);
  const onContextLostChangeRef = useRef(onContextLostChange);
  const [contextLost, setContextLost] = useState(false);
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");

  useEffect(() => {
    onContextLostChangeRef.current = onContextLostChange;
  }, [onContextLostChange]);

  useEffect(() => trackRendererMount("astro"), []);

  useEffect(() => {
    const flushMouse = () => {
      mouseRafRef.current = 0;
      mouseRef.current.x = pendingMouseRef.current.x;
      mouseRef.current.y = pendingMouseRef.current.y;
    };

    const onMove = (e: MouseEvent) => {
      pendingMouseRef.current = clientToNdc(
        e.clientX,
        e.clientY,
        window.innerWidth,
        window.innerHeight,
      );
      if (mouseRafRef.current) return;
      mouseRafRef.current = requestAnimationFrame(flushMouse);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(mouseRafRef.current);
    };
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lgQuery = window.matchMedia("(min-width: 1024px)");

    const sync = () => {
      trackingEnvRef.current.reducedMotion = motionQuery.matches;
      trackingEnvRef.current.lgViewport = lgQuery.matches;
    };

    sync();
    motionQuery.addEventListener("change", sync);
    lgQuery.addEventListener("change", sync);
    return () => {
      motionQuery.removeEventListener("change", sync);
      lgQuery.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (contextLost) return;
      setFrameloop(document.hidden ? "never" : "always");
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [contextLost]);

  const bindContextListeners = (gl: THREE.WebGLRenderer) => {
    if (listenersBoundRef.current) return;
    listenersBoundRef.current = true;

    const canvas = gl.domElement;

    const handleLost = (event: Event) => {
      event.preventDefault();
      logContextEvent("astro", "lost");
      setContextLost(true);
      onContextLostChangeRef.current?.(true);
      setFrameloop("never");
    };

    const handleRestored = () => {
      logContextEvent("astro", "restored");
      setContextLost(false);
      onContextLostChangeRef.current?.(false);
      setFrameloop(document.hidden ? "never" : "always");
      gl.setSize(canvas.clientWidth, canvas.clientHeight, false);
    };

    canvas.addEventListener("webglcontextlost", handleLost);
    canvas.addEventListener("webglcontextrestored", handleRestored);
  };

  return (
    <Canvas
      className="pointer-events-auto absolute inset-0 touch-none"
      shadows="percentage"
      dpr={[1, 1.5]}
      frameloop={frameloop}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      }}
      style={{
        opacity: contextLost ? 0 : 1,
        visibility: "visible",
        transition: "opacity 120ms linear",
      }}
      onPointerMissed={(e) => {
        if (!onAstroClick) return;
        const canvas = e.target as HTMLElement;
        canvas.style.pointerEvents = "none";
        const below = document.elementFromPoint(e.clientX, e.clientY);
        canvas.style.pointerEvents = "auto";
        if (below && below !== canvas) {
          below.dispatchEvent(
            new MouseEvent(e.type, {
              bubbles: true,
              cancelable: true,
              clientX: e.clientX,
              clientY: e.clientY,
              button: e.button,
            }),
          );
        }
      }}
      onCreated={({ gl }) => {
        glRef.current = gl;
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.18;
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = THREE.PCFShadowMap;
        bindContextListeners(gl);
      }}
    >
      <EngineScene
        config={config}
        mouseRef={mouseRef}
        trackingEnvRef={trackingEnvRef}
        modalOpen={modalOpen}
        onAstroClick={onAstroClick}
        playAnimationRef={playAnimationRef}
        currentAnimIdRef={currentAnimIdRef}
        onFootLockReady={onFootLockReady}
        onLoadStatus={onLoadStatus}
      />
    </Canvas>
  );
}
