import { describe, expect, it } from "vitest";
import { applyPageFix } from "@/lib/content-fix";
import type { Block } from "@/lib/blocks";

const meta = { summary: "Cut off mid wo", seoDescription: null };
const blocks: Block[] = [
  { type: "image", src: "/a.jpg", alt: "Operation" },
  { type: "heading", level: 2, text: "Open surgery" },
  { type: "paragraph", text: "This is a major operation. More text." },
  { type: "list", items: ["Keep me", "Remove me"] },
];
const fix = {
  path: "/x",
  edits: [{ find: "major operation", replace: "major operation, explained", why: "test" }],
  removeItems: [{ item: "Remove me", why: "test" }],
  summary: "A complete sentence.",
  sensitiveImage: { src: "/a.jpg", after: "This is a major" },
};

describe("applyPageFix", () => {
  it("edits, removes, folds the photo below its explanation and rewrites the summary", () => {
    const r = applyPageFix(blocks, meta, fix);
    expect(r.changed).toBe(true);
    expect(r.blocks.map((b) => b.type)).toEqual(["heading", "paragraph", "image", "list"]);
    expect(r.blocks[2]).toMatchObject({ type: "image", sensitive: true });
    expect(r.blocks[1]).toMatchObject({ text: "This is a major operation, explained. More text." });
    expect(r.blocks[3]).toMatchObject({ items: ["Keep me"] });
    expect(r.summary).toBe("A complete sentence.");
  });

  it("is a no-op on a page that is already fixed, even when the replacement contains the original", () => {
    const once = applyPageFix(blocks, meta, fix);
    const twice = applyPageFix(once.blocks, { summary: once.summary, seoDescription: once.seoDescription }, fix);
    expect(twice.changed).toBe(false);
    expect(twice.blocks).toEqual(once.blocks);
  });

  it("refuses an edit that does not match exactly once", () => {
    expect(() => applyPageFix(blocks, meta, { path: "/x", edits: [{ find: "not there", replace: "zzz", why: "t" }] })).toThrow(/expected 1 match/);
  });

  it("does not let the input change", () => {
    const copy = structuredClone(blocks);
    applyPageFix(blocks, meta, fix);
    expect(blocks).toEqual(copy);
  });
});
