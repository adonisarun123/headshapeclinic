import type { Block } from "./blocks";
import type { PageFix } from "../../content/website-review-fixes";

type Meta = { summary: string | null; seoDescription: string | null };
export type FixResult = { blocks: Block[]; summary: string | null; seoDescription: string | null; changed: boolean; log: string[] };

/** Every string in the blocks (paragraphs, list items, FAQ answers), with a setter. */
function mapStrings(v: unknown, fn: (s: string) => string): unknown {
  if (typeof v === "string") return fn(v);
  if (Array.isArray(v)) return v.map((x) => mapStrings(x, fn));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mapStrings(x, fn)]));
  return v;
}

function countIn(v: unknown, needle: string): number {
  let n = 0;
  mapStrings(v, (s) => { n += s.split(needle).length - 1; return s; });
  return n;
}

function removeFromArrays(v: unknown, item: string): { value: unknown; removed: number } {
  let removed = 0;
  const walk = (x: unknown): unknown => {
    if (Array.isArray(x)) {
      const kept = x.filter((y) => { if (y === item) { removed++; return false; } return true; });
      return kept.map(walk);
    }
    if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y)]));
    return x;
  };
  return { value: walk(v), removed };
}

/**
 * Apply one page's fixes to its live blocks. Pure, so it can be tested and dry-run.
 * An edit whose replacement text is already present counts as applied.
 * Anything else that does not match exactly once throws, so the caller writes nothing.
 */
export function applyPageFix(input: Block[], meta: Meta, fix: PageFix): FixResult {
  let blocks: unknown = structuredClone(input);
  const log: string[] = [];

  for (const e of fix.edits ?? []) {
    if (countIn(blocks, e.replace) > 0) continue; // already applied
    const n = countIn(blocks, e.find);
    if (n !== 1) throw new Error(`${fix.path}: expected 1 match for "${e.find.slice(0, 60)}…", found ${n}`);
    blocks = mapStrings(blocks, (s) => s.split(e.find).join(e.replace));
    log.push(`edit: ${e.why}`);
  }

  for (const r of fix.removeItems ?? []) {
    const { value, removed } = removeFromArrays(blocks, r.item);
    const expected = r.count ?? 1;
    if (removed !== 0 && removed !== expected) throw new Error(`${fix.path}: list item found ${removed} times, expected ${expected}: "${r.item.slice(0, 60)}…"`);
    if (removed) { blocks = value; log.push(`removed item${removed > 1 ? ` (${removed} places)` : ""}: ${r.why}`); }
  }

  if (fix.sensitiveImage) {
    const arr = blocks as Block[];
    const i = arr.findIndex((b) => b.type === "image" && b.src === fix.sensitiveImage!.src);
    if (i === -1) throw new Error(`${fix.path}: sensitive image not found`);
    const img = arr[i] as Extract<Block, { type: "image" }>;
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    const j = rest.findIndex((b) => (b.type === "paragraph" || b.type === "callout") && b.text.startsWith(fix.sensitiveImage!.after));
    if (j === -1) throw new Error(`${fix.path}: anchor paragraph not found for the sensitive image`);
    const alreadyPlaced = img.sensitive && i === j + 1;
    if (!alreadyPlaced) {
      blocks = [...rest.slice(0, j + 1), { ...img, sensitive: true }, ...rest.slice(j + 1)];
      log.push("surgical photo folded behind a warning and moved below the explanation");
    }
  }

  let summary = meta.summary;
  let seoDescription = meta.seoDescription;
  if (fix.summary && fix.summary !== meta.summary) { summary = fix.summary; log.push("summary rewritten as complete sentences"); }
  if (fix.seoDescription && fix.seoDescription !== meta.seoDescription) { seoDescription = fix.seoDescription; log.push("meta description rewritten"); }

  return { blocks: blocks as Block[], summary, seoDescription, changed: log.length > 0, log };
}
