"use client";

import { requestPortfolioIntroSkip } from "@/lib/astro-engine/astro-intro-skip";
import { astroStorySignals } from "@/lib/astro-engine/astro-story-signals";
import { useEffect, useState } from "react";

/** Premium skip control — visible only during PortfolioEnter intro sequence. */
export function AstroIntroSkipButton() {
  const [introSkippable, setIntroSkippable] = useState(false);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setIntroSkippable(astroStorySignals.debug.introSkippable);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!introSkippable) return null;

  return (
    <button
      type="button"
      onClick={() => requestPortfolioIntroSkip("button")}
      className="pointer-events-auto absolute right-5 bottom-8 z-20 rounded-full border border-violet-400/30 bg-zinc-950/50 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-violet-100/90 uppercase shadow-[0_8px_32px_rgba(15,10,30,0.45)] backdrop-blur-md transition duration-300 hover:border-violet-300/45 hover:bg-violet-950/40 hover:text-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50 sm:right-6 sm:bottom-10"
      aria-label="Skip intro animation"
    >
      Skip intro
    </button>
  );
}
