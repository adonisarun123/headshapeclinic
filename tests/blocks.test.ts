import { describe, expect, it } from "vitest";
import { parseInline, validateBlocks } from "@/lib/blocks";

describe("parseInline", () => {
  it("keeps internal and https links", () => {
    const parts = parseInline("See [helmets](/helmet-therapy) and [AAP](https://aap.org).");
    expect(parts.filter((p) => p.kind === "link")).toHaveLength(2);
  });

  it("treats javascript: and protocol-relative links as text", () => {
    expect(parseInline("[x](javascript:alert(1))").every((p) => p.kind === "text")).toBe(true);
    expect(parseInline("[x](//evil.example)").every((p) => p.kind === "text")).toBe(true);
  });
});

describe("validateBlocks", () => {
  it("accepts well-formed blocks", () => {
    const { errors, blocks } = validateBlocks([
      { type: "heading", level: 2, text: "What is plagiocephaly?" },
      { type: "paragraph", text: "A flattened area on the back or side of the head." },
      { type: "cta", text: "Request a consultation", href: "/contact-us#request" },
    ]);
    expect(errors).toEqual([]);
    expect(blocks).toHaveLength(3);
  });

  it("rejects script tags", () => {
    expect(validateBlocks([{ type: "paragraph", text: "<script>alert(1)</script>" }]).errors).toHaveLength(1);
  });

  it("rejects images from unapproved hosts and missing alt text", () => {
    expect(validateBlocks([{ type: "image", src: "https://evil.example/a.jpg", alt: "x" }]).errors).toHaveLength(1);
    expect(validateBlocks([{ type: "image", src: "//evil.example/a.jpg", alt: "x" }]).errors).toHaveLength(1);
    expect(validateBlocks([{ type: "image", src: "/brand/logo.jpg", alt: "" }]).errors).toHaveLength(1);
  });

  it("rejects external or protocol-relative CTA links", () => {
    expect(validateBlocks([{ type: "cta", text: "Go", href: "https://evil.example" }]).errors).toHaveLength(1);
    expect(validateBlocks([{ type: "cta", text: "Go", href: "//evil" }]).errors).toHaveLength(1);
  });

  it("rejects unknown block types", () => {
    expect(validateBlocks([{ type: "html", text: "<b>x</b>" }]).errors).toHaveLength(1);
  });
});
