"use client";

import { useEffect, useRef } from "react";

type MouseNdc = {
  x: number;
  y: number;
};

/**
 * Pointer NDC via ref + rAF — no React state on every mousemove.
 */
export function useMousePositionRef() {
  const mouseRef = useRef<MouseNdc>({ x: 0, y: 0 });
  const pendingRef = useRef<MouseNdc>({ x: 0, y: 0 });
  const rafRef = useRef(0);

  useEffect(() => {
    const flush = () => {
      rafRef.current = 0;
      mouseRef.current.x = pendingRef.current.x;
      mouseRef.current.y = pendingRef.current.y;
    };

    const onMove = (event: MouseEvent) => {
      pendingRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -(event.clientY / window.innerHeight) * 2 + 1,
      };
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(flush);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return mouseRef;
}
