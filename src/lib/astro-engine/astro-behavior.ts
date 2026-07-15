import type { NdcPointer } from "@/lib/astro-engine/cursor-ndc";
import { BOW_ANIM_ID, DEFAULT_ANIM_ID, DANCE_ANIM_ID, WAVE_ANIM_ID } from "@/lib/astro-engine/animations";
import type { AstroLifeConfig } from "@/lib/astro-engine/config";
import {
  requestPortfolioEnter,
  resolvePortfolioEnterAfterClip,
  type StoryClipResolver,
} from "@/lib/astro-engine/story-events";
import type { AstroAnimId } from "@/lib/astro-engine/animations";
import * as THREE from "three";

export type AstroBehaviorState =
  | "waking"
  | "idle"
  | "curious"
  | "greeting"
  | "modalOpen"
  | "returning"
  | "dancing";

export type AstroBehaviorDebug = {
  behaviorState: AstroBehaviorState;
  nextIdleGlanceIn: number;
  breathingPhase: number;
};

export type AstroBehaviorFrameInput = {
  now: number;
  delta: number;
  modalOpen: boolean;
  currentAnimId: string;
  rawMouse: NdcPointer;
  mouseMoved: boolean;
  headTrackingAllowed: boolean;
  storyEnterComplete: boolean;
  life: AstroLifeConfig;
  reducedMotion: boolean;
};

export type AstroBehaviorFrameOutput = {
  behaviorState: AstroBehaviorState;
  processedMouse: NdcPointer;
  breathingPitch: number;
  breathingPhase: number;
  glowPulse: number;
  glanceYaw: number;
  glancePitch: number;
  debug: AstroBehaviorDebug;
};

type CuriosityState = {
  lagged: NdcPointer;
  pending: NdcPointer;
  lastMoveAt: number;
  followAt: number;
  following: boolean;
};

type GlanceState = {
  nextAt: number;
  active: boolean;
  progress: number;
  dirYaw: number;
  dirPitch: number;
};

export type AstroBehaviorRuntime = {
  curiosity: CuriosityState;
  glance: GlanceState;
  breathingPhase: number;
};

const CURIOSITY_DELAY_MS = 150;
const CURIOSITY_HOLD_MS = 520;
const CURIOSITY_NEUTRAL_DECAY = 0.035;
const BREATHING_PERIOD_S = 4.8;
const BREATHING_PITCH_AMP = 0.0035;
const GLANCE_MIN_S = 18;
const GLANCE_MAX_S = 35;
const GLANCE_DURATION_S = 2.4;
const GLANCE_YAW_AMP = 0.32;
const GLANCE_PITCH_AMP = 0.1;

export function createAstroBehaviorRuntime(now = performance.now()): AstroBehaviorRuntime {
  return {
    curiosity: {
      lagged: { x: 0, y: 0 },
      pending: { x: 0, y: 0 },
      lastMoveAt: now,
      followAt: now,
      following: false,
    },
    glance: {
      nextAt: now + GLANCE_MIN_S + Math.random() * (GLANCE_MAX_S - GLANCE_MIN_S),
      active: false,
      progress: 0,
      dirYaw: 0,
      dirPitch: 0,
    },
    breathingPhase: 0,
  };
}

function resolveBehaviorState(
  input: AstroBehaviorFrameInput,
  curiosityFollowing: boolean,
): AstroBehaviorState {
  if (!input.storyEnterComplete) return "waking";
  if (input.currentAnimId === BOW_ANIM_ID) return "returning";
  if (input.currentAnimId === DANCE_ANIM_ID) return "dancing";
  if (input.currentAnimId === WAVE_ANIM_ID) return "greeting";
  if (input.modalOpen) return "modalOpen";
  if (
    input.life.curiosityEnabled &&
    input.headTrackingAllowed &&
    (input.mouseMoved || curiosityFollowing)
  ) {
    return "curious";
  }
  return "idle";
}

function scheduleNextGlance(glance: GlanceState, now: number) {
  glance.nextAt = now + (GLANCE_MIN_S + Math.random() * (GLANCE_MAX_S - GLANCE_MIN_S)) * 1000;
}

function updateCuriosity(
  state: CuriosityState,
  raw: NdcPointer,
  now: number,
  delta: number,
  enabled: boolean,
  mouseMoved: boolean,
): { processed: NdcPointer; following: boolean } {
  if (!enabled) {
    state.lagged.x = raw.x;
    state.lagged.y = raw.y;
    state.pending.x = raw.x;
    state.pending.y = raw.y;
    state.following = false;
    return { processed: { x: raw.x, y: raw.y }, following: false };
  }

  const factor = 1 - Math.pow(1 - 0.1, delta * 60);

  if (mouseMoved) {
    state.lastMoveAt = now;
    state.pending.x = raw.x;
    state.pending.y = raw.y;
    if (!state.following) {
      state.followAt = now + CURIOSITY_DELAY_MS;
    }
  } else if (now - state.lastMoveAt > 90) {
    state.following = false;
  }

  if (!state.following && now >= state.followAt && (mouseMoved || now - state.lastMoveAt < CURIOSITY_HOLD_MS)) {
    state.following = true;
  }

  if (state.following) {
    state.lagged.x = THREE.MathUtils.lerp(state.lagged.x, state.pending.x, factor);
    state.lagged.y = THREE.MathUtils.lerp(state.lagged.y, state.pending.y, factor);
  }

  const stoppedFor = now - state.lastMoveAt;
  if (!mouseMoved && stoppedFor >= CURIOSITY_HOLD_MS) {
    const slow = 1 - Math.pow(1 - CURIOSITY_NEUTRAL_DECAY, delta * 60);
    state.lagged.x = THREE.MathUtils.lerp(state.lagged.x, 0, slow);
    state.lagged.y = THREE.MathUtils.lerp(state.lagged.y, 0, slow);
    if (Math.hypot(state.lagged.x, state.lagged.y) < 0.008) {
      state.lagged.x = 0;
      state.lagged.y = 0;
      state.following = false;
    }
  }

  return { processed: { x: state.lagged.x, y: state.lagged.y }, following: state.following };
}

