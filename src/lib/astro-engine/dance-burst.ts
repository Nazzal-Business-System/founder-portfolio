/** Movement-burst dance detection — excitement only from fast wiggles inside the dance zone. */

export type DanceBurstState = {
  prevMouse: { x: number; y: number };
  prevDir: { x: number; y: number } | null;
  wiggleTimes: number[];
};

export type DanceBurstTuning = {
  minMoveSpeed: number;
  sensitivity: number;
  excitementGain: number;
  wiggleWindowMs: number;
  /** Dot product below this counts as a direction change (0 = 90°, negative = sharper). */
  wiggleDirDot: number;
};

export const DANCE_STILL_SPEED = 0.002;

export const DANCE_DECAY_OUT_ZONE = 0.94;

export const DANCE_DECAY_STILL = 0.88;

export const DANCE_DECAY_SLOW = 0.96;

export function createDanceBurstState(): DanceBurstState {
  return {
    prevMouse: { x: 0, y: 0 },
    prevDir: null,
    wiggleTimes: [],
  };
}

export function resetDanceBurstOnZoneEnter(state: DanceBurstState, mouse: { x: number; y: number }) {
  state.prevMouse.x = mouse.x;
  state.prevMouse.y = mouse.y;
  state.prevDir = null;
}

export function resetDanceBurstFull(state: DanceBurstState, mouse: { x: number; y: number }) {
  state.wiggleTimes = [];
  resetDanceBurstOnZoneEnter(state, mouse);
}

function pruneWiggles(state: DanceBurstState, now: number, windowMs: number) {
  const cutoff = now - windowMs;
  while (state.wiggleTimes.length > 0 && state.wiggleTimes[0] < cutoff) {
    state.wiggleTimes.shift();
  }
}

/**
 * Update excitement + wiggle count from cursor movement inside the dance zone.
 * Hovering or staying in zone without fast movement does not build excitement.
 */
export function updateDanceBurst(opts: {
  state: DanceBurstState;
  mouse: { x: number; y: number };
  inZone: boolean;
  now: number;
  tuning: DanceBurstTuning;
  excitement: number;
}): { excitement: number; speed: number; wiggleCount: number } {
  const { state, mouse, inZone, now, tuning, excitement } = opts;
  const dx = mouse.x - state.prevMouse.x;
  const dy = mouse.y - state.prevMouse.y;
  const speed = Math.hypot(dx, dy);

  pruneWiggles(state, now, tuning.wiggleWindowMs);
  let nextExcitement = excitement;

  if (!inZone) {
    nextExcitement *= DANCE_DECAY_OUT_ZONE;
    if (nextExcitement < 0.01) nextExcitement = 0;
    state.prevDir = null;
    state.prevMouse.x = mouse.x;
    state.prevMouse.y = mouse.y;
    return { excitement: nextExcitement, speed, wiggleCount: state.wiggleTimes.length };
  }

  if (speed < DANCE_STILL_SPEED) {
    nextExcitement *= DANCE_DECAY_STILL;
    if (nextExcitement < 0.01) nextExcitement = 0;
  } else if (speed < tuning.minMoveSpeed) {
    nextExcitement *= DANCE_DECAY_SLOW;
    if (nextExcitement < 0.01) nextExcitement = 0;
  } else {
    const nx = dx / speed;
    const ny = dy / speed;
    if (state.prevDir) {
      const dot = nx * state.prevDir.x + ny * state.prevDir.y;
      if (dot < tuning.wiggleDirDot) {
        state.wiggleTimes.push(now);
        pruneWiggles(state, now, tuning.wiggleWindowMs);
      }
    }
    state.prevDir = { x: nx, y: ny };
    nextExcitement +=
      (speed - tuning.minMoveSpeed) * tuning.sensitivity * tuning.excitementGain;
  }

  state.prevMouse.x = mouse.x;
  state.prevMouse.y = mouse.y;

  return {
    excitement: nextExcitement,
    speed,
    wiggleCount: state.wiggleTimes.length,
  };
}
