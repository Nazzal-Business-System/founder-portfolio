import {
  BOW_ANIM_ID,
  DANCE_ANIM_ID,
  DEFAULT_ANIM_ID,
  EXERCISE_ANIM_ID,
  SLEEP_IDLE_ANIM_ID,
  STAND_UP_ANIM_ID,
  WAKE_UP_ANIM_ID,
  WAVE_ANIM_ID,
  type AstroAnimId,
} from "@/lib/astro-engine/animations";

/** Per-animation playback overrides — root motion, story blends, grounding. */
export type EngineAnimPlaybackMeta = {
  allowRootMotion: boolean;
  allowRootRotation: boolean;
  disableGroundLockDuringPlayback: boolean;
  disableHeadTracking: boolean;
  returnToIdleAfterFinish: boolean;
  resnapFeetAfterFinish: boolean;
  storyClip: boolean;
  /** When false, story advances on mixer finished (full clip playback). */
  storyCrossfadeBeforeEnd: boolean;
  /** Resnap feet + settle before the next story clip (stand-up → exercise). */
  resnapBeforeNextStoryStep: boolean;
  resnapSettleMs: number;
  blendIn: number;
  blendOut: number;
  /** PortfolioEnter story only — repeat clip N times before advancing (manual play ignores). */
  storyLoopCount: number;
  /** Local Y offset on fit group during playback (does not change config.astro.y). */
  yOffsetDuringPlayback: number;
};

const DEFAULT_PLAYBACK: EngineAnimPlaybackMeta = {
  allowRootMotion: false,
  allowRootRotation: false,
  disableGroundLockDuringPlayback: false,
  disableHeadTracking: false,
  returnToIdleAfterFinish: true,
  resnapFeetAfterFinish: false,
  storyClip: false,
  storyCrossfadeBeforeEnd: true,
  resnapBeforeNextStoryStep: false,
  resnapSettleMs: 50,
  blendIn: 0.35,
  blendOut: 0.35,
  storyLoopCount: 1,
  yOffsetDuringPlayback: 0,
};

const PLAYBACK_OVERRIDES: Partial<Record<AstroAnimId, Partial<EngineAnimPlaybackMeta>>> = {
  [WAKE_UP_ANIM_ID]: {
    allowRootMotion: true,
    allowRootRotation: true,
    disableGroundLockDuringPlayback: true,
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
    resnapFeetAfterFinish: false,
    storyClip: true,
    blendIn: 0.35,
    blendOut: 0.85,
    // Lying origin is lifted via measured intro-sleep fit.y (not a hardcoded offset).
    yOffsetDuringPlayback: 0,
  },
  [STAND_UP_ANIM_ID]: {
    allowRootMotion: true,
    allowRootRotation: true,
    disableGroundLockDuringPlayback: true,
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
    resnapFeetAfterFinish: false,
    storyClip: true,
    storyCrossfadeBeforeEnd: true,
    resnapBeforeNextStoryStep: true,
    resnapSettleMs: 50,
    blendIn: 0.85,
    blendOut: 0.75,
    yOffsetDuringPlayback: 0,
  },
  [EXERCISE_ANIM_ID]: {
    allowRootMotion: true,
    allowRootRotation: true,
    disableGroundLockDuringPlayback: true,
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
    resnapFeetAfterFinish: true,
    storyClip: true,
    storyCrossfadeBeforeEnd: false,
    resnapBeforeNextStoryStep: false,
    storyLoopCount: 3,
    blendIn: 0.25,
    blendOut: 0.35,
    yOffsetDuringPlayback: 0,
  },
  [WAVE_ANIM_ID]: {
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
  },
  [BOW_ANIM_ID]: {
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
  },
  [DANCE_ANIM_ID]: {
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
  },
  [DEFAULT_ANIM_ID]: {
    returnToIdleAfterFinish: false,
  },
  [SLEEP_IDLE_ANIM_ID]: {
    allowRootMotion: true,
    allowRootRotation: true,
    disableGroundLockDuringPlayback: true,
    disableHeadTracking: true,
    returnToIdleAfterFinish: false,
    resnapFeetAfterFinish: false,
    storyClip: false,
    blendIn: 0.72,
    blendOut: 0.58,
    yOffsetDuringPlayback: 0,
  },
  "dive-down-land": {
    allowRootMotion: true,
    allowRootRotation: true,
    disableGroundLockDuringPlayback: true,
    disableHeadTracking: true,
    returnToIdleAfterFinish: true,
    resnapFeetAfterFinish: true,
    blendIn: 0.35,
    blendOut: 0.5,
  },
};

export function getEngineAnimPlayback(animId: string): EngineAnimPlaybackMeta {
  return {
    ...DEFAULT_PLAYBACK,
    ...PLAYBACK_OVERRIDES[animId as AstroAnimId],
  };
}

/** Force root/hips back to bind pose each frame (suppresses clip root motion). */
export function shouldLockRootBones(animId: string, contactSleepGrounded = false): boolean {
  if (contactSleepGrounded) return true;
  return !getEngineAnimPlayback(animId).allowRootMotion;
}

/** Contact sleep-idle only — lock root/hips so loop does not drift off the platform. */
export function isContactSleepGrounded(animId: string, contactMode: boolean): boolean {
  return contactMode && animId === SLEEP_IDLE_ANIM_ID;
}
