import { DEFAULT_ANIM_ID } from "@/lib/astro-engine/animations";
import { resolveEngineAnimPath } from "@/lib/astro-engine/paths";

/** Only idle mesh+clip for mobile-light Astro — never wake/secondary clips. */
export const MOBILE_ASTRO_IDLE_PATH = resolveEngineAnimPath(DEFAULT_ANIM_ID);

export const MOBILE_ASTRO_IDLE_ANIM_ID = DEFAULT_ANIM_ID;
