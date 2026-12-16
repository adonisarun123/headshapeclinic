/**
 * Wording rule from the clinic owner (Dec 16 2026): when the site tells parents who will
 * assess or follow up their baby, say "clinician", not "surgeon". The site is mainly about
 * non-surgical care. Job titles, bios, the surgery page and descriptions of an operation
 * are left as they are.
 *
 * Each fix replaces one exact phrase inside a longer sentence and refuses to run if the
 * phrase is not found the expected number of times. A NEW published revision is written;
 * the previous one is kept as "superseded" and can be restored in /admin. Safe to re-run.
 *
 *   npm run db:fix-clinician-wording -- --dry-run
 *   npm run db:fix-clinician-wording
 */
import "dotenv/config";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";

const DRY = process.argv.includes("--dry-run");
const NOTE = "Clinician wording 2026-12-16";

type Swap = { from: string; to: string };
const FIXES: { path: string; swaps: Swap[] }[] = [
  { path: "/positional-plagiocephaly", swaps: [{ from: "A thorough assessment by a Craniofacial surgeon is necessary", to: "A thorough assessment by a craniofacial clinician is necessary" }] },
  { path: "/positional-brachycephaly-1", swaps: [{ from: "A thorough assessment by a Craniofacial surgeon is necessary", to: "A thorough assessment by a craniofacial clinician is necessary" }] },
  {
    path: "/helmet-therapy",
    swaps: [
      { from: "After your Craniofacial surgeon advises Helmet Therapy", to: "After your clinician advises Helmet Therapy" },
      { from: "3 monthly check ups are done by the Craniofacial surgeon", to: "3 monthly check ups are done by the clinician" },
      { from: "your Craniofacial surgeon will review Smartsoc scans", to: "your clinician will review Smartsoc scans" },
    ],
  },
  { path: "/overview", swaps: [{ from: "But your surgeon might advise", to: "But your clinician might advise" }] },
];

function swapAll(blocks: Block[], swaps: Swap[]): { blocks: Block[]; counts: number[] } {
  const counts = swaps.map(() => 0);
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") {
      return swaps.reduce((s, sw, i) => {
        const n = s.split(sw.from).length - 1;
        counts[i] += n;
        return n ? s.split(sw.from).join(sw.to) : s;
      }, v);
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return { blocks: walk(blocks) as Block[], counts };
}

async function main() {
  console.log(`${NOTE}${DRY ? " (dry run)" : ""}. DB host: ${new URL(process.env.DATABASE_URL!).host}`);
  for (const fix of FIXES) {
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, fix.path));
    if (!page?.liveRevisionId) { console.log(`  ! ${fix.path}: no live revision, skipped`); continue; }
    const [rev] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    const { blocks, counts } = swapAll(rev.blocks, fix.swaps);
    if (counts.every((c) => c === 0)) { console.log(`  = ${fix.path}: already updated or text changed, skipped`); continue; }
    fix.swaps.forEach((sw, i) => { if (counts[i] !== 1) throw new Error(`${fix.path}: expected "${sw.from}" once, found ${counts[i]}`); });
    const { errors } = validateBlocks(blocks);
    if (errors.length) throw new Error(`${fix.path}: ${errors.join("; ")}`);
    for (const sw of fix.swaps) console.log(`  ${DRY ? "~" : "+"} ${fix.path}: "${sw.from}" -> "${sw.to}"`);
    if (DRY) continue;
    const [top] = await db.select({ version: schema.pageRevisions.version }).from(schema.pageRevisions)
      .where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: (top?.version ?? 0) + 1, title: rev.title, summary: rev.summary,
      seoTitle: rev.seoTitle, seoDescription: rev.seoDescription, blocks,
      authorPersonSlug: rev.authorPersonSlug, reviewerPersonSlug: rev.reviewerPersonSlug, reviewedAt: rev.reviewedAt,
      state: "published", reviewComment: `${NOTE}: surgeon -> clinician`, nextReviewAt: rev.nextReviewAt ?? new Date(),
    }).returning();
    await db.update(schema.pageRevisions).set({ state: "superseded" })
      .where(and(eq(schema.pageRevisions.id, rev.id), eq(schema.pageRevisions.pageId, page.id)));
    await db.update(schema.pages).set({ liveRevisionId: created.id, updatedAt: new Date() }).where(eq(schema.pages.id, page.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "content_tidy", entity: "page", entityId: page.id, detail: { path: fix.path, swaps: fix.swaps, previousRevision: rev.version } });
  }
  console.log(DRY ? "Dry run complete." : "Done. The live site refreshes within 5 minutes.");
}

main().catch((e) => { console.error(e); process.exit(1); });
