import { describe, expect, it } from "vitest";
import { parseInline, validateBlocks, type Block } from "@/lib/blocks";
import { EXPANSIONS, SOURCES } from "../content/condition-expansion";
import live from "./fixtures/condition-pages-live.json";

/** Live blocks of the six pages as of 2026-12-16 (production, read-only export). */
const pages = live as unknown as Record<string, Block[]>;

const allText = (blocks: Block[]): string[] =>
  blocks.flatMap((b) => {
    if (b.type === "list") return b.items;
    if ("text" in b && typeof b.text === "string") return [b.text];
    return [];
  });

describe("condition and Ear Well expansion", () => {
  for (const edit of EXPANSIONS) {
    describe(edit.path, () => {
      const before = pages[edit.path];
      const after = edit.apply(before);

      it("produces valid blocks", () => {
        expect(validateBlocks(after).errors).toEqual([]);
      });

      it("keeps the image, videos, brochure and the other FAQ answers", () => {
        for (const t of ["image", "videos", "video", "download"] as const) {
          expect(after.filter((b) => b.type === t).length).toBe(before.filter((b) => b.type === t).length);
        }
        const faqBefore = before.find((b) => b.type === "faq") as Extract<Block, { type: "faq" }>;
        const faqAfter = after.find((b) => b.type === "faq") as Extract<Block, { type: "faq" }>;
        const dropped = faqBefore.items.filter((it) => !faqAfter.items.includes(it)).map((it) => it.q);
        expect(dropped).toEqual(edit.path === "/ear-well-system" ? [] : ["What is the treatment?"]);
      });

      it("numbers every source marker and lists each source once, in order", () => {
        const text = allText(after).join("\n");
        expect(text).not.toMatch(/\{[a-z0-9,]+\}/);
        const cites = after.filter((b) => b.type === "citations");
        expect(cites).toHaveLength(1);
        const items = (cites[0] as Extract<Block, { type: "citations" }>).items;
        const used = new Set([...text.matchAll(/\[(\d+(?:, \d+)*)\]/g)].flatMap((m) => m[1].split(", ").map(Number)));
        expect([...used].sort((a, b) => a - b)).toEqual(items.map((_, i) => i + 1));
        for (const c of items) expect(c.url).toMatch(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/);
      });

      it("never turns a source number into a link", () => {
        for (const t of allText(after)) {
          for (const part of parseInline(t)) if (part.kind === "link") expect(part.href.startsWith("/")).toBe(true);
        }
      });

      it("refuses to run twice", () => {
        expect(() => edit.apply(after)).toThrow();
      });
    });
  }

  it("cites only sources from the verified list", () => {
    const urls = new Set(Object.values(SOURCES).map((s) => `https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/`));
    for (const edit of EXPANSIONS) {
      const c = edit.apply(pages[edit.path]).find((b) => b.type === "citations") as Extract<Block, { type: "citations" }>;
      for (const it of c.items) expect(urls.has(it.url)).toBe(true);
    }
  });
});
