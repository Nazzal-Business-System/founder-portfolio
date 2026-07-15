/**
 * Development-only WebGL mount accounting.
 * Production builds tree-shake the log body via NODE_ENV checks.
 */

let astroRendererMounts = 0;
let atmosphereRendererMounts = 0;
let mobileAstroRendererMounts = 0;

export function trackRendererMount(kind: "astro" | "atmosphere" | "mobile-astro") {
  if (process.env.NODE_ENV !== "development") {
    return () => {};
  }

  if (kind === "astro") astroRendererMounts += 1;
  if (kind === "atmosphere") atmosphereRendererMounts += 1;
  if (kind === "mobile-astro") mobileAstroRendererMounts += 1;

  // Concise one-liner; avoids scroll spam.
  console.debug(
    `[WebGL] mount ${kind} | active≈ astro:${astroRendererMounts} atm:${atmosphereRendererMounts} mobile:${mobileAstroRendererMounts}`,
  );

  return () => {
    if (kind === "astro") astroRendererMounts = Math.max(0, astroRendererMounts - 1);
    if (kind === "atmosphere") atmosphereRendererMounts = Math.max(0, atmosphereRendererMounts - 1);
    if (kind === "mobile-astro") {
      mobileAstroRendererMounts = Math.max(0, mobileAstroRendererMounts - 1);
    }
    console.debug(
      `[WebGL] unmount ${kind} | active≈ astro:${astroRendererMounts} atm:${atmosphereRendererMounts} mobile:${mobileAstroRendererMounts}`,
    );
  };
}

export function logContextEvent(kind: string, event: "lost" | "restored") {
  if (process.env.NODE_ENV !== "development") return;
  console.warn(`[WebGL] ${kind} context ${event}`);
}
