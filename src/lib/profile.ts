import type { Block } from "./blocks";

/**
 * The legacy bios often open by repeating the qualifications word for word.
 * They are already shown in the facts panel, so drop those paragraphs here.
 */
export function bioWithoutRepeats(bio: Block[], qualifications: string[]): Block[] {
  const norm = (t: string) => t.replace(/\s+/g, " ").trim().toLowerCase();
  const quals = new Set(qualifications.map(norm));
  return bio.filter((b) => !(b.type === "paragraph" && quals.has(norm(b.text))));
}
