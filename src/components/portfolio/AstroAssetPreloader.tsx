"use client";

import {
  ENGINE_CRITICAL_PRELOAD_PATHS,
  ENGINE_SECONDARY_PRELOAD_PATHS,
} from "@/lib/astro-engine/paths";
import { useGLTF } from "@react-three/drei";
import { useEffect } from "react";

/**
 * Kick off critical Astro fetches as early as the client hydrates.
 * Secondary clips load after a short idle so idle can paint first.
 */
export function AstroAssetPreloader() {
  useEffect(() => {
    ENGINE_CRITICAL_PRELOAD_PATHS.forEach((path) => {
      useGLTF.preload(path);
    });

    let cancelled = false;
    const loadSecondary = () => {
      if (cancelled) return;
      ENGINE_SECONDARY_PRELOAD_PATHS.forEach((path) => useGLTF.preload(path));
    };

    let idleHandle: number | undefined;
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(loadSecondary, { timeout: 1800 });
    } else {
      timeoutHandle = setTimeout(loadSecondary, 400);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        clearTimeout(timeoutHandle);
      }
    };
  }, []);

  return null;
}
