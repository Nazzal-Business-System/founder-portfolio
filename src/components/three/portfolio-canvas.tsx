"use client";

import { HeroAtmosphere } from "@/components/three/hero-atmosphere";
import { logContextEvent, trackRendererMount } from "@/lib/webgl-renderer-diagnostics";
import { checkWebGLSupport } from "@/lib/webgl-support";
import { Canvas } from "@react-three/fiber";
import { memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { WebGLRenderer } from "three";
import * as THREE from "three";

function subscribeNoop() {
  return () => {};
}

function useWebGLSupported() {
  return useSyncExternalStore(subscribeNoop, checkWebGLSupport, () => false);
}

function PortfolioCanvasInner() {
  const webglSupported = useWebGLSupported();
  const [contextLost, setContextLost] = useState(false);
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");
  const glRef = useRef<WebGLRenderer | null>(null);
  const listenersBoundRef = useRef(false);

  useEffect(() => trackRendererMount("atmosphere"), []);

  useEffect(() => {
    const onVisibility = () => {
      if (contextLost) return;
      setFrameloop(document.hidden ? "never" : "always");
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [contextLost]);

  if (!webglSupported) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] overflow-visible"
      style={{
        opacity: contextLost ? 0 : 1,
        transition: "opacity 120ms linear",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 6], fov: 42 }}
        dpr={[1, 1.25]}
        frameloop={frameloop}
        shadows={false}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          glRef.current = gl;
          gl.setClearColor(0x000000, 0);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.18;

          if (!listenersBoundRef.current) {
            listenersBoundRef.current = true;
            const canvas = gl.domElement;
            const handleLost = (event: Event) => {
              event.preventDefault();
              logContextEvent("atmosphere", "lost");
              setContextLost(true);
              setFrameloop("never");
            };
            const handleRestored = () => {
              logContextEvent("atmosphere", "restored");
              setContextLost(false);
              setFrameloop(document.hidden ? "never" : "always");
            };
            canvas.addEventListener("webglcontextlost", handleLost);
            canvas.addEventListener("webglcontextrestored", handleRestored);
          }
        }}
        className="!absolute inset-0"
        style={{ position: "absolute", inset: 0 }}
      >
        <HeroAtmosphere />
      </Canvas>
    </div>
  );
}

export const PortfolioCanvas = memo(PortfolioCanvasInner);
