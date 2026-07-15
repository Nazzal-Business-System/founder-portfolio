export const SECTIONS = [
  { id: "intro", label: "Intro", index: 0 },
  { id: "about", label: "About", index: 1 },
  { id: "work", label: "Work", index: 2 },
  { id: "stack", label: "Stack", index: 3 },
  { id: "contact", label: "Contact", index: 4 },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

const SECTION_IDS = new Set<string>(SECTIONS.map((s) => s.id));

export function isSectionId(value: string | undefined | null): value is SectionId {
  return typeof value === "string" && SECTION_IDS.has(value);
}

export function getSectionIndex(id: SectionId): number {
  return SECTIONS.find((s) => s.id === id)?.index ?? 0;
}

export function getSectionByIndex(index: number): (typeof SECTIONS)[number] {
  return SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, index))]!;
}

export function clampSectionIndex(index: number): number {
  return Math.max(0, Math.min(SECTIONS.length - 1, index));
}
