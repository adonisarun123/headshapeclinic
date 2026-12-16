import { describe, expect, it } from "vitest";
import { bioWithoutRepeats, splitDated } from "@/lib/profile";
import type { Block } from "@/lib/blocks";

describe("bioWithoutRepeats", () => {
  it("drops bio paragraphs that only repeat a qualification", () => {
    const bio: Block[] = [
      { type: "paragraph", text: "MBBS, MS (General Surgery)" },
      { type: "paragraph", text: "  mbbs,  MS (General Surgery) " },
      { type: "heading", level: 2, text: "MBBS, MS (General Surgery)" },
      { type: "paragraph", text: "Dr X is a surgeon." },
    ];
    const out = bioWithoutRepeats(bio, ["MBBS, MS (General Surgery)"]);
    expect(out).toEqual([bio[2], bio[3]]);
  });

  it("keeps the bio as it is when there are no qualifications", () => {
    const bio: Block[] = [{ type: "paragraph", text: "MBBS" }];
    expect(bioWithoutRepeats(bio, [])).toEqual(bio);
  });
});

describe("splitDated", () => {
  it("splits a trailing year or range", () => {
    expect(splitDated("MCh Neurosurgery, NIMHANS Bangalore | 1988 - 1993")).toEqual({ what: "MCh Neurosurgery, NIMHANS Bangalore", when: "1988–1993" });
    expect(splitDated("Gold medal | 1994")).toEqual({ what: "Gold medal", when: "1994" });
  });
  it("leaves undated items alone", () => {
    expect(splitDated("Cranial Remolding Specialist | Rehabilitation Consultant")).toEqual({ what: "Cranial Remolding Specialist | Rehabilitation Consultant", when: "" });
    expect(splitDated("Plain item")).toEqual({ what: "Plain item", when: "" });
  });
});
