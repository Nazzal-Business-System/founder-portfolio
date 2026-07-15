"use client";

import {
  SECTION_TRANSITION_COOLDOWN_MS,
  SECTION_TRANSITION_MS,
  type SectionNavigatorSnapshot,
  type SectionTransitionDirection,
} from "@/lib/section-navigator-motion";
import {
  clampSectionIndex,
  getSectionByIndex,
  getSectionIndex,
  isSectionId,
  type SectionId,
} from "@/lib/sections";
import {
  resetScrollSignals,
  syncScrollSignals,
} from "@/lib/section-scroll-signals";
import { isLgDesktopClient } from "@/hooks/use-lg-desktop";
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

type NavigateOptions = {
  instant?: boolean;
  updateHash?: boolean;
};

type SectionNavigatorContextValue = {
  state: SectionNavigatorSnapshot;
  activeSectionId: SectionId;
  activeSectionIndex: number;
  navigateTo: (sectionId: SectionId, options?: NavigateOptions) => void;
  navigateByDirection: (direction: SectionTransitionDirection) => void;
  /** Silent active-section updates while the document scrolls (mobile/tablet). */
  reportDocumentSection: (sectionId: SectionId) => void;
};

const SectionNavigatorContext = createContext<SectionNavigatorContextValue | null>(
  null,
);

function createSnapshot(
  activeSectionId: SectionId,
  overrides?: Partial<SectionNavigatorSnapshot>,
): SectionNavigatorSnapshot {
  return {
    activeSectionId,
    previousSectionId: null,
    isTransitioning: false,
    transitionDirection: 1,
    transitionProgress: 0,
    ...overrides,
  };
}

export function SectionNavigatorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SectionNavigatorSnapshot>(() => {
    if (typeof window === "undefined") {
      return createSnapshot("intro");
    }

    const hash = window.location.hash.slice(1);
    if (isSectionId(hash)) {
      return createSnapshot(hash);
    }

    return createSnapshot("intro");
  });

  const lockedRef = useRef(false);
  const rafRef = useRef(0);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const updateHash = useCallback((sectionId: SectionId, replace = false) => {
    const next = `#${sectionId}`;
    if (window.location.hash === next) return;

    if (replace) {
      history.replaceState({ sectionId }, "", next);
    } else {
      history.pushState({ sectionId }, "", next);
    }
  }, []);

  const finishTransition = useCallback(
    (targetId: SectionId) => {
      const settled = createSnapshot(targetId);
      setState(settled);
      syncScrollSignals(targetId, false, 1);

      window.setTimeout(() => {
        lockedRef.current = false;
      }, SECTION_TRANSITION_COOLDOWN_MS);
    },
    [],
  );

  const runTransition = useCallback(
    (
      fromId: SectionId,
      toId: SectionId,
      direction: SectionTransitionDirection,
      options?: NavigateOptions,
    ) => {
      if (lockedRef.current) return;
      if (fromId === toId && !options?.instant) return;

      lockedRef.current = true;

      if (options?.instant) {
        if (options.updateHash !== false) {
          updateHash(toId, true);
        }
        const settled = createSnapshot(toId);
        setState(settled);
        syncScrollSignals(toId, false, 1);
        lockedRef.current = false;
        return;
      }

      if (options?.updateHash !== false) {
        updateHash(toId, false);
      }

      const start = performance.now();
      const initial: SectionNavigatorSnapshot = {
        activeSectionId: toId,
        previousSectionId: fromId,
        isTransitioning: true,
        transitionDirection: direction,
        transitionProgress: 0,
      };

      setState(initial);
      syncScrollSignals(toId, true, 0);

      let lastPublished = 0;
      const tick = (now: number) => {
        const elapsed = now - start;
        const raw = Math.min(1, elapsed / SECTION_TRANSITION_MS);

        if (raw === 1 || raw - lastPublished >= 1 / 30) {
          lastPublished = raw;
          setState((prev) => ({
            ...prev,
            transitionProgress: raw,
          }));
          syncScrollSignals(toId, true, raw);
        }

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }

        finishTransition(toId);
      };

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    },
    [finishTransition, updateHash],
  );

  const navigateDocument = useCallback(
    (sectionId: SectionId, options?: NavigateOptions) => {
      if (options?.updateHash !== false) {
        updateHash(sectionId, Boolean(options?.instant));
      }
      setState(createSnapshot(sectionId));
      syncScrollSignals(sectionId, false, 1);

      const el = document.querySelector<HTMLElement>(`[data-section="${sectionId}"]`);
      if (!el) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: options?.instant || reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [updateHash],
  );

  const reportDocumentSection = useCallback(
    (sectionId: SectionId) => {
      if (stateRef.current.activeSectionId === sectionId) return;
      setState(createSnapshot(sectionId));
      syncScrollSignals(sectionId, false, 1);
      updateHash(sectionId, true);
    },
    [updateHash],
  );

  const navigateTo = useCallback(
    (sectionId: SectionId, options?: NavigateOptions) => {
      if (!isLgDesktopClient()) {
        navigateDocument(sectionId, options);
        return;
      }

      if (lockedRef.current && !options?.instant) return;
      if (stateRef.current.isTransitioning && !options?.instant) return;

      const current = stateRef.current.activeSectionId;
      if (current === sectionId && !stateRef.current.isTransitioning) return;

      const fromIndex = getSectionIndex(current);
      const toIndex = getSectionIndex(sectionId);
      const direction: SectionTransitionDirection = toIndex >= fromIndex ? 1 : -1;

      runTransition(current, sectionId, direction, options);
    },
    [navigateDocument, runTransition],
  );

  const navigateByDirection = useCallback(
    (direction: SectionTransitionDirection) => {
      if (!isLgDesktopClient()) return;

      const current = stateRef.current;
      if (current.isTransitioning || lockedRef.current) return;

      const nextIndex = clampSectionIndex(
        getSectionIndex(current.activeSectionId) + direction,
      );
      const next = getSectionByIndex(nextIndex);

      if (next.id === current.activeSectionId) return;

      runTransition(current.activeSectionId, next.id, direction);
    },
    [runTransition],
  );

  useEffect(() => {
    syncScrollSignals(state.activeSectionId, false, 1);

    const onPopState = () => {
      const nextHash = window.location.hash.slice(1);
      if (!isSectionId(nextHash)) return;

      const current = stateRef.current.activeSectionId;
      if (current === nextHash) return;

      navigateTo(nextHash, { updateHash: false });
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      cancelAnimationFrame(rafRef.current);
      resetScrollSignals();
    };
    // Intentionally omit state.activeSectionId — popstate uses stateRef for current id.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once; navigateTo is stable enough
  }, [navigateTo]);

  const value = useMemo<SectionNavigatorContextValue>(
    () => ({
      state,
      activeSectionId: state.activeSectionId,
      activeSectionIndex: getSectionIndex(state.activeSectionId),
      navigateTo,
      navigateByDirection,
      reportDocumentSection,
    }),
    [navigateTo, navigateByDirection, reportDocumentSection, state],
  );

  return (
    <SectionNavigatorContext.Provider value={value}>
      {children}
    </SectionNavigatorContext.Provider>
  );
}

export function useSectionNavigator() {
  const context = useContext(SectionNavigatorContext);
  if (!context) {
    throw new Error("useSectionNavigator must be used within SectionNavigatorProvider");
  }
  return context;
}
