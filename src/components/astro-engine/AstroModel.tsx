"use client";

import {
  DEFAULT_ANIM_ID,
  DANCE_ANIM_ID,
  isAnimOneShot,
  SLEEP_IDLE_ANIM_ID,
  WAKE_UP_ANIM_ID,
  WAVE_ANIM_ID,
  type AstroAnimId,
} from "@/lib/astro-engine/animations";
import {
  ENGINE_DANCE_EXCITEMENT_GAIN,
  ENGINE_DANCE_WIGGLE_DIR_DOT,
  ENGINE_FIT_HEIGHT,
  type AstroEngineConfig,
} from "@/lib/astro-engine/config";
import {
  createDanceBurstState,
  resetDanceBurstFull,
  resetDanceBurstOnZoneEnter,
  updateDanceBurst,
  type DanceBurstState,
} from "@/lib/astro-engine/dance-burst";
import { computeDanceZoneNdc, isCursorInDanceZone } from "@/lib/astro-engine/dance-zone";
import type { AstroGuideClickOptions } from "@/lib/astro-engine/astro-guide-messages";
import { measureRestFeetOffset } from "@/lib/astro-engine/foot-lock";
import { astroTourSignals } from "@/lib/astro-tour/astro-tour-signals";
import { computeScreenNdcBounds } from "@/lib/astro-engine/screen-ndc-bounds";
import { registerPortfolioIntroSkipHandler } from "@/lib/astro-engine/astro-intro-skip";
import {
  advancePortfolioEnterAtNearEnd,
  beginPortfolioEnterStory,
  createAstroBehaviorRuntime,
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
  updateAstroBehavior,
  wasPortfolioIntroSkipped,
  type AstroBehaviorRuntime,
} from "@/lib/astro-engine/astro-behavior";
import {
  contactSleepAnchorRamp,
  resolveContactGroundingMode,
  sampleContactSleepAnchor,
} from "@/lib/astro-engine/contact-sleep-anchor";
import {
  introWakeGroundBlend,
  sampleIntroSleepGround,
  type IntroGroundSample,
} from "@/lib/astro-engine/intro-grounding";
import { getEngineAnimPlayback, isContactSleepGrounded, shouldLockRootBones } from "@/lib/astro-engine/animation-playback";
import { publishAstroLifeSignals } from "@/lib/astro-engine/astro-life-signals";
import {
  publishAstroStorySignals,
  storyStepIndexForPhase,
} from "@/lib/astro-engine/astro-story-signals";
import {
  applyIdleHeadTracking,
  captureIdleHeadBind,
  createHeadLookState,
  createIdleHeadBind,
  discoverIdleLookBones,
  HEAD_MOUSE_DEADZONE,
  type IdleLookBones,
} from "@/lib/astro-engine/idle-head-tracking";
import {
  ENGINE_SECONDARY_ANIM_ENTRIES,
  resolveEngineAnimPath,
} from "@/lib/astro-engine/paths";
import { type IntroSkipReason } from "@/lib/astro-engine/story-events";
import { scrollSignals } from "@/lib/scroll-signals";
import { SimpleAnimPlayer } from "@/lib/astro-engine/simple-anim-player";
import type { TrackingEnv } from "@/lib/astro-engine/tracking-env";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { SkeletonUtils } from "three-stdlib";
const _box = new THREE.Box3();
const _center = new THREE.Vector3();
const _size = new THREE.Vector3();

const FADE_SETTLE_MS = 900;

type AstroModelProps = {
  config: AstroEngineConfig;
  mouseRef: React.RefObject<{ x: number; y: number }>;
  trackingEnvRef: React.RefObject<TrackingEnv>;
  modalOpen?: boolean;
  onAstroClick?: (options?: AstroGuideClickOptions) => void;
  playAnimationRef?: React.MutableRefObject<((id: AstroAnimId) => void) | null>;
  currentAnimIdRef?: React.MutableRefObject<string>;
  onFootLockReady?: (restFeetOffsetY: number, options?: { mode?: "initial" | "standing" }) => void;
  onLoadStatus?: (status: { ok: boolean; clipName: string | null }) => void;
};

function findBone(root: THREE.Object3D, pattern: RegExp): THREE.Bone | null {
  let found: THREE.Bone | null = null;
  root.traverse((obj) => {
    if (found) return;
    if (obj instanceof THREE.Bone && pattern.test(obj.name)) found = obj;
  });
  return found;
}

function isAstroMesh(object: THREE.Object3D, root: THREE.Object3D) {
  let node: THREE.Object3D | null = object;
  while (node) {
    if (node === root) return true;
    node = node.parent;
  }
  return false;
}

function restoreRootHipsBind(
  root: THREE.Bone | null,
  hips: THREE.Bone | null,
  rootBind: THREE.Vector3,
  hipsBind: THREE.Vector3,
) {
  if (root) root.position.copy(rootBind);
  if (hips) hips.position.copy(hipsBind);
}

