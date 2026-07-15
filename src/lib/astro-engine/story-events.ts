import {
  BOW_ANIM_ID,
  DEFAULT_ANIM_ID,
  EXERCISE_ANIM_ID,
  SLEEP_IDLE_ANIM_ID,
  STAND_UP_ANIM_ID,
  WAKE_UP_ANIM_ID,
  type AstroAnimId,
} from "@/lib/astro-engine/animations";

/** Story event identifiers — behavior layer requests these, not scattered timers. */
export const StoryEvent = {
  PortfolioEnter: "PortfolioEnter",
  PortfolioExit: "PortfolioExit",
} as const;

export const PortfolioEnter = {
  event: StoryEvent.PortfolioEnter,
} as const;

/** Lying → standing bridge between wake-up and jumping-jacks. */
export const PORTFOLIO_ENTER_BRIDGE_ANIM_ID: AstroAnimId = STAND_UP_ANIM_ID;

/** Full enter story: wake-up → stand-up → jumping-jacks → idle-3 */
export const PORTFOLIO_ENTER_USE_EXERCISE = true;

export type StoryEventName = (typeof StoryEvent)[keyof typeof StoryEvent];

export type PortfolioEnterPhase =
  | "pending"
  | "wake-up"
  | "bridge"
  | "exercise"
  | "complete"
  | "skipped";

export type IntroSkipReason = "button" | "scroll" | "none";

export type PortfolioEnterState = {
  event: typeof StoryEvent.PortfolioEnter;
  phase: PortfolioEnterPhase;
  requested: boolean;
  complete: boolean;
  reducedMotion: boolean;
  introSkipped: boolean;
  skipReason: IntroSkipReason;
};

/** Page scroll past intro — auto-skip PortfolioEnter. */
export const INTRO_SCROLL_SKIP_PAGE_PROGRESS = 0.05;

/** Hero local progress — auto-skip when user scrolls intro content away. */
export const INTRO_SCROLL_SKIP_HERO_PROGRESS = 0.12;

/**
 * PortfolioExit — architecture only (M6C). No playback or timers yet.
 *
 * Future sequence:
 *   PortfolioExit → sleep animation → disable tracking → dim glow → sleep
 */
export const PortfolioExit = {
  event: StoryEvent.PortfolioExit,
  implemented: false as const,
  plannedSteps: [
    "sleep-animation",
    "disable-tracking",
    "dim-glow",
    "sleep",
  ] as const,
};

export type PortfolioExitPlan = typeof PortfolioExit;

/**
 * Contact section — scroll-triggered sleep story (M7B).
 *
 * Sequence:
 *   User reaches Contact → disable guide behaviors → dim glow → optional bow → sleep-idle loop
 */
export const ContactStory = {
  event: "ContactReached" as const,
  implemented: true as const,
  sleepIdleAnimId: SLEEP_IDLE_ANIM_ID,
  plannedSteps: ["disable-guide", "dim-glow", "formal-bow", "sleep-idle-loop"] as const,
};

export type ContactStoryPhase = "idle-guide" | "entering" | "sleeping" | "skipped";

export const CONTACT_ENTER_PROGRESS = 0.35;
export const CONTACT_EXIT_PROGRESS = 0.15;

export type ContactSleepOptions = {
  playBow: boolean;
  reducedMotionPolicy: "sleep" | "idle" | "skip";
};

export type ContactStoryState = {
  phase: ContactStoryPhase;
  contactMode: boolean;
  requested: boolean;
};

const contactStoryState: ContactStoryState = {
  phase: "idle-guide",
  contactMode: false,
  requested: false,
};

export function getContactStoryState(): ContactStoryState {
  return contactStoryState;
}

export function getContactPhase(): ContactStoryPhase {
  return contactStoryState.phase;
}

/** True while entering bow or sleeping — gates dance, tracking, life, wave click. */
export function isContactMode(): boolean {
  return contactStoryState.contactMode;
}

export function isContactSleeping(): boolean {
  return contactStoryState.phase === "sleeping";
}

export function shouldEnterContactSleep(
  sectionId: string,
  sectionProgress: number,
  enabled: boolean,
): boolean {
  if (!enabled) return false;
  if (contactStoryState.requested) return false;
  if (contactStoryState.phase !== "idle-guide") return false;
  return sectionId === "contact" && sectionProgress >= CONTACT_ENTER_PROGRESS;
}

/**
 * Revert contact story when scroll leaves Contact (when reversible is enabled).
 * Wakes from entering or sleeping — resets state so Contact can trigger again.
 */
export function tryRevertContactStory(
  reversible: boolean,
  sectionId: string,
  sectionProgress: number,
): boolean {
  if (!reversible) return false;
  const state = contactStoryState;
  if (state.phase === "idle-guide" || state.phase === "skipped") return false;

  const offContact =
    sectionId !== "contact" || sectionProgress < CONTACT_EXIT_PROGRESS;
  if (!offContact) return false;

  if (state.phase === "entering" || state.phase === "sleeping") {
    state.phase = "idle-guide";
    state.contactMode = false;
    state.requested = false;
    return true;
  }

  return false;
}

