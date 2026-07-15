"use client";

import { cn } from "@/lib/cn";

type MobileAstroVisualProps = {
  className?: string;
  compact?: boolean;
};

/**
 * Lightweight Astro stand-in — CSS only (fallback when WebGL/model unavailable).
 */
export function MobileAstroVisual({ className, compact = false }: MobileAstroVisualProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative mx-auto flex w-full max-w-[17rem] items-end justify-center",
        compact ? "h-40" : "h-52 sm:h-56",
        className,
      )}
    >
      <div className="absolute inset-x-[18%] bottom-[18%] h-[55%] rounded-full bg-violet-500/15 blur-2xl motion-safe:animate-pulse" />
      <div className="absolute bottom-[14%] h-3 w-28 rounded-full bg-gradient-to-r from-violet-500/35 via-cyan-400/30 to-violet-400/25 shadow-[0_0_28px_rgba(139,92,246,0.35)]" />
      <div className="relative mb-6 flex h-28 w-20 flex-col items-center justify-end">
        <div className="h-16 w-14 rounded-[40%] border border-violet-400/35 bg-gradient-to-b from-violet-300/25 via-zinc-900/80 to-cyan-400/20 shadow-[inset_0_0_24px_rgba(167,139,250,0.18)]" />
        <div className="mt-1 h-2 w-10 rounded-full bg-violet-400/30" />
      </div>
      <p className="absolute bottom-0 font-mono text-[9px] tracking-[0.35em] text-violet-200/50 uppercase">
        Astro
      </p>
    </div>
  );
}