export function AstroModel({
  config,
  mouseRef,
  trackingEnvRef,
  modalOpen = false,
  onAstroClick,
  playAnimationRef,
  currentAnimIdRef,
  onFootLockReady,
  onLoadStatus,
}: AstroModelProps) {
  // Idle mesh + wake clip both suspend — first paint requires sleeping intro pose.
  const idleGltf = useGLTF(resolveEngineAnimPath(DEFAULT_ANIM_ID));
  const wakeGltf = useGLTF(resolveEngineAnimPath(WAKE_UP_ANIM_ID));
  const scene = useMemo(() => SkeletonUtils.clone(idleGltf.scene), [idleGltf.scene]);
  const { camera, size } = useThree();

  const clipsByIdRef = useRef<Partial<Record<AstroAnimId, THREE.AnimationClip>>>({
    [DEFAULT_ANIM_ID]: idleGltf.animations[0],
    [WAKE_UP_ANIM_ID]: wakeGltf.animations[0],
  });

  useEffect(() => {
    clipsByIdRef.current[DEFAULT_ANIM_ID] = idleGltf.animations[0];
    clipsByIdRef.current[WAKE_UP_ANIM_ID] = wakeGltf.animations[0];
  }, [idleGltf.animations, wakeGltf.animations]);

  useEffect(() => {
    const loader = new GLTFLoader();
    let cancelled = false;

    ENGINE_SECONDARY_ANIM_ENTRIES.forEach(({ id, path }) => {
      loader.load(
        path,
        (gltf) => {
          if (cancelled) return;
          const clip = gltf.animations[0];
          if (!clip) return;
          clipsByIdRef.current[id] = clip;
          useGLTF.preload(path);
        },
        undefined,
        () => {
          /* non-fatal: clip stays unavailable until retry/preload */
        },
      );
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const resolveClip = useCallback((animId: string) => {
    return clipsByIdRef.current[animId as AstroAnimId] ?? null;
  }, []);

  const rigRef = useRef<THREE.Group>(null);
  const fitRef = useRef<THREE.Group>(null);
  const rootRef = useRef<THREE.Bone | null>(null);
  const hipsRef = useRef<THREE.Bone | null>(null);
  const lookBonesRef = useRef<IdleLookBones | null>(null);
  const headBind = useRef(createIdleHeadBind());
  const headLookState = useRef(createHeadLookState());
  const hipsBindPos = useRef(new THREE.Vector3());
  const rootBindPos = useRef(new THREE.Vector3());
  const footLockReadyRef = useRef(onFootLockReady);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const playerRef = useRef<SimpleAnimPlayer | null>(null);
  const playAnimRef = useRef<(id: AstroAnimId) => void>(() => {});
  const pointerHoverCount = useRef(0);
  const modalOpenRef = useRef(modalOpen);
  const behaviorRef = useRef<AstroBehaviorRuntime | null>(null);
  const excitementRef = useRef(0);
  const burstRef = useRef<DanceBurstState | null>(null);
  const danceCooldownUntilRef = useRef(0);
  const danceTriggersRef = useRef(0);
  const wasInDanceZoneRef = useRef(false);
  const danceBurstPrimedRef = useRef(false);
  const lastAnimIdRef = useRef<string>(DEFAULT_ANIM_ID);
  const transitionUntilRef = useRef(0);
  const resnapPendingRef = useRef(false);
  const storyResnappingRef = useRef(false);
  const storyResnapHandlerRef = useRef<(fromId: string, toId: string) => void>(() => {});
  const contactGlowDimRef = useRef(0);
  const contactWakeUntilRef = useRef(0);
  const contactGuideGatedRef = useRef(false);
  const contactSleepTargetOffsetRef = useRef(0);
  const contactSleepAppliedOffsetRef = useRef(0);
  const contactSleepCalibratePendingRef = useRef(false);
  const contactSleepCalibrateAtRef = useRef(0);
  const introSleepTargetOffsetRef = useRef(0);
  const introSleepAppliedOffsetRef = useRef(0);
  const introStandingGroundReadyRef = useRef(false);
  const introRevealReportedRef = useRef(false);
  const introGroundSampleRef = useRef<IntroGroundSample | null>(null);
  const applyStandingFootLockRef = useRef<() => void>(() => {});
  const contactSleepAnchorSampleRef = useRef({
    modelWorldY: 0,
    hipsWorldY: 0,
    feetMinWorldY: 0,
    platformTopY: 0,
    targetGroundY: 0,
    measuredOffsetY: 0,
  });
  const performIntroSkipRef = useRef<(reason: IntroSkipReason) => void>(() => {});
  const onReturnIdleRef = useRef<(finishedId: string) => string | null | undefined>(() => undefined);

  if (!behaviorRef.current) {
    behaviorRef.current = createAstroBehaviorRuntime();
  }
  if (!burstRef.current) {
    burstRef.current = createDanceBurstState();
  }

  footLockReadyRef.current = onFootLockReady;
  modalOpenRef.current = modalOpen;

  const resolveClipRef = useRef(resolveClip);
  resolveClipRef.current = resolveClip;
  const onLoadStatusRef = useRef(onLoadStatus);
  onLoadStatusRef.current = onLoadStatus;
  const configRef = useRef(config);
  configRef.current = config;

  storyResnapHandlerRef.current = (fromId, toId) => {
    storyResnappingRef.current = true;
    restoreRootHipsBind(
      rootRef.current,
      hipsRef.current,
      rootBindPos.current,
      hipsBindPos.current,
    );
    if (toId === SLEEP_IDLE_ANIM_ID && isContactMode()) {
      contactSleepCalibratePendingRef.current = true;
      contactSleepCalibrateAtRef.current =
        performance.now() + getEngineAnimPlayback(SLEEP_IDLE_ANIM_ID).blendIn * 1000 * 0.8;
      return;
    }
    const fit = fitRef.current;
    const rig = rigRef.current;
    if (fit) {
      fit.position.y = 0;
      contactSleepAppliedOffsetRef.current = 0;
      contactSleepTargetOffsetRef.current = 0;
      introSleepAppliedOffsetRef.current = 0;
      introSleepTargetOffsetRef.current = 0;
      const rigY = rig?.position.y ?? config.astro.y;
      const snap = measureRestFeetOffset(fit, rigY);
      footLockReadyRef.current?.(snap.restFeetOffsetY, { mode: "standing" });
    }
  };

  onReturnIdleRef.current = (finishedId) => {
    const contactNext = resolveContactAfterClip(finishedId, (id) =>
      resolveClipRef.current(id),
    );
    if (contactNext) return contactNext;
    return undefined;
  };

  performIntroSkipRef.current = (reason) => {
    if (reason === "none") return;
    if (!skipPortfolioEnter(reason)) return;

    const player = playerRef.current;
    const fit = fitRef.current;
    if (!player) return;

    player.cancelStorySequence();
    storyResnappingRef.current = false;

    restoreRootHipsBind(
      rootRef.current,
      hipsRef.current,
      rootBindPos.current,
      hipsBindPos.current,
    );
    if (fit) fit.position.y = 0;
    introSleepAppliedOffsetRef.current = 0;
    introSleepTargetOffsetRef.current = 0;
    introStandingGroundReadyRef.current = true;

    const currentId = player.getCurrentId();
    const currentMeta = getEngineAnimPlayback(currentId);
    if (
      currentMeta.allowRootMotion ||
      currentMeta.storyClip ||
      currentMeta.yOffsetDuringPlayback !== 0
    ) {
      resnapPendingRef.current = true;
    }

    const idleMeta = getEngineAnimPlayback(DEFAULT_ANIM_ID);
    transitionUntilRef.current =
      performance.now() +
      Math.max(currentMeta.blendOut, idleMeta.blendIn) * 1000 +
      FADE_SETTLE_MS * 0.35;

    player.play(DEFAULT_ANIM_ID);
  };

  const handleAstroPointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!isPortfolioEnterComplete()) return;
      if (!isAstroMesh(e.object, scene)) return;
      if (modalOpenRef.current) return;
      e.stopPropagation();

      if (isContactSleeping()) {
        onAstroClick?.({ sleepSafe: true, skipWave: true });
        return;
      }

      if (contactGuideGatedRef.current || isContactMode()) return;

      const idleForWave = currentAnimIdRef?.current === DEFAULT_ANIM_ID;
      if (idleForWave) {
        playAnimRef.current(WAVE_ANIM_ID);
      }
      onAstroClick?.({ sleepSafe: false, skipWave: !idleForWave });
    },
    [currentAnimIdRef, onAstroClick, scene],
  );

  const handleAstroPointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!isAstroMesh(e.object, scene)) return;
      e.stopPropagation();
      pointerHoverCount.current += 1;
      document.body.style.cursor = "pointer";
    },
    [scene],
  );

  const handleAstroPointerOut = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!isAstroMesh(e.object, scene)) return;
      e.stopPropagation();
      pointerHoverCount.current = Math.max(0, pointerHoverCount.current - 1);
      if (pointerHoverCount.current === 0) document.body.style.cursor = "default";
    },
    [scene],
  );

  useLayoutEffect(() => {
    const fit = fitRef.current;
    if (!fit) return;

    scene.position.set(0, 0, 0);
    scene.rotation.set(0, 0, 0);
    scene.scale.set(1, 1, 1);
    fit.scale.set(1, 1, 1);
    scene.updateMatrixWorld(true);

    _box.setFromObject(scene);
    _box.getCenter(_center);
    _box.getSize(_size);
    const maxDim = Math.max(_size.x, _size.y, _size.z);
    const fitScale = maxDim > 0 ? ENGINE_FIT_HEIGHT / maxDim : 1;
    scene.position.set(-_center.x, -_center.y, -_center.z);
    fit.scale.setScalar(fitScale);
    fit.updateMatrixWorld(true);

    _box.setFromObject(fit);
    const fpX = (_box.min.x + _box.max.x) * 0.5;
    const fpZ = (_box.min.z + _box.max.z) * 0.5;
    scene.position.x -= fpX / fitScale;
    scene.position.z -= fpZ / fitScale;
    fit.updateMatrixWorld(true);

    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    rootRef.current = findBone(scene, /^root$/i) ?? findBone(scene, /mixamorig:?root/i);
    hipsRef.current = findBone(scene, /hips/i);

    const lookBones = discoverIdleLookBones(scene);
    lookBonesRef.current = lookBones;
    captureIdleHeadBind(lookBones, headBind.current);

    if (hipsRef.current) hipsBindPos.current.copy(hipsRef.current.position);
    if (rootRef.current) rootBindPos.current.copy(rootRef.current.position);

    const rigY = rigRef.current?.position.y ?? 0;
    const snap = measureRestFeetOffset(fit, rigY);

    // Do not reveal yet — wait until intro sleep (or reduced-motion idle) is bound.
    requestAnimationFrame(() => footLockReadyRef.current?.(snap.restFeetOffsetY));
  }, [idleGltf.animations, scene]);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(scene);
    mixerRef.current = mixer;
    introRevealReportedRef.current = false;

    const reducedMotion =
      trackingEnvRef.current?.reducedMotion ??
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const player = new SimpleAnimPlayer(
      mixer,
      (id) => resolveClipRef.current(id),
      isAnimOneShot,
      (finishedId) => onReturnIdleRef.current(finishedId),
      (currentId) =>
        advancePortfolioEnterAtNearEnd(currentId, (id) => resolveClipRef.current(id)),
      (fromId, toId) => storyResnapHandlerRef.current(fromId, toId),
    );
    playerRef.current = player;
    player.setSpeed(config.animSpeed);
    // Freeze until the sleeping (or reduced-motion idle) pose is revealed.
    player.setPlaying(false);

    const calibrateIntroSleepGround = () => {
      const fit = fitRef.current;
      const rig = rigRef.current;
      const cfg = configRef.current;
      if (!fit) return;

      // Authoritative measure: fit.y = 0, wake frame 0 already applied via mixer.update(0).
      fit.position.y = 0;
      if (rig) {
        rig.position.set(cfg.astro.x, cfg.astro.y, cfg.astro.z);
        rig.rotation.set(0, cfg.astro.rotationY, 0);
        rig.scale.setScalar(cfg.astro.scale);
      }
      fit.updateMatrixWorld(true);
      scene.updateMatrixWorld(true);

      const sample = sampleIntroSleepGround(fit, cfg);
      introGroundSampleRef.current = sample;
      introSleepTargetOffsetRef.current = sample.sleepGroundY;
      introSleepAppliedOffsetRef.current = sample.sleepGroundY;
      introStandingGroundReadyRef.current = false;
      contactSleepAnchorSampleRef.current = {
        modelWorldY: (sample.contactMinWorldY + sample.platformTopWorldY) * 0.5,
        hipsWorldY: sample.contactMinWorldY,
        feetMinWorldY: sample.contactMinWorldY,
        platformTopY: sample.platformTopWorldY,
        targetGroundY: sample.platformTopWorldY + 0.02,
        measuredOffsetY: sample.sleepGroundY,
      };
      fit.position.y = sample.sleepGroundY;
    };

    const applyStandingFootLockFromCurrentPose = () => {
      const fit = fitRef.current;
      const rig = rigRef.current;
      if (!fit) return;

      fit.position.y = 0;
      introSleepAppliedOffsetRef.current = 0;
      introSleepTargetOffsetRef.current = 0;
      introStandingGroundReadyRef.current = true;

      if (rig) {
        const cfg = configRef.current;
        // Keep current rig XZ/rotation; Y is corrected by foot-lock callback.
        rig.position.set(cfg.astro.x, cfg.astro.y, cfg.astro.z);
        rig.rotation.set(0, cfg.astro.rotationY, 0);
        rig.scale.setScalar(cfg.astro.scale);
      }
      restoreRootHipsBind(
        rootRef.current,
        hipsRef.current,
        rootBindPos.current,
        hipsBindPos.current,
      );
      fit.updateMatrixWorld(true);

      const rigY = rig?.position.y ?? configRef.current.astro.y;
      const snap = measureRestFeetOffset(fit, rigY);
      footLockReadyRef.current?.(snap.restFeetOffsetY, { mode: "standing" });
    };
    applyStandingFootLockRef.current = applyStandingFootLockFromCurrentPose;

    const reportRevealReady = (clipName: string | null) => {
      if (introRevealReportedRef.current) return;
      introRevealReportedRef.current = true;
      onLoadStatusRef.current?.({ ok: true, clipName });
      // Resume after the reveal opacity commits so the first visible frame stays asleep.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          playerRef.current?.setPlaying(configRef.current.playing);
        });
      });
    };

    const startStoryWhenReady = () => {
      if (reducedMotion) {
        player.play(DEFAULT_ANIM_ID, { snap: true });
        mixer.update(0);
        reportRevealReady(idleGltf.animations[0]?.name ?? null);
        return;
      }

      const wakeReady = Boolean(resolveClipRef.current(WAKE_UP_ANIM_ID));
      if (!wakeReady) {
        requestAnimationFrame(startStoryWhenReady);
        return;
      }

      const enterClip = beginPortfolioEnterStory(false, (id) =>
        resolveClipRef.current(id),
      );
      const startId = enterClip ?? DEFAULT_ANIM_ID;
      // Snap wake at sleeping frame 0 — never crossfade from standing bind.
      player.play(startId, { forStory: Boolean(enterClip), snap: true });
      mixer.update(0);

      if (enterClip === WAKE_UP_ANIM_ID) {
        calibrateIntroSleepGround();
      }

      reportRevealReady(
        enterClip === WAKE_UP_ANIM_ID
          ? (wakeGltf.animations[0]?.name ?? null)
          : (idleGltf.animations[0]?.name ?? null),
      );
    };
    startStoryWhenReady();

    playAnimRef.current = (id) => player.play(id);
    if (playAnimationRef) {
      playAnimationRef.current = (id) => player.play(id);
    }

    return () => {
      if (playAnimationRef) playAnimationRef.current = null;
      player.dispose();
      playerRef.current = null;
      mixer.stopAllAction();
      mixerRef.current = null;
      document.body.style.cursor = "default";
    };
    // config.animSpeed / trackingEnvRef are read via refs updated each frame — remounting on change would restart the story.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idleGltf.animations, playAnimationRef, scene, wakeGltf.animations]);

  // Standing foot-lock can arrive after wake snap — remeasure sleep contact once on the new plane.
  useEffect(() => {
    if (!introRevealReportedRef.current) return;
    if (introStandingGroundReadyRef.current) return;
    if (getPortfolioEnterPhase() !== "wake-up") return;

    const fit = fitRef.current;
    const rig = rigRef.current;
    if (!fit) return;

    fit.position.y = 0;
    if (rig) {
      const cfg = configRef.current;
      rig.position.set(cfg.astro.x, cfg.astro.y, cfg.astro.z);
      rig.rotation.set(0, cfg.astro.rotationY, 0);
      rig.scale.setScalar(cfg.astro.scale);
    }
    mixerRef.current?.update(0);
    fit.updateMatrixWorld(true);

    const sample = sampleIntroSleepGround(fit, configRef.current);
    introGroundSampleRef.current = sample;
    introSleepTargetOffsetRef.current = sample.sleepGroundY;
    introSleepAppliedOffsetRef.current = sample.sleepGroundY;
    fit.position.y = sample.sleepGroundY;
  }, [config.astro.y, config.astro.scale, config.platform.y]);

  useEffect(() => {
    if (!introRevealReportedRef.current) return;
    playerRef.current?.setSpeed(config.animSpeed);
    playerRef.current?.setPlaying(config.playing);
  }, [config.animSpeed, config.playing]);

  useEffect(() => {
    return registerPortfolioIntroSkipHandler((reason) => performIntroSkipRef.current(reason));
  }, []);

  useFrame((_, delta) => {
    if (config.playing) {
      mixerRef.current?.update(delta * config.animSpeed);
    }

    const player = playerRef.current;
    player?.updateStoryCrossfade();
    player?.tickStoryAdvance();
    if (!player?.hasStoryAdvancePending()) {
      storyResnappingRef.current = false;
    }

    const rig = rigRef.current;
    const fit = fitRef.current;
    const currentAnimId = player?.getCurrentId() ?? DEFAULT_ANIM_ID;
    if (currentAnimIdRef) {
      currentAnimIdRef.current = currentAnimId;
    }
    const animDebug = player?.getDebug(config.playing) ?? {
      selectedId: currentAnimId,
      actionName: null,
      time: 0,
      duration: 0,
      weight: 1,
      enabled: true,
      paused: false,
      running: true,
      mixerTime: 0,
      playing: config.playing,
      storyCrossfadeStarted: false,
      storyAdvancePending: false,
      lastFinishedActionName: null,
      storyLoopCount: 0,
      storyLoopIndex: 0,
      elapsedStoryClipTime: 0,
      targetStoryDuration: 0,
    };

    if (currentAnimId !== lastAnimIdRef.current) {
      const prevId = lastAnimIdRef.current;
      const prevPlayback = getEngineAnimPlayback(prevId);
      if (prevPlayback.allowRootMotion || prevPlayback.storyClip) {
        restoreRootHipsBind(
          rootRef.current,
          hipsRef.current,
          rootBindPos.current,
          hipsBindPos.current,
        );
        if (prevPlayback.resnapFeetAfterFinish && fit) {
          resnapPendingRef.current = true;
        }
      }
      const nextPlayback = getEngineAnimPlayback(currentAnimId);
      transitionUntilRef.current =
        performance.now() + Math.max(nextPlayback.blendIn, nextPlayback.blendOut) * 1000 + FADE_SETTLE_MS;
      if (currentAnimId === SLEEP_IDLE_ANIM_ID && isContactMode()) {
        contactSleepCalibratePendingRef.current = true;
        contactSleepCalibrateAtRef.current =
          performance.now() + nextPlayback.blendIn * 1000 * 0.8;
      }
      // Wake finished → sample standing feet and release intro sleep ground.
      if (prevId === WAKE_UP_ANIM_ID && currentAnimId !== WAKE_UP_ANIM_ID) {
        applyStandingFootLockRef.current();
      }
      lastAnimIdRef.current = currentAnimId;
    }

    if (resnapPendingRef.current && fit) {
      const rigY = rig?.position.y ?? config.astro.y;
      const snap = measureRestFeetOffset(fit, rigY);
      footLockReadyRef.current?.(snap.restFeetOffsetY);
      resnapPendingRef.current = false;
    }

    const playbackMeta = getEngineAnimPlayback(currentAnimId);
    const contactActive = isContactMode();
    const contactPhase = getContactPhase();
    const contactSleepGrounded = isContactSleepGrounded(currentAnimId, contactActive);
    const rootLockEnabled = shouldLockRootBones(currentAnimId, contactSleepGrounded);
    const enterPhase = getPortfolioEnterPhase();
    const storyPlaying = isPortfolioEnterStoryPlaying();
    const storyEnterComplete = isPortfolioEnterComplete();
    const isTransitioning = performance.now() < transitionUntilRef.current;
    const storySettled =
      storyEnterComplete &&
      !storyPlaying &&
      (currentAnimId !== DEFAULT_ANIM_ID || animDebug.weight >= 0.98) &&
      !isTransitioning;

    const now = performance.now();
    const contactGuideGated =
      contactActive || now < contactWakeUntilRef.current;
    contactGuideGatedRef.current = contactGuideGated;
    const glowDimTarget = contactActive ? 1 : 0;
    const glowDimSpeed = config.contactSleep.glowDimSpeed;
    contactGlowDimRef.current = THREE.MathUtils.lerp(
      contactGlowDimRef.current,
      glowDimTarget,
      Math.min(1, delta * glowDimSpeed),
    );

    if (isPortfolioEnterSkippable()) {
      const { pageProgress, heroProgress, activeSectionId } = scrollSignals;
      if (shouldAutoSkipIntroOnScroll(pageProgress, heroProgress, activeSectionId)) {
        performIntroSkipRef.current("scroll");
      }
    }

    if (config.contactSleep.enabled) {
      const { activeSectionId, sectionProgress } = scrollSignals;

      if (
        tryRevertContactStory(
          config.contactSleep.reversible,
          activeSectionId,
          sectionProgress,
        )
      ) {
        restoreRootHipsBind(
          rootRef.current,
          hipsRef.current,
          rootBindPos.current,
          hipsBindPos.current,
        );
        contactSleepTargetOffsetRef.current = 0;
        contactSleepCalibratePendingRef.current = false;
        const fromMeta = getEngineAnimPlayback(currentAnimId);
        const toMeta = getEngineAnimPlayback(DEFAULT_ANIM_ID);
        contactWakeUntilRef.current =
          now +
          Math.max(fromMeta.blendOut, toMeta.blendIn) * 1000 +
          FADE_SETTLE_MS * 0.35;
        player?.play(DEFAULT_ANIM_ID);
      }
    }

    if (config.contactSleep.enabled && storySettled) {
      const { activeSectionId, sectionProgress } = scrollSignals;

      if (
        shouldEnterContactSleep(activeSectionId, sectionProgress, config.contactSleep.enabled)
      ) {
        const contactClip = requestContactSleep(
          {
            playBow: config.contactSleep.playBow,
            reducedMotionPolicy: config.contactSleep.reducedMotionPolicy,
          },
          trackingEnvRef.current?.reducedMotion ??
            (typeof window !== "undefined" &&
              window.matchMedia("(prefers-reduced-motion: reduce)").matches),
          (id) => resolveClipRef.current(id),
        );
        if (contactClip) {
          player?.play(contactClip, {
            forContact: contactClip === SLEEP_IDLE_ANIM_ID,
          });
        }
      }
    }

    const contactSleepAnchorActive =
      contactPhase === "sleeping" ||
      Math.abs(contactSleepAppliedOffsetRef.current) > 0.001;

    if (rootLockEnabled) {
      restoreRootHipsBind(
        rootRef.current,
        hipsRef.current,
        rootBindPos.current,
        hipsBindPos.current,
      );
    }

    if (
      contactSleepCalibratePendingRef.current &&
      fit &&
      now >= contactSleepCalibrateAtRef.current &&
      currentAnimId === SLEEP_IDLE_ANIM_ID &&
      animDebug.weight >= 0.88
    ) {
      const sample = sampleContactSleepAnchor(fit, hipsRef.current, config);
      contactSleepAnchorSampleRef.current = sample;
      contactSleepTargetOffsetRef.current = sample.measuredOffsetY;
      contactSleepCalibratePendingRef.current = false;
    }

    const anchorRamp = contactSleepAnchorRamp(
      currentAnimId,
      contactActive,
      contactPhase,
      animDebug.weight,
    );
    const anchorTargetY = contactSleepTargetOffsetRef.current * anchorRamp;
    const settleSpeed =
      anchorRamp > 0 && anchorRamp < 1
        ? config.contactSleep.anchorSettleSpeed * 0.85
        : config.contactSleep.anchorSettleSpeed;
    contactSleepAppliedOffsetRef.current = THREE.MathUtils.lerp(
      contactSleepAppliedOffsetRef.current,
      anchorTargetY,
      Math.min(1, delta * settleSpeed),
    );
    if (Math.abs(contactSleepAppliedOffsetRef.current) < 0.0004 && anchorTargetY === 0) {
      contactSleepAppliedOffsetRef.current = 0;
    }

    const contactGroundingMode = resolveContactGroundingMode(
      contactSleepGrounded,
      contactSleepAnchorActive && Math.abs(contactSleepAppliedOffsetRef.current) > 0.0001,
    );

    let anchorDebugSample = contactSleepAnchorSampleRef.current;
    if (fit && contactPhase === "sleeping") {
      anchorDebugSample = sampleContactSleepAnchor(fit, hipsRef.current, config);
      contactSleepAnchorSampleRef.current = anchorDebugSample;
    }

    if (rig) {
      rig.position.set(config.astro.x, config.astro.y, config.astro.z);
      rig.rotation.set(0, config.astro.rotationY, 0);
      rig.scale.setScalar(config.astro.scale);
    }

    if (fit) {
      const resnapSettling =
        storyResnappingRef.current || (player?.hasStoryAdvancePending() ?? false);
      const usingSleepAnchor =
        contactSleepAnchorActive && Math.abs(contactSleepAppliedOffsetRef.current) > 0.0001;

      let fitY = playbackMeta.yOffsetDuringPlayback;

      if (usingSleepAnchor) {
        fitY = contactSleepAppliedOffsetRef.current;
      } else if (currentAnimId === WAKE_UP_ANIM_ID && !introStandingGroundReadyRef.current) {
        // sleepGroundY → standingGroundY (0) along wake progress — same platform plane.
        const sleepY = introSleepTargetOffsetRef.current;
        const progress =
          animDebug.duration > 0 ? Math.min(1, Math.max(0, animDebug.time / animDebug.duration)) : 0;
        const blend = introWakeGroundBlend(progress);
        fitY = THREE.MathUtils.lerp(sleepY, 0, blend);
        introSleepAppliedOffsetRef.current = fitY;
      } else {
        introSleepAppliedOffsetRef.current = 0;
        if (resnapSettling) fitY = 0;
      }

      if (resnapSettling && !usingSleepAnchor && currentAnimId !== WAKE_UP_ANIM_ID) {
        fitY = 0;
      }

      fit.position.y = fitY;
    }

    publishAstroStorySignals({
      storyStep: storyEnterComplete ? "complete" : enterPhase,
      currentStoryClip: storyPlaying ? currentAnimId : null,
      actionName: animDebug.actionName,
      clipDuration: animDebug.duration,
      actionTime: animDebug.time,
      actionWeight: animDebug.weight,
      storyStepIndex: storyStepIndexForPhase(enterPhase),
      isStoryPlaying: storyPlaying,
      introSkippable: isPortfolioEnterSkippable(),
      introSkipped: wasPortfolioIntroSkipped(),
      skipReason: getIntroSkipReason(),
      rootLockEnabled,
      resnapPending: resnapPendingRef.current,
      isResnappingBetweenStorySteps: storyResnappingRef.current,
      lastFinishedActionName: animDebug.lastFinishedActionName,
      storyAdvancePending: animDebug.storyAdvancePending,
      storyLoopCount: animDebug.storyLoopCount,
      storyLoopIndex: animDebug.storyLoopIndex,
      elapsedStoryClipTime: animDebug.elapsedStoryClipTime,
      targetStoryDuration: animDebug.targetStoryDuration,
      contactPhase,
      contactMode: contactActive,
      contactReversible: config.contactSleep.reversible,
      contactSleepGrounding: contactSleepGrounded,
      contactGroundingMode,
      contactGuideGated,
      contactSleepOffsetY: contactSleepAppliedOffsetRef.current,
      modelWorldY: anchorDebugSample.modelWorldY,
      hipsWorldY: anchorDebugSample.hipsWorldY,
      feetMinWorldY: anchorDebugSample.feetMinWorldY,
      platformTopY: anchorDebugSample.platformTopY,
      targetGroundY: anchorDebugSample.targetGroundY,
      glowDim: contactGlowDimRef.current,
      currentContactClip: contactActive ? currentAnimId : null,
    });

    const trackingEnv = trackingEnvRef.current;
    const isDancing = currentAnimId === DANCE_ANIM_ID;
    const headTrackingAllowed =
      storySettled &&
      !contactGuideGated &&
      config.cursorTracking.headTrackingEnabled &&
      !playbackMeta.disableHeadTracking &&
      !trackingEnv?.reducedMotion &&
      trackingEnv?.lgViewport !== false &&
      currentAnimId === DEFAULT_ANIM_ID &&
      config.playing;

    const lookBones = lookBonesRef.current;
    const rawMouse = mouseRef.current ?? { x: 0, y: 0 };
    const mouseFilter = headLookState.current.mouseFilter;
    const mouseMoved =
      Math.hypot(rawMouse.x - mouseFilter.lastRaw.x, rawMouse.y - mouseFilter.lastRaw.y) >=
      HEAD_MOUSE_DEADZONE;

    const onDanceCooldown = now < danceCooldownUntilRef.current;
    const danceCooldownRemaining = Math.max(0, (danceCooldownUntilRef.current - now) / 1000);

    let insideDanceZone = false;
    let wiggleCount = burstRef.current?.wiggleTimes.length ?? 0;

    if (fit && size.width > 0) {
      _box.setFromObject(fit);
      const screenBounds = computeScreenNdcBounds(_box, camera);
      if (screenBounds) {
        const zone = computeDanceZoneNdc(screenBounds, size);
        insideDanceZone = isCursorInDanceZone(rawMouse, zone);

        if (!danceBurstPrimedRef.current) {
          resetDanceBurstOnZoneEnter(burstRef.current!, rawMouse);
          danceBurstPrimedRef.current = true;
        }

        if (insideDanceZone && !wasInDanceZoneRef.current) {
          resetDanceBurstOnZoneEnter(burstRef.current!, rawMouse);
        }
        wasInDanceZoneRef.current = insideDanceZone;

        const canBuildExcitement =
          storySettled &&
          !contactGuideGated &&
          !astroTourSignals.disableDance &&
          config.dance.danceEnabled &&
          !modalOpen &&
          !isDancing &&
          !onDanceCooldown &&
          currentAnimId === DEFAULT_ANIM_ID &&
          !trackingEnv?.reducedMotion &&
          trackingEnv?.lgViewport !== false;

        if (!canBuildExcitement) {
          excitementRef.current *= 0.94;
          if (excitementRef.current < 0.01) excitementRef.current = 0;
        } else {
          const burst = updateDanceBurst({
            state: burstRef.current!,
            mouse: rawMouse,
            inZone: insideDanceZone,
            now,
            tuning: {
              minMoveSpeed: config.dance.minMoveSpeed,
              sensitivity: config.dance.sensitivity,
              excitementGain: ENGINE_DANCE_EXCITEMENT_GAIN,
              wiggleWindowMs: config.dance.wiggleWindowMs,
              wiggleDirDot: ENGINE_DANCE_WIGGLE_DIR_DOT,
            },
            excitement: excitementRef.current,
          });
          excitementRef.current = burst.excitement;
          wiggleCount = burst.wiggleCount;
        }

        if (
          storySettled &&
          !contactGuideGated &&
          !astroTourSignals.disableDance &&
          config.dance.danceEnabled &&
          !modalOpen &&
          !onDanceCooldown &&
          !isDancing &&
          currentAnimId === DEFAULT_ANIM_ID &&
          insideDanceZone &&
          excitementRef.current >= config.dance.excitementThreshold &&
          wiggleCount >= config.dance.requiredWiggles
        ) {
          playAnimRef.current(DANCE_ANIM_ID);
          danceCooldownUntilRef.current = now + config.dance.cooldownSec * 1000;
          excitementRef.current = 0;
          resetDanceBurstFull(burstRef.current!, rawMouse);
          wiggleCount = 0;
          danceTriggersRef.current += 1;
        }
      }
    }

    const lifeOn =
      storySettled &&
      !contactGuideGated &&
      config.life.lifeEnabled &&
      !trackingEnv?.reducedMotion &&
      currentAnimId === DEFAULT_ANIM_ID;
    const behavior = updateAstroBehavior(behaviorRef.current!, {
      now,
      delta,
      modalOpen,
      currentAnimId,
      rawMouse,
      mouseMoved,
      headTrackingAllowed,
      storyEnterComplete: storySettled,
      life: config.life,
      reducedMotion: trackingEnv?.reducedMotion ?? false,
    });

    publishAstroLifeSignals(behavior.debug, behavior.glowPulse, {
      insideDanceZone,
      excitement: excitementRef.current,
      wiggleCount,
      cooldown: danceCooldownRemaining,
      danceTriggers: danceTriggersRef.current,
    });

    if (lookBones) {
      applyIdleHeadTracking({
        head: lookBones.head,
        bind: headBind.current,
        state: headLookState.current,
        rawMouse,
        lookMouse: lifeOn && config.life.curiosityEnabled ? behavior.processedMouse : undefined,
        tuning: {
          yawMax: config.cursorTracking.headYawMax,
          pitchMax: config.cursorTracking.headPitchMax,
          smoothing: config.cursorTracking.headSmoothing,
          intensity: config.cursorTracking.cursorIntensity,
        },
        allowed: headTrackingAllowed,
        delta,
        extraYaw: lifeOn ? behavior.glanceYaw : 0,
        extraPitch: lifeOn ? behavior.breathingPitch + behavior.glancePitch : 0,
      });
    }
  });

  return (
    <group ref={rigRef}>
      <group ref={fitRef}>
        <primitive
          object={scene}
          onPointerDown={handleAstroPointerDown}
          onPointerOver={handleAstroPointerOver}
          onPointerOut={handleAstroPointerOut}
        />
      </group>
    </group>
  );
}
