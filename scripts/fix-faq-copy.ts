/**
 * FAQ copy corrections approved by the clinic owner (Dec 16 2026):
 *  - /lambdoid-synostosis: "consequences of Bicoronal synostosis" -> "Lambdoid"
 *  - /sagittal-synostosis: "consequences of Unicoronal synostosis" -> "Sagittal"
 *  - /helmet-therapy: "Our team utilize" -> "Our team uses"
 *
 * Each fix writes a NEW published revision; the previous one is kept as "superseded"
 * and can be restored from the admin console. Each fix replaces one exact sentence
 * and refuses to run if that sentence is not there exactly once. Safe to re-run.
 *
 *   npm run db:fix-faq-copy -- --dry-run
 *   npm run db:fix-faq-copy
 */
import "dotenv/config";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";

const DRY = process.argv.includes("--dry-run");
const NOTE = "FAQ copy fix 2026-12-16";

const FIXES = [
  { path: "/lambdoid-synostosis", from: "The main consequences of Bicoronal synostosis are:", to: "The main consequences of Lambdoid synostosis are:" },
  { path: "/sagittal-synostosis", from: "The main consequences of Unicoronal synostosis are:", to: "The main consequences of Sagittal synostosis are:" },
  { path: "/helmet-therapy", from: "Our team utilize Helmet therapy for 2 situations:", to: "Our team uses Helmet therapy for 2 situations:" },
];

/** Replace a whole-string match anywhere in the blocks (paragraphs, list items, FAQ answers). */
function replaceExact(blocks: Block[], from: string, to: string): { blocks: Block[]; count: number } {
  let count = 0;
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") { if (v === from) { count++; return to; } return v; }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return { blocks: walk(blocks) as Block[], count };
}

async function main() {
  console.log(`${NOTE}${DRY ? " (dry run)" : ""}. DB host: ${new URL(process.env.DATABASE_URL!).host}`);
  for (const fix of FIXES) {
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, fix.path));
    if (!page?.liveRevisionId) { console.log(`  ! ${fix.path}: no live revision, skipped`); continue; }
    const [rev] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    const { blocks, count } = replaceExact(rev.blocks, fix.from, fix.to);
    if (count === 0) { console.log(`  = ${fix.path}: already corrected or text changed, skipped`); continue; }
    if (count > 1) throw new Error(`${fix.path}: expected 1 match, found ${count}`);
    const { errors } = validateBlocks(blocks);
    if (errors.length) throw new Error(`${fix.path}: ${errors.join("; ")}`);
    console.log(`  ${DRY ? "~" : "+"} ${fix.path}: "${fix.from}" -> "${fix.to}"`);
    if (DRY) continue;
    const [top] = await db.select({ version: schema.pageRevisions.version }).from(schema.pageRevisions)
      .where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: (top?.version ?? 0) + 1, title: rev.title, summary: rev.summary,
      seoTitle: rev.seoTitle, seoDescription: rev.seoDescription, blocks,
      authorPersonSlug: rev.authorPersonSlug, reviewerPersonSlug: rev.reviewerPersonSlug, reviewedAt: rev.reviewedAt,
      state: "published", reviewComment: `${NOTE}: ${fix.from} -> ${fix.to}`, nextReviewAt: rev.nextReviewAt ?? new Date(),
    }).returning();
    await db.update(schema.pageRevisions).set({ state: "superseded" })
      .where(and(eq(schema.pageRevisions.id, rev.id), eq(schema.pageRevisions.pageId, page.id)));
    await db.update(schema.pages).set({ liveRevisionId: created.id, updatedAt: new Date() }).where(eq(schema.pages.id, page.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "content_tidy", entity: "page", entityId: page.id, detail: { path: fix.path, from: fix.from, to: fix.to, previousRevision: rev.version } });
  }
  console.log(DRY ? "Dry run complete." : "Done. The live site refreshes within 5 minutes.");
}

main().catch((e) => { console.error(e); process.exit(1); });
