import { DEFAULT_ANIM_ID, SLEEP_IDLE_ANIM_ID } from "@/lib/astro-engine/animations";
import { getEngineAnimPlayback } from "@/lib/astro-engine/animation-playback";
import * as THREE from "three";

const STOP_BUFFER_MS = 80;
const STORY_FINISH_MIN_RATIO = 0.98;

export type ClipResolver = (id: string) => THREE.AnimationClip | null;

export type StoryPlayOptions = {
  /** PortfolioEnter story sequence — enables storyLoopCount and story advance paths. */
  forStory?: boolean;
  /** Contact sleep story — sleep-idle loop after Contact section reached. */
  forContact?: boolean;
  /**
   * Instant pose at clip start — no fade from bind/idle.
   * Used for intro reveal so the first visible frame is sleeping, not standing.
   */
  snap?: boolean;
};

export type SimpleAnimDebug = {
  selectedId: string;
  actionName: string | null;
  time: number;
  duration: number;
  weight: number;
  enabled: boolean;
  paused: boolean;
  running: boolean;
  mixerTime: number;
  playing: boolean;
  storyCrossfadeStarted: boolean;
  storyAdvancePending: boolean;
  lastFinishedActionName: string | null;
  storyLoopCount: number;
  storyLoopIndex: number;
  elapsedStoryClipTime: number;
  targetStoryDuration: number;
};

export type StoryNearEndHandler = (currentId: string) => string | null | undefined;

export type StoryResnapHandler = (fromId: string, toId: string) => void;

type StoryClipTiming = {
  loopCount: number;
  clipDuration: number;
  startedAtMixer: number;
};

/**
 * Minimal animation player — per-clip blends, story crossfade-before-end,
 * story loop clips, full-play story clips via mixer finished, one-shots otherwise.
 */
export class SimpleAnimPlayer {
  private mixer: THREE.AnimationMixer;
  private resolveClip: ClipResolver;
  private isOneShot: (id: string) => boolean;
  private onReturnIdle: (finishedId: string) => string | null | undefined;
  private onStoryNearEnd: StoryNearEndHandler | null;
  private onStoryResnap: StoryResnapHandler | null;
  private actions = new Map<string, THREE.AnimationAction>();
  private currentAction: THREE.AnimationAction | null = null;
  private currentId = DEFAULT_ANIM_ID;
  private speed = 1;
  private playing = true;
  private storyCrossfadeStarted = false;
  private storyAdvancePending: { animId: string; playAt: number } | null = null;
  private lastFinishedActionName: string | null = null;
  private storyClipTiming: StoryClipTiming | null = null;
  private onFinishedBound: (e: THREE.Event) => void;

  constructor(
    mixer: THREE.AnimationMixer,
    resolveClip: ClipResolver,
    isOneShot: (id: string) => boolean,
    onReturnIdle: (finishedId: string) => string | null | undefined,
    onStoryNearEnd?: StoryNearEndHandler,
    onStoryResnap?: StoryResnapHandler,
  ) {
    this.mixer = mixer;
    this.resolveClip = resolveClip;
    this.isOneShot = isOneShot;
    this.onReturnIdle = onReturnIdle;
    this.onStoryNearEnd = onStoryNearEnd ?? null;
    this.onStoryResnap = onStoryResnap ?? null;
    this.onFinishedBound = (e) => this.handleFinished(e);
    this.mixer.addEventListener("finished", this.onFinishedBound);
  }

  private handleFinished(e: THREE.Event) {
    const action = (e as THREE.Event & { action?: THREE.AnimationAction }).action;
    if (!action || action !== this.currentAction) return;
    if (!this.isOneShot(this.currentId)) return;

    const clip = action.getClip();
    const minTime = clip.duration * STORY_FINISH_MIN_RATIO;
    if (!this.storyClipTiming && action.time < minTime) return;

    const meta = getEngineAnimPlayback(this.currentId);
    this.lastFinishedActionName = clip.name;

    if (meta.storyClip) {
      if (meta.storyCrossfadeBeforeEnd || this.storyCrossfadeStarted) return;
      if (process.env.NODE_ENV === "development") {
        const elapsed = this.getElapsedStoryClipTime();
        console.log(
          `[astro-story] finished: ${clip.name} id=${this.currentId} loops=${this.storyClipTiming?.loopCount ?? 1} elapsed=${elapsed.toFixed(2)}s`,
        );
      }
      this.advanceStoryStep(this.currentId);
      return;
    }

    const nextId = this.onReturnIdle(this.currentId);
    const playId = nextId ?? DEFAULT_ANIM_ID;
    this.play(playId, { forContact: playId === SLEEP_IDLE_ANIM_ID });
  }

  private advanceStoryStep(fromId: string) {
    if (!this.onStoryNearEnd || this.storyCrossfadeStarted || this.storyAdvancePending) return;

    const nextId = this.onStoryNearEnd(fromId);
    if (!nextId) return;

    const fromMeta = getEngineAnimPlayback(fromId);
    this.storyCrossfadeStarted = true;

    if (fromMeta.resnapBeforeNextStoryStep) {
      if (process.env.NODE_ENV === "development") {
        console.log(`[astro-story] resnap settle ${fromId} → ${nextId} (${fromMeta.resnapSettleMs}ms)`);
      }
      this.onStoryResnap?.(fromId, nextId);
      this.storyAdvancePending = {
        animId: nextId,
        playAt: performance.now() + fromMeta.resnapSettleMs,
      };
      return;
    }

    this.play(nextId, { forStory: true });
  }

  private getElapsedStoryClipTime(): number {
    if (!this.storyClipTiming) return this.currentAction?.time ?? 0;
    return Math.max(0, this.mixer.time - this.storyClipTiming.startedAtMixer);
  }