function updateGlance(
  glance: GlanceState,
  now: number,
  delta: number,
  enabled: boolean,
  canRun: boolean,
): { yaw: number; pitch: number } {
  if (!enabled || !canRun) {
    if (glance.active) {
      glance.active = false;
      glance.progress = 0;
    }
    return { yaw: 0, pitch: 0 };
  }

  if (!glance.active && now >= glance.nextAt) {
    glance.active = true;
    glance.progress = 0;
    glance.dirYaw = (Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.45) * GLANCE_YAW_AMP;
    glance.dirPitch = (Math.random() - 0.5) * GLANCE_PITCH_AMP;
  }

  if (!glance.active) return { yaw: 0, pitch: 0 };

  glance.progress += delta / GLANCE_DURATION_S;
  const t = Math.min(glance.progress, 1);
  const envelope = Math.sin(t * Math.PI);

  if (glance.progress >= 1) {
    glance.active = false;
    glance.progress = 0;
    scheduleNextGlance(glance, now);
    return { yaw: 0, pitch: 0 };
  }

  return {
    yaw: glance.dirYaw * envelope,
    pitch: glance.dirPitch * envelope,
  };
}

/** Lightweight per-frame life coordinator — no animation queues. */
export function updateAstroBehavior(
  runtime: AstroBehaviorRuntime,
  input: AstroBehaviorFrameInput,
): AstroBehaviorFrameOutput {
  const lifeOn =
    input.life.lifeEnabled && !input.reducedMotion && input.storyEnterComplete;
  const isIdleAnim = input.currentAnimId === DEFAULT_ANIM_ID;
  const canGlance =
    lifeOn &&
    input.life.idleGlanceEnabled &&
    input.storyEnterComplete &&
    isIdleAnim &&
    !input.modalOpen &&
    input.currentAnimId !== WAVE_ANIM_ID &&
    input.currentAnimId !== BOW_ANIM_ID &&
    input.currentAnimId !== DANCE_ANIM_ID;

  const curiosity = updateCuriosity(
    runtime.curiosity,
    input.rawMouse,
    input.now,
    input.delta,
    lifeOn && input.life.curiosityEnabled && input.headTrackingAllowed && input.storyEnterComplete,
    input.mouseMoved,
  );

  const behaviorState = resolveBehaviorState(input, curiosity.following);

  runtime.breathingPhase += input.delta / BREATHING_PERIOD_S;
  if (runtime.breathingPhase > 1) runtime.breathingPhase -= 1;
  const phaseRad = runtime.breathingPhase * Math.PI * 2;
  const breathSin = Math.sin(phaseRad);
  const breathingEnabled = lifeOn && input.life.breathingEnabled && isIdleAnim;
  const breathingPitch = breathingEnabled ? breathSin * BREATHING_PITCH_AMP : 0;
  const glowPulse = breathingEnabled ? 0.5 + 0.5 * breathSin : 0;

  const glance = updateGlance(runtime.glance, input.now, input.delta, lifeOn, canGlance);

  const debug: AstroBehaviorDebug = {
    behaviorState,
    nextIdleGlanceIn: Math.max(0, (runtime.glance.nextAt - input.now) / 1000),
    breathingPhase: runtime.breathingPhase,
  };

  return {
    behaviorState,
    processedMouse: curiosity.processed,
    breathingPitch,
    breathingPhase: runtime.breathingPhase,
    glowPulse,
    glanceYaw: glance.yaw,
    glancePitch: glance.pitch,
    debug,
  };
}

/** Behavior layer entry — request PortfolioEnter once per page load. */
export function beginPortfolioEnterStory(
  reducedMotion: boolean,
  resolveClip: StoryClipResolver,
): AstroAnimId | null {
  return requestPortfolioEnter(reducedMotion, resolveClip);
}

export function advancePortfolioEnterStory(
  finishedId: string,
  resolveClip: StoryClipResolver,
): AstroAnimId | undefined {
  return resolvePortfolioEnterAfterClip(finishedId, resolveClip);
}

export {
  advancePortfolioEnterAtNearEnd,
  getContactPhase,
  getIntroSkipReason,
  getPortfolioEnterPhase,
  isContactMode,
  isContactSleeping,
  isPortfolioEnterComplete,
  isPortfolioEnterSkippable,
  isPortfolioEnterStoryPlaying,
  requestContactSleep,
  resolveContactAfterClip,
  shouldAutoSkipIntroOnScroll,
  shouldEnterContactSleep,
  skipPortfolioEnter,
  tryRevertContactStory,
  wasPortfolioIntroSkipped,
} from "@/lib/astro-engine/story-events";
