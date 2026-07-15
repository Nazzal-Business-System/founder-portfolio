"use client";

import { AboutScene } from "@/components/experience/scenes/about-scene";
import { ContactScene } from "@/components/experience/scenes/contact-scene";
import { IntroScene } from "@/components/experience/scenes/intro-scene";
import { StackScene } from "@/components/experience/scenes/stack-scene";
import { WorkScene } from "@/components/experience/scenes/work-scene";
import { useSectionNavigator } from "@/contexts/section-navigator-context";
import { SECTIONS, type SectionId } from "@/lib/sections";
import { useEffect, type ReactNode } from "react";

const SCENE_BY_ID: Record<SectionId, ReactNode> = {
  intro: <IntroScene />,
  about: <AboutScene />,
  work: <WorkScene />,
  stack: <StackScene />,
  contact: <ContactScene />,
};

/**
 * Native document scroll stack for &lt;lg viewports.
 * One continuous page — no overflow lock, no section hijacking.
 */
export function MobileSectionStack() {
  const { reportDocumentSection } = useSectionNavigator();

  useEffect(() => {
    const nodes = SECTIONS.map((section) =>
      document.querySelector<HTMLElement>(`[data-section="${section.id}"]`),
    ).filter((el): el is HTMLElement => Boolean(el));

    if (nodes.length === 0) return;

    const ratios = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute("data-section") as SectionId | null;
          if (!id) continue;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestId: SectionId = "intro";
        let bestRatio = -1;
        for (const section of SECTIONS) {
          const ratio = ratios.get(section.id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = section.id;
          }
        }

        if (bestRatio > 0.2) {
          reportDocumentSection(bestId);
        }
      },
      {
        root: null,
        rootMargin: "-20% 0px -35% 0px",
        threshold: [0.15, 0.35, 0.55, 0.75],
      },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [reportDocumentSection]);

  return (
    <div className="relative w-full overflow-x-hidden">
      {SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          data-section={section.id}
          className="scroll-mt-[var(--header-height)] border-b border-white/[0.04] px-5 pt-[calc(var(--header-height)+1.5rem)] pb-16 sm:px-8 sm:pt-[calc(var(--header-height)+2rem)] sm:pb-20"
        >
          <div className="mx-auto w-full max-w-3xl">{SCENE_BY_ID[section.id]}</div>
        </section>
      ))}
    </div>
  );
}