/**
 * Request Contact sleep from scroll + storySettled gate.
 * Returns first clip to play, or null when skipped / already requested.
 */
export function requestContactSleep(
  options: ContactSleepOptions,
  reducedMotion: boolean,
  resolveClip: StoryClipResolver,
): AstroAnimId | null {
  const state = contactStoryState;
  if (state.requested || state.phase !== "idle-guide") return null;

  state.requested = true;

  if (reducedMotion) {
    if (options.reducedMotionPolicy === "sleep" && resolveClip(SLEEP_IDLE_ANIM_ID)) {
      state.phase = "sleeping";
      state.contactMode = true;
      return SLEEP_IDLE_ANIM_ID;
    }
    state.phase = "skipped";
    state.contactMode = false;
    return null;
  }

  state.contactMode = true;
  state.phase = "entering";

  if (options.playBow && resolveClip(BOW_ANIM_ID)) {
    return BOW_ANIM_ID;
  }

  if (resolveClip(SLEEP_IDLE_ANIM_ID)) {
    state.phase = "sleeping";
    return SLEEP_IDLE_ANIM_ID;
  }

  state.phase = "skipped";
  state.contactMode = false;
  return null;
}

/** Bow finished during contact story — advance to sleep-idle; modal bow while sleeping returns sleep-idle. */
export function resolveContactAfterClip(
  finishedId: string,
  resolveClip: StoryClipResolver,
): AstroAnimId | null {
  const state = contactStoryState;
  if (finishedId !== BOW_ANIM_ID) return null;

  if (state.phase === "entering") {
    if (!resolveClip(SLEEP_IDLE_ANIM_ID)) return null;
    state.phase = "sleeping";
    return SLEEP_IDLE_ANIM_ID;
  }

  if (state.phase === "sleeping") {
    return SLEEP_IDLE_ANIM_ID;
  }

  return null;
}

export type StoryClipResolver = (id: string) => unknown | null;

let portfolioEnterState: PortfolioEnterState | null = null;

function createPortfolioEnterState(reducedMotion: boolean): PortfolioEnterState {
  if (reducedMotion) {
    return {
      event: StoryEvent.PortfolioEnter,
      phase: "skipped",
      requested: true,
      complete: true,
      reducedMotion: true,
      introSkipped: false,
      skipReason: "none",
    };
  }
  return {
    event: StoryEvent.PortfolioEnter,
    phase: "pending",
    requested: false,
    complete: false,
    reducedMotion: false,
    introSkipped: false,
    skipReason: "none",
  };
}

/** Once per full page load — survives React re-renders, resets on navigation refresh. */
export function getPortfolioEnterState(reducedMotion = false): PortfolioEnterState {
  if (!portfolioEnterState) {
    portfolioEnterState = createPortfolioEnterState(reducedMotion);
  }
  return portfolioEnterState;
}

export function isPortfolioEnterComplete(state = getPortfolioEnterState()): boolean {
  return state.complete;
}

export function getPortfolioEnterPhase(state = getPortfolioEnterState()): PortfolioEnterPhase {
  return state.phase;
}

export function hasBridgeClip(resolveClip: StoryClipResolver): boolean {
  return (
    PORTFOLIO_ENTER_BRIDGE_ANIM_ID !== null &&
    resolveClip(PORTFOLIO_ENTER_BRIDGE_ANIM_ID) != null
  );
}

export function hasExerciseClip(resolveClip: StoryClipResolver): boolean {
  return PORTFOLIO_ENTER_USE_EXERCISE && resolveClip(EXERCISE_ANIM_ID) != null;
}

/**
 * Request PortfolioEnter from the behavior layer. Returns the first clip to play,
 * or null when the story is skipped / already finished.
 */
export function requestPortfolioEnter(
  reducedMotion: boolean,
  resolveClip: StoryClipResolver,
): AstroAnimId | null {
  const state = getPortfolioEnterState(reducedMotion);
  if (state.complete) return null;

  if (state.requested) {
    if (state.phase === "wake-up") return WAKE_UP_ANIM_ID;
    if (state.phase === "bridge" && PORTFOLIO_ENTER_BRIDGE_ANIM_ID) {
      return PORTFOLIO_ENTER_BRIDGE_ANIM_ID;
    }
    if (state.phase === "exercise") return EXERCISE_ANIM_ID;
    return null;
  }

  state.requested = true;
  state.reducedMotion = reducedMotion;

  if (reducedMotion) {
    state.phase = "skipped";
    state.complete = true;
    return null;
  }

  if (!resolveClip(WAKE_UP_ANIM_ID)) {
    state.phase = "complete";
    state.complete = true;
    return null;
  }

  state.phase = "wake-up";
  return WAKE_UP_ANIM_ID;
}

