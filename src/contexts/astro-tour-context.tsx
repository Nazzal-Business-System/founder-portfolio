"use client";

import { useSectionNavigator } from "@/contexts/section-navigator-context";
import { useWorkScene } from "@/contexts/work-scene-context";
import {
  ASTRO_TOUR_STEP_COUNT,
  getTourStep,
  type AstroTourStep,
} from "@/lib/astro-tour/astro-tour-steps";
import { setAstroTourSignals } from "@/lib/astro-tour/astro-tour-signals";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type TourStatus = "idle" | "presenting" | "transitioning" | "complete";

type AstroTourContextValue = {
  isTourActive: boolean;
  tourStatus: TourStatus;
  currentStepIndex: number;
  currentStep: AstroTourStep | null;
  highlightedTargets: readonly string[];
  tourModalOpen: boolean;
  startTour: () => void;
  exitTour: (options?: { keepModalOpen?: boolean }) => void;
  nextStep: () => void;
  backStep: () => void;
  finishTour: () => void;
  openTourModal: () => void;
  closeTourModal: () => void;
};

const AstroTourContext = createContext<AstroTourContextValue | null>(null);

const WORK_SWITCH_SETTLE_MS = 360;
const CONTACT_TOUR_SETTLE_MS = 900;

function settleDelayMs(step: AstroTourStep, needsWorkSwitch: boolean): number {
  if (step.sectionId === "contact") return CONTACT_TOUR_SETTLE_MS;
  if (needsWorkSwitch) return WORK_SWITCH_SETTLE_MS;
  return 80;
}

