"use client";

import { SectionLayer } from "@/components/experience/section-layer";
import { MobileSectionStack } from "@/components/experience/mobile-section-stack";
import { AboutScene } from "@/components/experience/scenes/about-scene";
import { ContactScene } from "@/components/experience/scenes/contact-scene";
import { IntroScene } from "@/components/experience/scenes/intro-scene";
import { StackScene } from "@/components/experience/scenes/stack-scene";
import { WorkScene } from "@/components/experience/scenes/work-scene";
import { SectionNavRail } from "@/components/layout/section-nav-rail";
import { useSectionNavigator } from "@/contexts/section-navigator-context";
import { useLgDesktop } from "@/hooks/use-lg-desktop";
import { useSectionNavigatorInput } from "@/hooks/use-section-navigator-input";

export function SectionViewport() {
  const isDesktop = useLgDesktop();
  const { state, activeSectionIndex } = useSectionNavigator();
  useSectionNavigatorInput();

  if (!isDesktop) {
    return <MobileSectionStack />;
  }

  return (
    <div className="relative h-[100dvh] max-h-[100svh] w-full overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5] bg-[radial-gradient(ellipse_90%_60%_at_42%_48%,rgba(9,9,11,0.42)_0%,rgba(9,9,11,0.18)_45%,transparent_72%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5] bg-[linear-gradient(to_bottom,rgba(9,9,11,0.35)_0%,transparent_14%,transparent_86%,rgba(9,9,11,0.4)_100%)]"
      />

      <div className="relative z-20 h-full w-full">
        <SectionLayer sectionId="intro" state={state}>
          <IntroScene />
        </SectionLayer>

        <SectionLayer sectionId="about" state={state}>
          <AboutScene />
        </SectionLayer>

        <SectionLayer sectionId="work" state={state}>
          <WorkScene />
        </SectionLayer>

        <SectionLayer sectionId="stack" state={state}>
          <StackScene />
        </SectionLayer>

        <SectionLayer sectionId="contact" state={state}>
          <ContactScene />
        </SectionLayer>
      </div>

      <SectionNavRail activeSectionIndex={activeSectionIndex} />
    </div>
  );
}
