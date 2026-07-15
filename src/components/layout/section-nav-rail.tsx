"use client";

import { useAstroTour } from "@/contexts/astro-tour-context";
import { useSectionNavigator } from "@/contexts/section-navigator-context";
import { cn } from "@/lib/cn";
import { SECTIONS } from "@/lib/sections";

type SectionNavRailProps = {
  activeSectionIndex: number;
};

export function SectionNavRail({ activeSectionIndex }: SectionNavRailProps) {
  const { navigateTo } = useSectionNavigator();
  const { isTourActive, exitTour } = useAstroTour();

  const handleNavigate = (sectionId: (typeof SECTIONS)[number]["id"]) => {
    if (isTourActive) exitTour();
    navigateTo(sectionId);
  };

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed top-1/2 right-4 z-[35] hidden -translate-y-1/2 lg:block"
    >
      <ul className="flex flex-col gap-2 text-right">
        {SECTIONS.map((section, index) => (
          <li key={section.id}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => handleNavigate(section.id)}
              className={cn(
                "pointer-events-auto text-[9px] tracking-[0.16em] uppercase transition-colors duration-300",
                index === activeSectionIndex
                  ? "text-violet-300/90"
                  : "text-zinc-700 hover:text-zinc-500",
              )}
            >
              {section.label}
            </button>
          </li>
        ))}
      </ul>

      <div className="relative mt-3 ml-auto h-36 w-px bg-white/8">
        <div
          className="absolute top-0 left-0 w-full origin-top bg-gradient-to-b from-violet-400/80 via-indigo-400/70 to-violet-500/60 transition-[height] duration-300 ease-out"
          style={{
            height: `${(activeSectionIndex / (SECTIONS.length - 1)) * 100}%`,
          }}
        />
        <div
          className="absolute left-1/2 size-1 -translate-x-1/2 rounded-full bg-violet-300/90 shadow-[0_0_6px_rgba(196,181,253,0.7)] transition-[top] duration-300 ease-out"
          style={{
            top: `${(activeSectionIndex / (SECTIONS.length - 1)) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
