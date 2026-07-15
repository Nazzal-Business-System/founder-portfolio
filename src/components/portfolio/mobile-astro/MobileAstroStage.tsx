"use client";

import { MobileAstroVisual } from "@/components/portfolio/MobileAstroVisual";
import {
  checkWebGLSupport,
  logMobileAstroDevError,
  shouldPreferMobileAstroFallback,
} from "@/lib/astro-engine/mobile-astro-guards";
import { cn } from "@/lib/cn";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MobileAstroErrorBoundary } from "./MobileAstroErrorBoundary";

const MobileAstroCanvas = dynamic(
  () => import("./MobileAstroCanvas").then((mod) => mod.MobileAstroCanvas),
  { ssr: false, loading: () => null },
);

type MobileAstroStageProps = {
  className?: string;
  compact?: boolean;
};

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function usePreferFallback() {
  return useSyncExternalStore(
    () => () => {},
    () => shouldPreferMobileAstroFallback() || !checkWebGLSupport(),
    () => false,
  );
}

/**
 * Intro-slot Astro for &lt;lg: idle WebGL when safe, CSS fallback otherwise.
 * Canvas stays mounted once success; pauses when offscreen. Never captures scroll.
 */
export function MobileAstroStage({ className, compact = false }: MobileAstroStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const preferFallback = usePreferFallback();
  const reducedMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const mode = preferFallback || failed ? "fallback" : "webgl";

  useEffect(() => {
    const host = hostRef.current;
    if (!host || mode !== "webgl") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting && (entry.intersectionRatio ?? 0) > 0.05));
      },
      { root: null, threshold: [0, 0.05, 0.2] },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [mode]);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFailed = useCallback(() => {
    logMobileAstroDevError("falling back after load/setup failure");
    setFailed(true);
    setReady(false);
  }, []);

  const showFallback = mode === "fallback" || contextLost;

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={cn(
        "relative mx-auto w-full max-w-[17.5rem]",
        compact ? "h-40" : "h-[12.5rem] sm:h-[14.5rem] md:h-[15.5rem]",
        className,
      )}
    >
      {(showFallback || !ready) && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            ready && !showFallback ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <MobileAstroVisual compact={compact} className="h-full max-w-none" />
        </div>
      )}

      {mode === "webgl" && (
        <MobileAstroErrorBoundary
          fallback={<MobileAstroVisual compact={compact} className="h-full max-w-none" />}
          onError={handleFailed}
        >
          <div
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-300",
              ready && !contextLost ? "opacity-100" : "opacity-0",
            )}
            style={{ touchAction: "pan-y" }}
          >
            <MobileAstroCanvas
              reducedMotion={reducedMotion}
              visible={inView}
              onReady={handleReady}
              onFailed={handleFailed}
              onContextLostChange={setContextLost}
            />
          </div>
        </MobileAstroErrorBoundary>
      )}
    </div>
  );
}
