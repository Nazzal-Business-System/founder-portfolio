"use client";

import { PortfolioAstroCanvas } from "@/components/portfolio/PortfolioAstroCanvas";
import { AstroIntroSkipButton } from "@/components/portfolio/AstroIntroSkipButton";
import { AstroGuideModal } from "@/components/astro-engine/AstroGuideModal";
import { useAstroTour } from "@/contexts/astro-tour-context";
import { BOW_ANIM_ID, DEFAULT_ANIM_ID, WAVE_ANIM_ID, type AstroAnimId } from "@/lib/astro-engine/animations";
import type { AstroGuideClickOptions } from "@/lib/astro-engine/astro-guide-messages";
import {
  publishAstroGuideDebug,
  resetAstroGuideDebug,
  resolveAstroGuideMessage,
} from "@/lib/astro-engine/astro-guide-messages";
import { ASTRO_TOUR_STEP_COUNT } from "@/lib/astro-tour/astro-tour-steps";
import type { AstroEngineConfig } from "@/lib/astro-engine/config";
import {
  PORTFOLIO_ASTRO_Z_CLASS,
  portfolioAstroStripWidthCss,
} from "@/lib/astro-engine/portfolio-anchor";
import { PORTFOLIO_ASTRO_CONFIG } from "@/lib/astro-engine/portfolio-config";
import { isContactSleeping } from "@/lib/astro-engine/story-events";
import { snapAstroYWithFootLock } from "@/lib/astro-engine/grounding";
import { platformTopY } from "@/lib/astro-engine/config";
import { scrollSignals } from "@/lib/scroll-signals";
import type { SectionId } from "@/lib/sections";
import { isSectionId } from "@/lib/sections";
import { useCallback, useMemo, useRef, useState } from "react";

export function PortfolioAstroGuide() {
  const {
    isTourActive,
    tourModalOpen,
    currentStep,
    currentStepIndex,
    tourStatus,
    startTour,
    exitTour,
    nextStep,
    backStep,
    finishTour,
  } = useAstroTour();

  const [config, setConfig] = useState<AstroEngineConfig>(PORTFOLIO_ASTRO_CONFIG);
  const footLockAppliedRef = useRef(false);

  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [guideSleepSafe, setGuideSleepSafe] = useState(false);
  const [guideSectionId, setGuideSectionId] = useState<SectionId>("intro");
  const playAnimationRef = useRef<((id: AstroAnimId) => void) | null>(null);
  const currentAnimIdRef = useRef<string>(DEFAULT_ANIM_ID);

  const modalOpen = guideModalOpen || (isTourActive && tourModalOpen);

  const guideContent = useMemo(
    () => resolveAstroGuideMessage(guideSectionId),
    [guideSectionId],
  );

  const handleFootLockReady = useCallback(
    (restFeetOffsetY: number, options?: { mode?: "initial" | "standing" }) => {
      const mode = options?.mode ?? "initial";
      if (mode === "initial") {
        if (footLockAppliedRef.current) return;
        footLockAppliedRef.current = true;
      }
      setConfig((prev) =>
        snapAstroYWithFootLock(prev, restFeetOffsetY, platformTopY(prev)),
      );
    },
    [],
  );

  const handleAstroClick = useCallback(
    (options?: AstroGuideClickOptions) => {
      if (isTourActive) return;

      const sectionId = isSectionId(scrollSignals.activeSectionId)
        ? scrollSignals.activeSectionId
        : "intro";
      const sleepSafe = options?.sleepSafe ?? isContactSleeping();
      const animationMode = sleepSafe ? "sleep-safe" : "normal";

      setGuideSectionId(sectionId);
      setGuideSleepSafe(sleepSafe);
      publishAstroGuideDebug({
        activeGuideSection: sectionId,
        guideMessageKey: sectionId,
        guideAnimationMode: animationMode,
        guideOpenedWhileSleeping: sleepSafe,
      });
      setGuideModalOpen(true);
    },
    [isTourActive],
  );

  const handleCloseGuideModal = useCallback(() => {
    setGuideModalOpen(false);
    if (!guideSleepSafe && !isContactSleeping()) {
      playAnimationRef.current?.(BOW_ANIM_ID);
    }
    resetAstroGuideDebug();
    setGuideSleepSafe(false);
  }, [guideSleepSafe]);

  const handleStartTour = useCallback(() => {
    setGuideModalOpen(false);
    resetAstroGuideDebug();
    setGuideSleepSafe(false);
    startTour();
    if (!isContactSleeping()) {
      playAnimationRef.current?.(WAVE_ANIM_ID);
    }
  }, [startTour]);

  const handleExitTour = useCallback(() => {
    const wasSleeping = isContactSleeping() || currentStep?.sleepSafe;
    exitTour();
    if (!wasSleeping) {
      playAnimationRef.current?.(BOW_ANIM_ID);
    }
  }, [currentStep?.sleepSafe, exitTour]);

  const handleFinishTour = useCallback(() => {
    finishTour();
  }, [finishTour]);

  return (
    <>
      {/* Reserved Astro stage — always sized; never unmounted while navigating sections. */}
      <div
        aria-hidden={!modalOpen}
        className={`pointer-events-none fixed top-0 right-0 bottom-0 hidden overflow-hidden lg:block ${PORTFOLIO_ASTRO_Z_CLASS}`}
        style={{
          width: portfolioAstroStripWidthCss(),
          contain: "layout paint size",
        }}
      >
        <PortfolioAstroCanvas
          config={config}
          modalOpen={modalOpen}
          onAstroClick={handleAstroClick}
          playAnimationRef={playAnimationRef}
          currentAnimIdRef={currentAnimIdRef}
          onFootLockReady={handleFootLockReady}
        />
        <AstroIntroSkipButton />
      </div>

      <AstroGuideModal
        open={modalOpen}
        onClose={isTourActive ? handleExitTour : handleCloseGuideModal}
        content={isTourActive ? undefined : guideContent}
        sleepSafe={isTourActive ? currentStep?.sleepSafe : guideSleepSafe}
        onStartTour={handleStartTour}
        tour={
          isTourActive && currentStep
            ? {
                step: currentStep,
                stepIndex: currentStepIndex,
                totalSteps: ASTRO_TOUR_STEP_COUNT,
                onNext: currentStep.sleepSafe && currentStep.finishAction ? handleFinishTour : nextStep,
                onBack: backStep,
                onExit: handleExitTour,
                isTransitioning: tourStatus === "transitioning",
              }
            : undefined
        }
      />
    </>
  );
}
