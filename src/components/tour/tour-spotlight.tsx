"use client";

import {
  TOUR_BORDER_Z_INDEX,
  TOUR_DIM_COLOR,
  TOUR_DIM_Z_INDEX,
  TOUR_SPOTLIGHT_PAD_PX,
} from "@/lib/astro-tour/tour-layer-z-index";
import { cn } from "@/lib/cn";
import { useEffect, useState, type CSSProperties } from "react";

type CutoutRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  vw: number;
  vh: number;
};

function unionTargetCutout(targets: readonly string[]): CutoutRect | null {
  let merged: DOMRect | null = null;

  for (const id of targets) {
    const el = document.querySelector(`[data-tour="${id}"]`);
    if (!el) continue;

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    if (!merged) {
      merged = rect;
    } else {
      const top = Math.min(merged.top, rect.top);
      const left = Math.min(merged.left, rect.left);
      const right = Math.max(merged.right, rect.right);
      const bottom = Math.max(merged.bottom, rect.bottom);
      merged = new DOMRect(left, top, right - left, bottom - top);
    }
  }

  if (!merged) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[TourSpotlight] No visible targets found:", targets);
    }
    return null;
  }

  const pad = TOUR_SPOTLIGHT_PAD_PX;
  const x = Math.max(0, merged.left - pad);
  const y = Math.max(0, merged.top - pad);
  const right = Math.min(window.innerWidth, merged.right + pad);
  const bottom = Math.min(window.innerHeight, merged.bottom + pad);

  return {
    x,
    y,
    width: Math.max(0, right - x),
    height: Math.max(0, bottom - y),
    vw: window.innerWidth,
    vh: window.innerHeight,
  };
}

function scheduleCutoutMeasure(
  targets: readonly string[],
  onResult: (rect: CutoutRect | null) => void,
) {
  let raf2 = 0;
  const raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      onResult(unionTargetCutout(targets));
    });
  });

  return () => {
    cancelAnimationFrame(raf1);
    cancelAnimationFrame(raf2);
  };
}

type DimPanelProps = {
  style: CSSProperties;
};

function DimPanel({ style }: DimPanelProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-auto fixed"
      style={{
        ...style,
        backgroundColor: TOUR_DIM_COLOR,
        zIndex: TOUR_DIM_Z_INDEX,
      }}
    />
  );
}

type TourSpotlightProps = {
  targets: readonly string[];
  active: boolean;
};

/** Four-panel dim + border ring — no box-shadow cutout, no target filters. */
export function TourSpotlight({ targets, active }: TourSpotlightProps) {
  const [cutout, setCutout] = useState<CutoutRect | null>(null);

  useEffect(() => {
    if (!active || targets.length === 0) {
      setCutout(null);
      return;
    }

    const update = () => {
      setCutout(unionTargetCutout(targets));
    };

    const cancelScheduled = scheduleCutoutMeasure(targets, setCutout);

    window.addEventListener("resize", update);

    const observers: ResizeObserver[] = [];
    for (const id of targets) {
      const el = document.querySelector(`[data-tour="${id}"]`);
      if (!el) continue;
      const ro = new ResizeObserver(() => scheduleCutoutMeasure(targets, setCutout));
      ro.observe(el);
      observers.push(ro);
    }

    return () => {
      cancelScheduled();
      window.removeEventListener("resize", update);
      observers.forEach((ro) => ro.disconnect());
      setCutout(null);
    };
  }, [active, targets]);

  if (!active || !cutout) return null;

  const { x, y, width, height, vw, vh } = cutout;

  return (
    <>
      <DimPanel style={{ left: 0, top: 0, width: vw, height: y }} />
      <DimPanel style={{ left: 0, top: y, width: x, height }} />
      <DimPanel style={{ left: x + width, top: y, width: Math.max(0, vw - x - width), height }} />
      <DimPanel
        style={{ left: 0, top: y + height, width: vw, height: Math.max(0, vh - y - height) }}
      />

      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed rounded-xl border border-violet-400/55",
          "shadow-[0_0_24px_rgba(167,139,250,0.28)]",
          "motion-safe:animate-[tour-spotlight-pulse_2.4s_ease-in-out_infinite]",
          "motion-reduce:animate-none",
        )}
        style={{
          left: x,
          top: y,
          width,
          height,
          zIndex: TOUR_BORDER_Z_INDEX,
          background: "transparent",
        }}
      />
    </>
  );
}
