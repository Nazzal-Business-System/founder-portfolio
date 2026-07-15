import { profile } from "@/data/profile";
import type { SectionId } from "@/lib/sections";

export type AstroTourStep = {
  id: string;
  sectionId: SectionId;
  /** When set, selects Work tab before presenting. */
  workProjectIndex?: number;
  eyebrow: string;
  title: string;
  message: string;
  supportingLine?: string;
  spotlightTargets: readonly string[];
  nextLabel: string;
  sleepSafe?: boolean;
  finishAction?: {
    type: "mailto";
    label: string;
    href: string;
  };
};

export const ASTRO_TOUR_STEPS: readonly AstroTourStep[] = [
  {
    id: "intro",
    sectionId: "intro",
    eyebrow: "Astro Tour · 1 / 7",
    title: "Arrival deck",
    message:
      "This is Ahmad — a full-stack developer building business systems and product demos with a focus on real operational needs.",
    spotlightTargets: ["intro-heading", "intro-statement", "intro-cta"],
    nextLabel: "Meet Ahmad",
  },
  {
    id: "about",
    sectionId: "about",
    eyebrow: "Astro Tour · 2 / 7",
    title: "Captain's log",
    message:
      "Ahmad works across frontend, backend, APIs, and databases. His focus is clean architecture, product thinking, and software that helps businesses operate.",
    spotlightTargets: ["about-heading", "about-summary"],
    nextLabel: "View missions",
  },
  {
    id: "work-pos",
    sectionId: "work",
    workProjectIndex: 0,
    eyebrow: "Astro Tour · 3 / 7",
    title: "Mission one: POS",
    message:
      "A production-style counter POS covering sales, shifts, receipts, access control, and daily store operations.",
    spotlightTargets: ["work-tabs", "work-project", "work-stack"],
    nextLabel: "Next mission",
  },
  {
    id: "work-ims",
    sectionId: "work",
    workProjectIndex: 1,
    eyebrow: "Astro Tour · 4 / 7",
    title: "Mission two: Inventory",
    message:
      "An inventory system for products, suppliers, warehouses, purchases, and stock movement workflows.",
    spotlightTargets: ["work-tabs", "work-project", "work-stack"],
    nextLabel: "Next mission",
  },
  {
    id: "work-erp",
    sectionId: "work",
    workProjectIndex: 2,
    eyebrow: "Astro Tour · 5 / 7",
    title: "Mission three: ERP",
    message:
      "A multi-tenant ERP foundation with organizations, roles, permissions, audit-ready architecture, and scalable modules.",
    spotlightTargets: ["work-tabs", "work-project", "work-stack"],
    nextLabel: "Enter engineering bay",
  },
  {
    id: "stack",
    sectionId: "stack",
    eyebrow: "Astro Tour · 6 / 7",
    title: "Engineering bay",
    message:
      "This is Ahmad's technical toolkit: the languages, frameworks, infrastructure, and engineering practices behind his systems.",
    spotlightTargets: ["stack-constellation", "stack-heading"],
    nextLabel: "Final transmission",
  },
  {
    id: "contact",
    sectionId: "contact",
    eyebrow: "Astro Tour · 7 / 7",
    title: "Mission complete",
    message:
      "You've reached the end of the tour. Astro is going to recharge now, but Ahmad is available for the next mission.",
    spotlightTargets: ["contact-headline", "contact-action", "contact-details"],
    nextLabel: "Finish tour",
    sleepSafe: true,
    finishAction: {
      type: "mailto",
      label: "Contact Ahmad",
      href: `mailto:${profile.contact.email}`,
    },
  },
] as const;

export const ASTRO_TOUR_STEP_COUNT = ASTRO_TOUR_STEPS.length;

export function getTourStep(index: number): AstroTourStep | null {
  return ASTRO_TOUR_STEPS[index] ?? null;
}
