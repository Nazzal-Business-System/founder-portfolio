import type { ContactGroundingMode } from "@/lib/astro-engine/contact-sleep-anchor";
import type {
  ContactStoryPhase,
  IntroSkipReason,
  PortfolioEnterPhase,
} from "@/lib/astro-engine/story-events";

export type AstroStoryDebug = {
  storyStep: PortfolioEnterPhase | "none";
  currentStoryClip: string | null;
  actionName: string | null;
  actionTime: number;
  clipDuration: number;
  actionWeight: number;
  storyStepIndex: number;
  isStoryPlaying: boolean;
  introSkippable: boolean;
  introSkipped: boolean;
  skipReason: IntroSkipReason;
  rootLockEnabled: boolean;
  resnapPending: boolean;
  isResnappingBetweenStorySteps: boolean;
  lastFinishedActionName: string | null;
  storyAdvancePending: boolean;
  storyLoopCount: number;
  storyLoopIndex: number;
  elapsedStoryClipTime: number;
  targetStoryDuration: number;
  contactPhase: ContactStoryPhase;
  contactMode: boolean;
  contactReversible: boolean;
  contactSleepGrounding: boolean;
  contactGroundingMode: ContactGroundingMode;
  contactGuideGated: boolean;
  contactSleepOffsetY: number;
  modelWorldY: number;
  hipsWorldY: number;
  feetMinWorldY: number;
  platformTopY: number;
  targetGroundY: number;
  glowDim: number;
  currentContactClip: string | null;
};

export const astroStorySignals: { debug: AstroStoryDebug } = {
  debug: {
    storyStep: "none",
    currentStoryClip: null,
    actionName: null,
    actionTime: 0,
    clipDuration: 0,
    actionWeight: 0,
    storyStepIndex: 0,
    isStoryPlaying: false,
    introSkippable: false,
    introSkipped: false,
    skipReason: "none",
    rootLockEnabled: true,
    resnapPending: false,
    isResnappingBetweenStorySteps: false,
    lastFinishedActionName: null,
    storyAdvancePending: false,
    storyLoopCount: 0,
    storyLoopIndex: 0,
    elapsedStoryClipTime: 0,
    targetStoryDuration: 0,
    contactPhase: "idle-guide",
    contactMode: false,
    contactReversible: false,
    contactSleepGrounding: false,
    contactGroundingMode: "off",
    contactGuideGated: false,
    contactSleepOffsetY: 0,
    modelWorldY: 0,
    hipsWorldY: 0,
    feetMinWorldY: 0,
    platformTopY: 0,
    targetGroundY: 0,
    glowDim: 0,
    currentContactClip: null,
  },
};

export function publishAstroStorySignals(debug: Partial<AstroStoryDebug>) {
  astroStorySignals.debug = { ...astroStorySignals.debug, ...debug };
}

export function storyStepIndexForPhase(phase: PortfolioEnterPhase): number {
  switch (phase) {
    case "pending":
      return 0;
    case "wake-up":
      return 1;
    case "bridge":
      return 2;
    case "exercise":
      return 3;
    case "complete":
    case "skipped":
      return 4;
    default:
      return 0;
  }
}