/**
 * Called near the end of a story clip (crossfade window) — not on mixer "finished".
 * Returns the next clip id to blend into.
 */
export function advancePortfolioEnterAtNearEnd(
  currentId: string,
  resolveClip: StoryClipResolver,
  state = getPortfolioEnterState(),
): AstroAnimId | null {
  if (state.complete || state.reducedMotion) return null;

  if (currentId === WAKE_UP_ANIM_ID) {
    if (hasBridgeClip(resolveClip) && PORTFOLIO_ENTER_BRIDGE_ANIM_ID) {
      state.phase = "bridge";
      return PORTFOLIO_ENTER_BRIDGE_ANIM_ID;
    }
    if (hasExerciseClip(resolveClip)) {
      state.phase = "exercise";
      return EXERCISE_ANIM_ID;
    }
    state.phase = "complete";
    state.complete = true;
    return DEFAULT_ANIM_ID;
  }

  if (PORTFOLIO_ENTER_BRIDGE_ANIM_ID && currentId === PORTFOLIO_ENTER_BRIDGE_ANIM_ID) {
    if (hasExerciseClip(resolveClip)) {
      state.phase = "exercise";
      return EXERCISE_ANIM_ID;
    }
    state.phase = "complete";
    state.complete = true;
    return DEFAULT_ANIM_ID;
  }

  if (currentId === EXERCISE_ANIM_ID) {
    state.phase = "complete";
    state.complete = true;
    return DEFAULT_ANIM_ID;
  }

  return null;
}

/**
 * Legacy finished-handler path for non-story one-shots only.
 */
export function resolvePortfolioEnterAfterClip(
  finishedId: string,
  resolveClip: StoryClipResolver,
  state = getPortfolioEnterState(),
): AstroAnimId | undefined {
  if (state.complete || state.reducedMotion) return undefined;

  if (finishedId === WAKE_UP_ANIM_ID) {
    if (hasBridgeClip(resolveClip) && PORTFOLIO_ENTER_BRIDGE_ANIM_ID) {
      state.phase = "bridge";
      return PORTFOLIO_ENTER_BRIDGE_ANIM_ID;
    }
    if (hasExerciseClip(resolveClip)) {
      state.phase = "exercise";
      return EXERCISE_ANIM_ID;
    }
    state.phase = "complete";
    state.complete = true;
    return DEFAULT_ANIM_ID;
  }

  if (PORTFOLIO_ENTER_BRIDGE_ANIM_ID && finishedId === PORTFOLIO_ENTER_BRIDGE_ANIM_ID) {
    if (hasExerciseClip(resolveClip)) {
      state.phase = "exercise";
      return EXERCISE_ANIM_ID;
    }
    state.phase = "complete";
    state.complete = true;
    return DEFAULT_ANIM_ID;
  }

  if (finishedId === EXERCISE_ANIM_ID) {
    state.phase = "complete";
    state.complete = true;
    return DEFAULT_ANIM_ID;
  }

  return undefined;
}

/** True while wake-up / stand-up / exercise clips are playing before idle is reached. */
export function isPortfolioEnterStoryPlaying(state = getPortfolioEnterState()): boolean {
  return state.requested && !state.complete && !state.reducedMotion;
}

/** True while intro sequence is active and user may skip. */
export function isPortfolioEnterSkippable(state = getPortfolioEnterState()): boolean {
  if (state.complete || state.reducedMotion) return false;
  return (
    state.phase === "wake-up" ||
    state.phase === "bridge" ||
    state.phase === "exercise"
  );
}

export function wasPortfolioIntroSkipped(state = getPortfolioEnterState()): boolean {
  return state.introSkipped;
}

export function getIntroSkipReason(state = getPortfolioEnterState()): IntroSkipReason {
  return state.skipReason;
}

/**
 * Skip PortfolioEnter — crossfade target is idle-3 (caller plays animation).
 * Returns false if intro already complete or not skippable.
 */
export function skipPortfolioEnter(reason: IntroSkipReason): boolean {
  const state = getPortfolioEnterState();
  if (!isPortfolioEnterSkippable(state)) return false;
  state.phase = "skipped";
  state.complete = true;
  state.introSkipped = true;
  state.skipReason = reason;
  return true;
}

export function shouldAutoSkipIntroOnScroll(
  pageProgress: number,
  heroProgress: number,
  activeSectionId: string,
): boolean {
  if (activeSectionId !== "intro") return true;
  if (pageProgress > INTRO_SCROLL_SKIP_PAGE_PROGRESS) return true;
  if (heroProgress > INTRO_SCROLL_SKIP_HERO_PROGRESS) return true;
  return false;
}