  private getTargetStoryDuration(): number {
    if (!this.storyClipTiming) return this.currentAction?.getClip().duration ?? 0;
    return this.storyClipTiming.clipDuration * this.storyClipTiming.loopCount;
  }

  private getStoryLoopIndex(): number {
    if (!this.storyClipTiming || this.storyClipTiming.clipDuration <= 0) return 0;
    const elapsed = this.getElapsedStoryClipTime();
    return Math.min(
      this.storyClipTiming.loopCount,
      Math.floor(elapsed / this.storyClipTiming.clipDuration) + 1,
    );
  }

  dispose() {
    this.mixer.removeEventListener("finished", this.onFinishedBound);
    this.actions.clear();
    this.currentAction = null;
    this.storyAdvancePending = null;
    this.storyClipTiming = null;
  }

  getCurrentId() {
    return this.currentId;
  }

  getCurrentAction() {
    return this.currentAction;
  }

  hasStoryAdvancePending() {
    return this.storyAdvancePending !== null;
  }

  /** Cancel pending PortfolioEnter advances — used when intro is skipped. */
  cancelStorySequence() {
    this.storyCrossfadeStarted = false;
    this.storyAdvancePending = null;
    this.storyClipTiming = null;
  }

  setSpeed(speed: number) {
    this.speed = speed;
    if (this.currentAction) this.currentAction.setEffectiveTimeScale(speed);
  }

  setPlaying(playing: boolean) {
    this.playing = playing;
    if (this.currentAction) this.currentAction.paused = !playing;
  }

  play(animId: string, options?: StoryPlayOptions) {
    const clip = this.resolveClip(animId);
    if (!clip) return;

    const meta = getEngineAnimPlayback(animId);
    const fadeIn = meta.blendIn;
    const fadeOut = meta.blendOut;
    const forStory = options?.forStory ?? false;
    const storyLoops = forStory ? meta.storyLoopCount : 1;

    const prev = this.currentAction;
    let next = this.actions.get(animId);
    if (!next) {
      next = this.mixer.clipAction(clip);
      this.actions.set(animId, next);
    }

    const oneShot = this.isOneShot(animId);
    const useStoryLoops = forStory && storyLoops > 1;

    next.reset();
    next.enabled = true;
    next.paused = !this.playing;
    next.setEffectiveTimeScale(this.speed);

    if (useStoryLoops) {
      next.setLoop(THREE.LoopRepeat, storyLoops);
      next.clampWhenFinished = true;
      this.storyClipTiming = {
        loopCount: storyLoops,
        clipDuration: clip.duration,
        startedAtMixer: this.mixer.time,
      };
    } else {
      next.setLoop(oneShot ? THREE.LoopOnce : THREE.LoopRepeat, oneShot ? 1 : Infinity);
      next.clampWhenFinished = oneShot;
      this.storyClipTiming = null;
    }

    next.setEffectiveWeight(1);

    const snap = options?.snap === true;
    if (snap) {
      // Hard cut to frame 0 — no crossfade from standing bind pose.
      next.time = 0;
      next.play();
      if (prev && prev !== next) {
        prev.stop();
      }
      this.mixer.update(0);
    } else {
      next.fadeIn(fadeIn);
      next.play();
      if (prev && prev !== next) {
        prev.fadeOut(fadeOut);
        const prevToStop = prev;
        const stopAfterMs = fadeOut * 1000 + STOP_BUFFER_MS;
        setTimeout(() => {
          if (this.currentAction !== prevToStop) prevToStop.stop();
        }, stopAfterMs);
      }
    }

    this.currentAction = next;
    this.currentId = animId;
    this.storyCrossfadeStarted = false;
    this.storyAdvancePending = null;
  }

  /** Story clips with crossfade-before-end advance near clip end (not short clips). */
  updateStoryCrossfade() {
    if (!this.onStoryNearEnd || !this.currentAction || !this.playing) return;
    if (this.storyCrossfadeStarted || this.storyAdvancePending) return;

    const meta = getEngineAnimPlayback(this.currentId);
    if (!meta.storyClip || !meta.returnToIdleAfterFinish || !meta.storyCrossfadeBeforeEnd) return;

    const clip = this.currentAction.getClip();
    const duration = clip.duration / Math.max(this.speed, 0.001);
    const threshold = Math.max(0, duration - meta.blendOut);

    if (this.currentAction.time < threshold) return;

    this.advanceStoryStep(this.currentId);
  }

  tickStoryAdvance(now = performance.now()) {
    if (!this.storyAdvancePending || now < this.storyAdvancePending.playAt) return;
    const { animId } = this.storyAdvancePending;
    this.storyAdvancePending = null;
    this.play(animId, { forStory: true });
  }

  getDebug(playing: boolean): SimpleAnimDebug {
    const action = this.currentAction;
    const clip = action?.getClip();
    return {
      selectedId: this.currentId,
      actionName: clip?.name ?? null,
      time: action?.time ?? 0,
      duration: clip?.duration ?? 0,
      weight: action?.getEffectiveWeight() ?? 0,
      enabled: action?.enabled ?? false,
      paused: action?.paused ?? false,
      running: action?.isRunning() ?? false,
      mixerTime: this.mixer.time,
      playing,
      storyCrossfadeStarted: this.storyCrossfadeStarted,
      storyAdvancePending: this.storyAdvancePending !== null,
      lastFinishedActionName: this.lastFinishedActionName,
      storyLoopCount: this.storyClipTiming?.loopCount ?? 0,
      storyLoopIndex: this.getStoryLoopIndex(),
      elapsedStoryClipTime: this.getElapsedStoryClipTime(),
      targetStoryDuration: this.getTargetStoryDuration(),
    };
  }
}
