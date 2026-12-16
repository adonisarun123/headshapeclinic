import type { HeadShape } from "@/components/icons/HeadShapeIcon";

/**
 * The head or ear diagram shown at the top of a topic page.
 * `noticed` is what a parent sees, in the same words as the homepage topic list,
 * and becomes the diagram's legend. Treatment pages have no legend: the drawing is decorative there.
 */
export type PageArt = { shape: HeadShape; noticed?: string; legend?: string };

const SUTURES = "The green lines show the growth plates (sutures) between the skull bones.";

export const PAGE_ART: Record<string, PageArt> = {
  "/positional-plagiocephaly": { shape: "plagiocephaly", noticed: "Flat on one side at the back" },
  "/positional-brachycephaly-1": { shape: "brachycephaly", noticed: "Flat across the back, head looks wide" },
  "/sagittal-synostosis": { shape: "sagittal", noticed: "Long, narrow head" },
  "/metopic-synostosis": { shape: "metopic", noticed: "Pointed or triangular forehead" },
  "/unicoronal-synostosis": { shape: "unicoronal", noticed: "One side of the forehead flatter" },
  "/bicoronal-synostosis": { shape: "bicoronal", noticed: "Broad, flat forehead and tall head" },
  "/lambdoid-synostosis": { shape: "lambdoid", noticed: "Flat at the back, ear set further back" },
  "/syndromes": { shape: "syndromic", noticed: "Several sutures, with other features", legend: SUTURES },
  "/overview": { shape: "syndromic", legend: SUTURES },
  "/helmet-therapy": { shape: "helmet" },
  "/surgeries": { shape: "surgery" },
  "/ear-well-system": { shape: "ear-moulding" },
};

export function artFor(path: string): PageArt | null {
  return PAGE_ART[path] ?? null;
}
