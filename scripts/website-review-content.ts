/**
 * Applies the content corrections from the website review (content/website-review-fixes.ts).
 *
 * Each page gets ONE new published revision with all of its fixes; the previous revision is kept
 * as "superseded" and can be restored from the admin console. Every edit must match the live text
 * exactly once, or the script stops before writing anything. Safe to re-run: pages already fixed are skipped.
 *
 *   npm run db:website-review -- --dry-run
 *   npm run db:website-review
 *   npm run db:website-review -- --revert   (puts back the text each page had before this script ran)
 */
import "dotenv/config";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";
import { applyPageFix } from "../src/lib/content-fix";
import { WEBSITE_REVIEW_FIXES } from "../content/website-review-fixes";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const NOTE = "Website review fixes 2026-12-17";

/** Copy the revision that was live before this script's revision into a new published revision. */
async function revert() {
  let n = 0;
  for (const fix of WEBSITE_REVIEW_FIXES) {
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, fix.path));
    if (!page?.liveRevisionId) continue;
    const [live] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    if (!live.reviewComment?.startsWith(NOTE)) { console.log(`  = ${fix.path}: live revision is not from this script, skipped`); continue; }
    const [prev] = await db.select().from(schema.pageRevisions)
      .where(and(eq(schema.pageRevisions.pageId, page.id), eq(schema.pageRevisions.version, live.version - 1)));
    if (!prev) { console.log(`  ! ${fix.path}: no earlier revision found`); continue; }
    console.log(`  ${DRY ? "~" : "-"} ${fix.path}: back to the text of version ${prev.version}`);
    n++;
    if (DRY) continue;
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: live.version + 1, title: prev.title, summary: prev.summary,
      seoTitle: prev.seoTitle, seoDescription: prev.seoDescription, blocks: prev.blocks,
      authorPersonSlug: prev.authorPersonSlug, reviewerPersonSlug: prev.reviewerPersonSlug, reviewedAt: prev.reviewedAt,
      state: "published", reviewComment: `Reverted: ${NOTE}`, nextReviewAt: prev.nextReviewAt ?? new Date(),
    }).returning();
    await db.update(schema.pageRevisions).set({ state: "superseded" }).where(eq(schema.pageRevisions.id, live.id));
    await db.update(schema.pages).set({ liveRevisionId: created.id, updatedAt: new Date() }).where(eq(schema.pages.id, page.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "content_tidy", entity: "page", entityId: page.id, detail: { path: page.path, note: `Reverted: ${NOTE}`, restoredFromVersion: prev.version } });
  }
  console.log(`${DRY ? "Dry run: " : ""}${n} page(s) ${DRY ? "would be" : ""} reverted.`);
}

async function main() {
  console.log(`${NOTE}${REVERT ? " REVERT" : ""}${DRY ? " (dry run)" : ""}. DB host: ${new URL(process.env.DATABASE_URL!).host}`);
  if (REVERT) return revert();

  // Plan every page first, so a mismatch anywhere stops the run before any write.
  const plans: { page: typeof schema.pages.$inferSelect; rev: typeof schema.pageRevisions.$inferSelect; blocks: Block[]; summary: string | null; seo: string | null; log: string[] }[] = [];
  for (const fix of WEBSITE_REVIEW_FIXES) {
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, fix.path));
    if (!page?.liveRevisionId) throw new Error(`${fix.path}: no live revision`);
    const [rev] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    const out = applyPageFix(rev.blocks as Block[], { summary: rev.summary, seoDescription: rev.seoDescription }, fix);
    if (!out.changed) { console.log(`  = ${fix.path}: already applied, skipped`); continue; }
    const { errors } = validateBlocks(out.blocks);
    if (errors.length) throw new Error(`${fix.path}: ${errors.join("; ")}`);
    plans.push({ page, rev, blocks: out.blocks, summary: out.summary, seo: out.seoDescription, log: out.log });
  }

  for (const p of plans) {
    console.log(`  ${DRY ? "~" : "+"} ${p.page.path}`);
    for (const l of p.log) console.log(`      ${l}`);
    if (DRY) continue;
    const [top] = await db.select({ version: schema.pageRevisions.version }).from(schema.pageRevisions)
      .where(eq(schema.pageRevisions.pageId, p.page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: p.page.id, version: (top?.version ?? 0) + 1, title: p.rev.title, summary: p.summary ?? p.rev.summary,
      seoTitle: p.rev.seoTitle, seoDescription: p.seo, blocks: p.blocks,
      authorPersonSlug: p.rev.authorPersonSlug, reviewerPersonSlug: p.rev.reviewerPersonSlug, reviewedAt: p.rev.reviewedAt,
      state: "published", reviewComment: `${NOTE}: ${p.log.length} change(s)`, nextReviewAt: p.rev.nextReviewAt ?? new Date(),
    }).returning();
    await db.update(schema.pageRevisions).set({ state: "superseded" })
      .where(and(eq(schema.pageRevisions.id, p.rev.id), eq(schema.pageRevisions.pageId, p.page.id)));
    await db.update(schema.pages).set({ liveRevisionId: created.id, updatedAt: new Date() }).where(eq(schema.pages.id, p.page.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "content_tidy", entity: "page", entityId: p.page.id, detail: { path: p.page.path, note: NOTE, changes: p.log, previousRevision: p.rev.version } });
  }
  console.log(DRY ? `Dry run complete: ${plans.length} page(s) would change.` : `Done: ${plans.length} page(s) changed. The live site refreshes within 5 minutes.`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
