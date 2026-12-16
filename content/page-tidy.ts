/**
 * Formatting fixes for pages whose migrated content arrived as loose
 * paragraphs (Dec 2026). The words are unchanged apart from list markers
 * ("1.", "a.") that a list now shows, and lines that the old site broke
 * mid-sentence, which are joined again. Each edit checks that the page still
 * holds the text it expects, so it refuses to run on content that has moved on.
 * Applied by scripts/tidy-content.ts.
 */
import type { Block } from "../src/lib/blocks";

type Edit = { path: string; reason: string; apply: (blocks: Block[]) => Block[] };

const text = (b: Block | undefined) => (b && "text" in b && typeof b.text === "string" ? b.text : "");

/** Throw unless block i is a paragraph or heading that starts with `start`. */
function expect(blocks: Block[], i: number, start: string) {
  if (!text(blocks[i]).startsWith(start)) throw new Error(`block ${i} should start with "${start}", found "${text(blocks[i]).slice(0, 60)}"`);
}

const h3 = (t: string): Block => ({ type: "heading", level: 3, text: t });
const strip = (t: string) => t.replace(/^\s*(\d+|[a-z])[.)]\s+/, "");

/** "Name of the Officer: X Designation: Y Name and Address of the Company: Z" as one line per label. */
function grievance(t: string): Block {
  const parts = t.split(/\s(?=Designation:|Name and Address of the Company:|Phone|Email|Contact)/).map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2) throw new Error("grievance officer text has changed");
  return { type: "list", items: parts };
}

export const PAGE_TIDY: Edit[] = [
  {
    path: "/surgeries",
    reason: "the two numbered procedures become an ordered list",
    apply: (b) => {
      expect(b, 3, "There are 2 main procedures:");
      expect(b, 4, "1. Fronto orbital");
      expect(b, 5, "2. Cranial Vault");
      return [...b.slice(0, 4), { type: "list", ordered: true, items: [strip(text(b[4])), strip(text(b[5]))] }, ...b.slice(6)];
    },
  },
  {
    path: "/overview",
    reason: "'Non-syndromic:' and 'Syndromic:' become subheadings",
    apply: (b) => {
      expect(b, 17, "Non-syndromic:");
      expect(b, 19, "Syndromic:");
      const out = [...b];
      out[17] = h3("Non-syndromic");
      out[19] = h3("Syndromic");
      return out;
    },
  },
  {
    path: "/head-shaping-pillow",
    reason: "specifications and instructions become lists with subheadings",
    apply: (b) => {
      expect(b, 8, "Technical specifications");
      expect(b, 9, "BUMI's Pillow central cavity");
      expect(b, 14, "It comes with a personalized bag");
      expect(b, 17, "Instructions for use");
      expect(b, 18, "Wash the cover before first use.");
      expect(b, 20, "Position the baby's head centered");
      expect(b, 21, "Instructions for cleaning");
      expect(b, 25, "The ergonomic baby pillow");
      return [
        ...b.slice(0, 9),
        { type: "list", items: b.slice(9, 15).map(text) },
        ...b.slice(15, 17),
        h3("Instructions for use"),
        { type: "list", ordered: true, items: b.slice(18, 21).map(text) },
        h3("Instructions for cleaning"),
        { type: "list", items: b.slice(22, 26).map(text) },
        ...b.slice(26),
      ];
    },
  },
  {
    path: "/policies",
    reason: "broken lines joined, lettered terms as a list, privacy sections with subheadings",
    apply: (b) => {
      expect(b, 8, "7. The use of Platform");
      expect(b, 9, "a. To access and use");
      expect(b, 12, "b. Neither we nor");
      expect(b, 21, "j. You shall indemnify");
      expect(b, 26, "Privacy Policy");
      expect(b, 36, "Grievance Officer");
      const lettered = [
        [9, 10, 11].map((i) => text(b[i])).join(" "),
        [12, 13].map((i) => text(b[i])).join(" "),
        ...b.slice(14, 22).map(text),
      ].map(strip);
      const privacy = b.slice(27, 36).flatMap((blk): Block[] => {
        const m = text(blk).match(/^([A-Z][A-Za-z ]{2,40}?)\s*-\s*([\s\S]+)$/);
        return m ? [h3(m[1].trim()), { type: "paragraph", text: m[2].trim() }] : [blk];
      });
      return [
        ...b.slice(0, 9),
        { type: "list", items: lettered },
        ...b.slice(22, 27),
        ...privacy,
        h3("Grievance Officer"),
        grievance(text(b[37])),
        ...b.slice(38),
      ];
    },
  },
];
