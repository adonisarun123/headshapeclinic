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

/**
 * Split "Silver Jubilee Gold medal, NIMHANS | 1993" into what and when.
 * `when` is empty unless the text after the last "|" contains a year or a duration.
 */
export function splitDated(item: string): { what: string; when: string } {
  const m = item.match(/^(.*\S)\s*\|\s*([^|]*\d[^|]*)$/);
  if (!m) return { what: item, when: "" };
  return { what: m[1], when: m[2].trim().replace(/\s*-\s*/g, "\u2013") };
}