export function AstroTourProvider({ children }: { children: ReactNode }) {
  const { state, activeSectionId, navigateTo } = useSectionNavigator();
  const { setActiveProjectIndex } = useWorkScene();

  const [isTourActive, setIsTourActive] = useState(false);
  const [tourStatus, setTourStatus] = useState<TourStatus>("idle");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [tourModalOpen, setTourModalOpen] = useState(false);
  const pendingStepRef = useRef<number | null>(null);
  const workSwitchTimerRef = useRef<number | null>(null);

  const currentStep = getTourStep(currentStepIndex);

  const highlightedTargets = useMemo(() => {
    if (!isTourActive || tourStatus !== "presenting") return [];
    return currentStep?.spotlightTargets ?? [];
  }, [currentStep, isTourActive, tourStatus]);

  const clearWorkSwitchTimer = useCallback(() => {
    if (workSwitchTimerRef.current !== null) {
      window.clearTimeout(workSwitchTimerRef.current);
      workSwitchTimerRef.current = null;
    }
  }, []);

  const applyStepSideEffects = useCallback(
    (step: AstroTourStep) => {
      if (step.workProjectIndex !== undefined) {
        setActiveProjectIndex(step.workProjectIndex);
      }
    },
    [setActiveProjectIndex],
  );

  const settlePresenting = useCallback(
    (stepIndex: number) => {
      const step = getTourStep(stepIndex);
      if (!step) return;
      applyStepSideEffects(step);
      setCurrentStepIndex(stepIndex);
      setTourStatus("presenting");
      pendingStepRef.current = null;
    },
    [applyStepSideEffects],
  );

  const beginTransitionToStep = useCallback(
    (stepIndex: number) => {
      const step = getTourStep(stepIndex);
      if (!step) return;

      pendingStepRef.current = stepIndex;
      setTourStatus("transitioning");

      const currentSection = activeSectionId;
      const needsSectionChange = step.sectionId !== currentSection;
      const needsWorkSwitch =
        step.workProjectIndex !== undefined &&
        step.sectionId === "work";

      if (needsWorkSwitch) {
        setActiveProjectIndex(step.workProjectIndex!);
      }

      if (needsSectionChange) {
        navigateTo(step.sectionId);
        return;
      }

      clearWorkSwitchTimer();
      const delay = settleDelayMs(step, Boolean(needsWorkSwitch));
      workSwitchTimerRef.current = window.setTimeout(() => {
        settlePresenting(stepIndex);
      }, delay);
    },
    [
      activeSectionId,
      clearWorkSwitchTimer,
      navigateTo,
      setActiveProjectIndex,
      settlePresenting,
    ],
  );

  useEffect(() => {
    if (!isTourActive || tourStatus !== "transitioning") return;
    if (pendingStepRef.current === null) return;
    if (state.isTransitioning) return;

    clearWorkSwitchTimer();
    const step = pendingStepRef.current !== null ? getTourStep(pendingStepRef.current) : null;
    const delay = step ? settleDelayMs(step, false) : WORK_SWITCH_SETTLE_MS;
    workSwitchTimerRef.current = window.setTimeout(() => {
      if (pendingStepRef.current !== null) {
        settlePresenting(pendingStepRef.current);
      }
    }, delay);
  }, [
    clearWorkSwitchTimer,
    isTourActive,
    settlePresenting,
    state.isTransitioning,
    tourStatus,
  ]);

  useEffect(() => {
    setAstroTourSignals(isTourActive);
    return () => setAstroTourSignals(false);
  }, [isTourActive]);

  const exitTour = useCallback(
    (options?: { keepModalOpen?: boolean }) => {
      clearWorkSwitchTimer();
      pendingStepRef.current = null;
      setIsTourActive(false);
      setTourStatus("idle");
      setCurrentStepIndex(0);
      if (!options?.keepModalOpen) {
        setTourModalOpen(false);
      }
      setAstroTourSignals(false);
    },
    [clearWorkSwitchTimer],
  );

  const startTour = useCallback(() => {
    clearWorkSwitchTimer();
    pendingStepRef.current = null;
    setIsTourActive(true);
    setTourModalOpen(true);
    setAstroTourSignals(true);

    const onIntro = activeSectionId === "intro";
    if (onIntro) {
      applyStepSideEffects(getTourStep(0)!);
      setCurrentStepIndex(0);
      setTourStatus("presenting");
      return;
    }

    beginTransitionToStep(0);
  }, [activeSectionId, applyStepSideEffects, beginTransitionToStep, clearWorkSwitchTimer]);

  const finishTour = useCallback(() => {
    setTourStatus("complete");
    exitTour();
  }, [exitTour]);

  const nextStep = useCallback(() => {
    if (!isTourActive || tourStatus === "transitioning") return;

    const step = getTourStep(currentStepIndex);
    if (step?.sleepSafe && step.finishAction) {
      finishTour();
      return;
    }

    const nextIndex = currentStepIndex + 1;
    if (nextIndex >= ASTRO_TOUR_STEP_COUNT) {
      finishTour();
      return;
    }

    beginTransitionToStep(nextIndex);
  }, [beginTransitionToStep, currentStepIndex, finishTour, isTourActive, tourStatus]);

  const backStep = useCallback(() => {
    if (!isTourActive || tourStatus === "transitioning") return;
    const prevIndex = Math.max(0, currentStepIndex - 1);
    if (prevIndex === currentStepIndex) return;
    beginTransitionToStep(prevIndex);
  }, [beginTransitionToStep, currentStepIndex, isTourActive, tourStatus]);

  const value = useMemo<AstroTourContextValue>(
    () => ({
      isTourActive,
      tourStatus,
      currentStepIndex,
      currentStep,
      highlightedTargets,
      tourModalOpen,
      startTour,
      exitTour,
      nextStep,
      backStep,
      finishTour,
      openTourModal: () => setTourModalOpen(true),
      closeTourModal: () => setTourModalOpen(false),
    }),
    [
      backStep,
      currentStep,
      currentStepIndex,
      exitTour,
      finishTour,
      highlightedTargets,
      isTourActive,
      nextStep,
      startTour,
      tourModalOpen,
      tourStatus,
    ],
  );

  return <AstroTourContext.Provider value={value}>{children}</AstroTourContext.Provider>;
}

export function useAstroTour() {
  const context = useContext(AstroTourContext);
  if (!context) {
    throw new Error("useAstroTour must be used within AstroTourProvider");
  }
  return context;
}
