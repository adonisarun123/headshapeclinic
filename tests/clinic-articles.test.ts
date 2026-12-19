import { describe, expect, it } from "vitest";
import type { Block } from "@/lib/blocks";
import { CLINIC_ARTICLES, clinicArticlesFor, withClinicArticles } from "@/lib/clinic-articles";

const sources: Block = { type: "citations", items: [{ label: "Paper. PubMed 1", url: "https://pubmed.ncbi.nlm.nih.gov/1/" }] };
const para: Block = { type: "paragraph", text: "Text" };

describe("withClinicArticles", () => {
  it("adds the clinic's guides to an existing Sources block", () => {
    const out = withClinicArticles([para, sources], "/sagittal-synostosis");
    const c = out[1] as Extract<Block, { type: "citations" }>;
    expect(c.items).toEqual((sources as Extract<Block, { type: "citations" }>).items);
    expect(c.clinic?.[0]).toEqual(CLINIC_ARTICLES.types);
    expect(c.clinic?.length).toBe(clinicArticlesFor("/sagittal-synostosis").length);
  });

  it("leaves pages without a Sources block alone", () => {
    const blocks = [para];
    expect(withClinicArticles(blocks, "/sagittal-synostosis")).toBe(blocks);
  });

  it("leaves pages with no matching guide alone", () => {
    const blocks = [para, sources];
    expect(withClinicArticles(blocks, "/ear-well-system")).toBe(blocks);
  });

  it("does not repeat a guide that is already cited", () => {
    const cited: Block = { type: "citations", items: [{ label: "Guide", url: CLINIC_ARTICLES.types.url }] };
    const c = withClinicArticles([cited], "/metopic-synostosis")[0] as Extract<Block, { type: "citations" }>;
    expect(c.clinic?.map((a) => a.url)).not.toContain(CLINIC_ARTICLES.types.url);
  });

  it("links only to drvybhavderaje.com blog posts", () => {
    for (const a of Object.values(CLINIC_ARTICLES)) expect(a.url).toMatch(/^https:\/\/drvybhavderaje\.com\/blog\/[a-z0-9-]+$/);
  });
});
