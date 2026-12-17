/**
 * Content tidy-up for the designed profile layout and loosely formatted pages (Dec 2026).
 *
 *  - content/profile-bios.ts: each team bio regrouped into headings, highlight
 *    cards, lists and dated timelines. The previous bio is kept in the audit log.
 *  - content/page-tidy.ts: pages whose numbered or step text arrived as loose
 *    paragraphs get a NEW revision with lists and subheadings. The previous
 *    revision is kept as "superseded" and can be restored from the admin console.
 *
 * Re-running is safe: anything already applied is skipped. Run it only after
 * the code that renders profiles with ProfileBio is deployed.
 *
 *   npm run db:tidy-content -- --dry-run   # show what would change
 *   npm run db:tidy-content                # apply
 *   npm run db:tidy-content -- --people-only   # bios only
 */
import "dotenv/config";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";
import { BIO_EDITS } from "../content/profile-bios";
import { PAGE_TIDY } from "../content/page-tidy";

const DRY = process.argv.includes("--dry-run");
const NOTE = "Content tidy-up 2026-12-16";

/** Compare as Postgres jsonb stores it: object keys are reordered there, so sort them first. */
function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, canonical(x)]));
  }
  return v;
}
const same = (a: unknown, b: unknown) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

function check(label: string, blocks: Block[]) {
  const { errors } = validateBlocks(blocks);
  if (errors.length) throw new Error(`${label}: ${errors.join("; ")}`);
}

async function people() {
  console.log("People");
  for (const edit of BIO_EDITS) {
    check(edit.slug, edit.bio);
    const [person] = await db.select().from(schema.people).where(eq(schema.people.slug, edit.slug));
    if (!person) { console.log(`  ! ${edit.slug}: not found, skipped`); continue; }
    if (same(person.bio, edit.bio)) { console.log(`  = ${edit.slug}: already up to date`); continue; }
    console.log(`  ${DRY ? "~" : "+"} ${edit.slug}: ${person.bio.length} -> ${edit.bio.length} blocks`);
    if (DRY) continue;
    await db.update(schema.people).set({ bio: edit.bio, updatedAt: new Date() }).where(eq(schema.people.id, person.id));
    await db.insert(schema.auditLog).values({
      actorId: null, action: "content_tidy", entity: "person", entityId: person.id,
      detail: { slug: edit.slug, previousBio: person.bio },
    });
  }
}

async function pages() {
  console.log("Pages");
  for (const edit of PAGE_TIDY) {
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, edit.path));
    if (!page?.liveRevisionId) { console.log(`  ! ${edit.path}: no live revision, skipped`); continue; }
    const [rev] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    if (!rev) { console.log(`  ! ${edit.path}: live revision missing, skipped`); continue; }
    if (rev.reviewComment?.startsWith(NOTE)) { console.log(`  = ${edit.path}: already up to date`); continue; }
    const next = edit.apply(rev.blocks);
    check(edit.path, next);
    if (same(rev.blocks, next)) { console.log(`  = ${edit.path}: no change`); continue; }
    console.log(`  ${DRY ? "~" : "+"} ${edit.path}: new revision (${rev.blocks.length} -> ${next.length} blocks); ${edit.reason}`);
    if (DRY) continue;
    const [top] = await db.select({ version: schema.pageRevisions.version }).from(schema.pageRevisions)
      .where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: (top?.version ?? 0) + 1, title: rev.title, summary: rev.summary,
      seoTitle: rev.seoTitle, seoDescription: rev.seoDescription, blocks: next,
      authorPersonSlug: rev.authorPersonSlug, reviewerPersonSlug: rev.reviewerPersonSlug,
      state: "published", reviewComment: `${NOTE}: ${edit.reason}`, nextReviewAt: rev.nextReviewAt ?? new Date(),
    }).returning();
    await db.update(schema.pageRevisions).set({ state: "superseded" })
      .where(and(eq(schema.pageRevisions.id, rev.id), eq(schema.pageRevisions.pageId, page.id)));
    await db.update(schema.pages).set({ liveRevisionId: created.id, updatedAt: new Date() }).where(eq(schema.pages.id, page.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "content_tidy", entity: "page", entityId: page.id, detail: { path: edit.path, reason: edit.reason, previousRevision: rev.version } });
  }
}

async function main() {
  console.log(DRY ? `${NOTE} (dry run, nothing is written)` : NOTE);
  await people();
  // --people-only: bios alone (page tidy edits were applied on 16 Dec and those pages have changed since).
  if (!process.argv.includes("--people-only")) await pages();
  console.log(DRY ? "Dry run complete." : "Done. The live site refreshes within 5 minutes.");
}

main().catch((e) => { console.error(e); process.exit(1); });
