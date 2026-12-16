import { describe, expect, it } from "vitest";
import { normalizeBlocks, tidyText } from "@/lib/normalize-blocks";
import type { Block } from "@/lib/blocks";

describe("normalizeBlocks", () => {
  it("turns a questions section written as paragraphs into an FAQ block", () => {
    const blocks: Block[] = [
      { type: "heading", level: 2, text: "FAQ: Addressing Concerns and Myths" },
      { type: "paragraph", text: "Q1: Is it safe?  \nYes, it is used under supervision." },
      { type: "paragraph", text: "Q2: How long does it last?  \nUsually 4-6 months." },
      { type: "heading", level: 2, text: "Next" },
    ];
    const out = normalizeBlocks(blocks);
    expect(out[0]).toEqual({
      type: "faq",
      title: "FAQ: Addressing Concerns and Myths",
      intro: undefined,
      items: [
        { q: "Is it safe?", a: [{ type: "paragraph", text: "Yes, it is used under supervision." }] },
        { q: "How long does it last?", a: [{ type: "paragraph", text: "Usually 4-6 months." }] },
      ],
    });
    expect(out[1]).toEqual({ type: "heading", level: 2, text: "Next" });
  });

  it("keeps an intro paragraph and leaves sections without questions alone", () => {
    const withIntro = normalizeBlocks([
      { type: "heading", level: 2, text: "Common Concerns: Answers You Can Trust" },
      { type: "paragraph", text: "Parents often ask these." },
      { type: "paragraph", text: "When?\nEarly." },
      { type: "paragraph", text: "Why?\nBecause." },
    ]);
    expect(withIntro[0]).toMatchObject({ type: "faq", intro: ["Parents often ask these."] });

    const plain: Block[] = [
      { type: "heading", level: 2, text: "Frequently Asked Questions" },
      { type: "paragraph", text: "Call us with any questions." },
    ];
    expect(normalizeBlocks(plain)).toEqual(plain);
  });

  it("turns numbered paragraphs into an ordered list, also inside FAQ answers", () => {
    const out = normalizeBlocks([
      { type: "paragraph", text: "1. First." },
      { type: "paragraph", text: "2. Second." },
      { type: "faq", title: null, items: [{ q: "When?", a: [
        { type: "paragraph", text: "For 2 situations:" },
        { type: "paragraph", text: "1. One." },
        { type: "paragraph", text: "2. Two." },
      ] }] },
    ]);
    expect(out[0]).toEqual({ type: "list", ordered: true, items: ["First.", "Second."] });
    expect(out[1]).toMatchObject({ items: [{ a: [{ type: "paragraph" }, { type: "list", ordered: true, items: ["One.", "Two."] }] }] });
  });

  it("does not build lists from numbered paragraphs when told not to (policies)", () => {
    const blocks: Block[] = [{ type: "paragraph", text: "1. Terms." }, { type: "paragraph", text: "2. More." }];
    expect(normalizeBlocks(blocks, { numberedLists: false })).toEqual(blocks);
  });
});

describe("tidyText", () => {
  it("fixes spacing around punctuation without touching links", () => {
    expect(tidyText("Does insurance cover it ?")).toBe("Does insurance cover it?");
    expect(tidyText("Bengaluru,Delhi, Mumbai")).toBe("Bengaluru, Delhi, Mumbai");
    expect(tidyText("See [helmet therapy](/helmet-therapy).")).toBe("See [helmet therapy](/helmet-therapy).");
  });
});
