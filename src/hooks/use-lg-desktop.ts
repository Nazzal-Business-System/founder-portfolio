"use client";

import { useSyncExternalStore } from "react";

const LG_QUERY = "(min-width: 1024px)";

function subscribeLg(onStoreChange: () => void) {
  const mq = window.matchMedia(LG_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getLgSnapshot() {
  return window.matchMedia(LG_QUERY).matches;
}

/**
 * Client hydration marker — false on SSR, true as soon as the store is read on the client.
 */
export function useClientReady() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Desktop layout + Astro WebGL at ≥1024px.
 * SSR/pending: false. Client reads matchMedia synchronously (no false→true flash race
 * that would mount mobile WebGL on desktop).
 */
export function useLgDesktop() {
  return useSyncExternalStore(subscribeLg, getLgSnapshot, () => false);
}

export function isLgDesktopClient() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(LG_QUERY).matches;
}

/**
 * 'pending' until client store attaches, then 'mobile' | 'desktop'.
 * Use this to gate WebGL so zero Astro renderers mount before the breakpoint is known.
 */
export function useViewportTier(): "pending" | "mobile" | "desktop" {
  const ready = useClientReady();
  const isDesktop = useLgDesktop();
  if (!ready) return "pending";
  return isDesktop ? "desktop" : "mobile";
}
