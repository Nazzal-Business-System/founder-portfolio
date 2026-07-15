import type { IntroSkipReason } from "@/lib/astro-engine/story-events";

let skipHandler: ((reason: IntroSkipReason) => void) | null = null;

/** AstroModel registers — UI calls requestPortfolioIntroSkip. */
export function registerPortfolioIntroSkipHandler(
  handler: (reason: IntroSkipReason) => void,
): () => void {
  skipHandler = handler;
  return () => {
    if (skipHandler === handler) skipHandler = null;
  };
}

export function requestPortfolioIntroSkip(reason: IntroSkipReason): void {
  skipHandler?.(reason);
}
