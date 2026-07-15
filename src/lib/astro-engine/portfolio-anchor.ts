/** Viewport anchor for fixed right-strip Astro companion (desktop only). */
export const PORTFOLIO_ASTRO_CLIP_LEFT = 0.62;

export const PORTFOLIO_ASTRO_Z_CLASS = "z-[30]";

export const PORTFOLIO_ASTRO_CLIP_PATH = `inset(0 0 0 ${PORTFOLIO_ASTRO_CLIP_LEFT * 100}%)`;

/** Main content should stay left of this viewport fraction. */
export const PORTFOLIO_CONTENT_SAFE_RIGHT_FRAC = 0.6;

export function portfolioAstroStripWidthCss(): string {
  return `${(1 - PORTFOLIO_ASTRO_CLIP_LEFT) * 100}%`;
}
