/**
 * Cached WebGL probe — never allocate a new GPU context per call.
 * previous uncached probes were a primary cause of
 * "Too many active WebGL contexts. Oldest context will be lost."
 */

let cachedSupport: boolean | null = null;

export function checkWebGLSupport(): boolean {
  if (cachedSupport !== null) return cachedSupport;

  if (typeof document === "undefined") {
    cachedSupport = false;
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("experimental-webgl", { failIfMajorPerformanceCaveat: false });

    cachedSupport = Boolean(gl);

    if (gl && "getExtension" in gl) {
      const lose = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
      lose?.loseContext();
    }
  } catch {
    cachedSupport = false;
  }

  return cachedSupport;
}
