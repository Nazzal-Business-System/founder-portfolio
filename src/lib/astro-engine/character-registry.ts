export type CharacterId = "astro";

export type AnimationEntry = {
  id: string;
  label: string;
  file: string;
};

export type CharacterDef = {
  id: CharacterId;
  label: string;
  basePath: string;
  defaultAnimation: string;
  animations: AnimationEntry[];
};

/** Production Astro clips only — matches shipped public/models/characters/astro/animations. */
const astroAnimations: AnimationEntry[] = [
  { id: "idle-3", label: "Idle", file: "idle-3.glb" },
  { id: "wake-up-look-up", label: "Wake Up", file: "wake-up-look-up.glb" },
  { id: "big-wave-hello", label: "Wave", file: "big-wave-hello.glb" },
  { id: "formal-bow", label: "Bow", file: "formal-bow.glb" },
  { id: "funny-dancing", label: "Dance", file: "funny-dancing.glb" },
  { id: "stand-up", label: "Stand Up", file: "stand-up.glb" },
  { id: "jumping-jacks", label: "Exercise", file: "jumping-jacks.glb" },
  { id: "sleep-idle", label: "Sleep Idle", file: "sleep-idle.glb" },
  { id: "sleep", label: "Sleep", file: "sleep.glb" },
  { id: "walk-slow-look-around", label: "Walk Look", file: "walk-slow-look-around.glb" },
  { id: "walking", label: "Walking", file: "walking.glb" },
  { id: "running", label: "Running", file: "running.glb" },
  { id: "shake-it-off-dance", label: "Shake Dance", file: "shake-it-off-dance.glb" },
];

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  astro: {
    id: "astro",
    label: "Astro",
    basePath: "/models/characters/astro/astro.glb",
    defaultAnimation: "idle-3",
    animations: astroAnimations,
  },
};

export function resolveModelPath(characterId: CharacterId, animationId: string): string {
  const character = CHARACTERS[characterId];
  const animation = character.animations.find((entry) => entry.id === animationId);
  if (!animation) {
    throw new Error(`Unknown animation "${animationId}" for character "${characterId}"`);
  }
  return `/models/characters/${characterId}/animations/${animation.file}`;
}
