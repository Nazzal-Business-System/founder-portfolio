/** Full-width content inside the Astro safe stage (no arbitrary max-width cap). */
export const SECTION_CONTENT_STAGE = "w-full";

/** Typography — active section readability (use on text, not containers). */
export const SECTION_TYPE = {
  heading: "text-zinc-50",
  body: "text-zinc-200",
  meta: "text-zinc-500",
  label: "text-zinc-500/80",
  accent: "text-violet-300",
} as const;
