import { profile } from "@/data/profile";
import type { SectionId } from "@/lib/sections";
import { isSectionId } from "@/lib/sections";

export type AstroGuideClickOptions = {
  sleepSafe?: boolean;
  skipWave?: boolean;
};

export type AstroGuideAction =
  | { type: "close"; label: string }
  | { type: "mailto"; label: string; href: string }
  | { type: "hash"; label: string; href: string }
  | { type: "start-tour"; label: string };

export type AstroGuideMessage = {
  sectionLabel: string;
  eyebrow: string;
  title: string;
  message: string;
  supportingLine?: string;
  action?: AstroGuideAction;
  secondaryAction?: AstroGuideAction;
};

export const astroGuideMessages: Record<SectionId, AstroGuideMessage> = {
  intro: {
    sectionLabel: "Intro",
    eyebrow: "NBS Mission Guide",
    title: "Welcome aboard",
    message:
      "I'm Astro. I can show you around, or you can explore on your own.",
    action: { type: "start-tour", label: "Start Astro Tour" },
    secondaryAction: { type: "close", label: "Explore freely" },
  },
  about: {
    sectionLabel: "About",
    eyebrow: "NBS Mission Guide",
    title: "Meet Ahmad",
    message:
      "Ahmad builds complete software systems — frontend, backend, APIs, databases, and everything needed to make them work together.",
    supportingLine: "He prefers real operational problems over generic websites.",
  },
  work: {
    sectionLabel: "Work",
    eyebrow: "NBS Mission Guide",
    title: "Mission archive",
    message:
      "These are Ahmad's production-style demos: POS, inventory, and ERP systems built to show how real business software should work.",
    supportingLine: "Choose a mission to inspect the system.",
    action: { type: "hash", label: "View missions", href: "#work" },
  },
  stack: {
    sectionLabel: "Stack",
    eyebrow: "NBS Mission Guide",
    title: "Engineering bay",
    message:
      "This is Ahmad's toolkit — the technologies, architecture, and engineering practices behind his systems.",
    supportingLine: "The constellation is larger than it looks.",
    action: { type: "hash", label: "Explore toolkit", href: "#stack" },
  },
  contact: {
    sectionLabel: "Contact",
    eyebrow: "NBS Mission Guide",
    title: "Astro is recharging",
    message:
      "The tour is complete, so I'm taking a small space nap. You can contact Ahmad instead — he handles the serious missions.",
    action: {
      type: "mailto",
      label: "Contact Ahmad",
      href: `mailto:${profile.contact.email}`,
    },
  },
};

export function resolveAstroGuideMessage(sectionId: string): AstroGuideMessage {
  if (isSectionId(sectionId)) {
    return astroGuideMessages[sectionId];
  }
  return astroGuideMessages.intro;
}

export type AstroGuideAnimationMode = "normal" | "sleep-safe";

export type AstroGuideDebug = {
  activeGuideSection: SectionId;
  guideMessageKey: SectionId;
  guideAnimationMode: AstroGuideAnimationMode;
  guideOpenedWhileSleeping: boolean;
};

export const astroGuideSignals: { debug: AstroGuideDebug } = {
  debug: {
    activeGuideSection: "intro",
    guideMessageKey: "intro",
    guideAnimationMode: "normal",
    guideOpenedWhileSleeping: false,
  },
};

export function publishAstroGuideDebug(partial: Partial<AstroGuideDebug>) {
  astroGuideSignals.debug = { ...astroGuideSignals.debug, ...partial };
}

export function resetAstroGuideDebug() {
  publishAstroGuideDebug({
    guideAnimationMode: "normal",
    guideOpenedWhileSleeping: false,
  });
}
