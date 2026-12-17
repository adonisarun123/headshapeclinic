/**
 * Names Dr Vybhav Deraje as the clinical reviewer on every published clinical page
 * (Arun, 2026-12-17). This does NOT mark any page as reviewed: the "Clinically reviewed by"
 * line only appears after the page is approved in the admin console, which sets the date.
 *
 * Each changed page gets a new published revision (same content, reviewer set); the previous
 * revision is kept as "superseded". A page whose live revision already carries a review date by
 * someone else is skipped and reported. Safe to re-run.
 *
 *   npm run db:set-reviewer -- --dry-run
 *   npm run db:set-reviewer
 */
import "dotenv/config";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "../src/db";

const DRY = process.argv.includes("--dry-run");
const REVIEWER = "dr-vybhav-deraje";
const NOTE = "Clinical reviewer set to Dr Vybhav Deraje 2026-12-17";
const CLINICAL = ["condition", "overview", "therapy", "procedures", "service", "article"] as const;

async function main() {
  console.log(`${NOTE}${DRY ? " (dry run)" : ""}. DB host: ${new URL(process.env.DATABASE_URL!).host}`);
  const [person] = await db.select().from(schema.people).where(eq(schema.people.slug, REVIEWER));
  if (!person) throw new Error(`No person with slug ${REVIEWER}`);

  const pages = await db.select().from(schema.pages)
    .where(and(eq(schema.pages.status, "published"), inArray(schema.pages.template, [...CLINICAL])));
  let changed = 0;
  for (const page of pages.sort((a, b) => a.path.localeCompare(b.path))) {
    if (!page.liveRevisionId) continue;
    const [rev] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    if (rev.reviewerPersonSlug === REVIEWER) { console.log(`  = ${page.path}: already set`); continue; }
    if (rev.reviewerPersonSlug && rev.reviewedAt) {
      console.log(`  ! ${page.path}: reviewed by ${rev.reviewerPersonSlug} on ${rev.reviewedAt.toISOString().slice(0, 10)}, skipped`);
      continue;
    }
    console.log(`  ${DRY ? "~" : "+"} ${page.path} (${page.template})${rev.reviewerPersonSlug ? `, was ${rev.reviewerPersonSlug}` : ""}`);
    changed++;
    if (DRY) continue;
    const [top] = await db.select({ version: schema.pageRevisions.version }).from(schema.pageRevisions)
      .where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: (top?.version ?? 0) + 1, title: rev.title, summary: rev.summary,
      seoTitle: rev.seoTitle, seoDescription: rev.seoDescription, blocks: rev.blocks,
      authorPersonSlug: rev.authorPersonSlug, reviewerPersonSlug: REVIEWER, reviewedAt: null,
      state: "published", reviewComment: NOTE, nextReviewAt: rev.nextReviewAt ?? new Date(),
    }).returning();
    await db.update(schema.pageRevisions).set({ state: "superseded" }).where(eq(schema.pageRevisions.id, rev.id));
    await db.update(schema.pages).set({ liveRevisionId: created.id, updatedAt: new Date() }).where(eq(schema.pages.id, page.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "content_tidy", entity: "page", entityId: page.id, detail: { path: page.path, note: NOTE, previousRevision: rev.version, previousReviewer: rev.reviewerPersonSlug } });
  }
  console.log(DRY ? `Dry run complete: ${changed} page(s) would change.` : `Done: ${changed} page(s) changed.`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
