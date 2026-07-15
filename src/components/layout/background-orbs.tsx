"use client";

/**
 * Atmospheric orbs — CSS-only to avoid scroll-tied GSAP on the locked desktop stage.
 */
export function BackgroundOrbs() {
  return (
    <>
      <div
        aria-hidden
        className="absolute top-[12%] left-[8%] size-72 rounded-full bg-violet-600/10 blur-3xl motion-safe:animate-pulse"
      />
      <div
        aria-hidden
        className="absolute top-[48%] right-[6%] size-80 rounded-full bg-indigo-500/10 blur-3xl motion-safe:animate-pulse [animation-delay:1.2s]"
      />
      <div
        aria-hidden
        className="absolute bottom-[10%] left-[38%] size-64 rounded-full bg-sky-500/8 blur-3xl motion-safe:animate-pulse [animation-delay:2.1s]"
      />
    </>
  );
}
