/**
 * Applies the expanded condition and Ear Well content (content/condition-expansion.ts)
 * as a NEW revision of each page. Each new revision is built from whatever revision
 * is live when the script runs, so earlier copy fixes are kept. Old revisions are
 * never changed or deleted.
 *
 *   npm run db:expand-conditions -- --dry-run [--out x.json]   # show what would change
 *   npm run db:expand-conditions                              # save "in review" (not live)
 *   npm run db:expand-conditions -- --publish                 # make the new content live now
 *   npm run db:expand-conditions -- --revert [--dry-run]      # put the pre-expansion content back live
 *   npm run db:expand-conditions -- --backup x.json           # export the live revisions of the 6 pages
 *
 * --revert copies the blocks of the revision each expansion was built from into a new
 * published revision, so it works even where the old revision was never approved in /admin.
 * Re-running any mode is safe: pages already in the wanted state are skipped.
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";
import { EXPANSIONS } from "../content/condition-expansion";

const arg = (name: string) => process.argv.includes(name);
const val = (name: string) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const DRY = arg("--dry-run");
const PUBLISH = arg("--publish");
const REVERT = arg("--revert");
const OUT = val("--out");
const BACKUP = val("--backup");
const NOTE = "Content expansion 2026-12-16";
const REVERT_NOTE = "Reverted content expansion";

type Rev = typeof schema.pageRevisions.$inferSelect;
type Page = typeof schema.pages.$inferSelect;

const words = (blocks: Block[]) => JSON.stringify(blocks).replace(/"(type|src|href|url|youtubeId|poster)":"[^"]*"/g, "").split(/\s+/).length;

async function load(path: string) {
  const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, path));
  if (!page) return null;
  const revs = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version));
  return { page, revs, live: revs.find((r) => r.id === page.liveRevisionId) ?? null };
}

/** Insert a new revision; when published, supersede the old live one and point the page at it. */
async function save(page: Page, revs: Rev[], base: Rev, blocks: Block[], comment: string, publish: boolean, detail: Record<string, unknown>) {
  const now = new Date();
  const [created] = await db.insert(schema.pageRevisions).values({
    pageId: page.id, version: revs[0].version + 1, title: base.title, summary: base.summary,
    seoTitle: base.seoTitle, seoDescription: base.seoDescription, blocks,
    authorPersonSlug: base.authorPersonSlug, reviewerPersonSlug: base.reviewerPersonSlug,
    state: publish ? "published" : "in_review", reviewComment: comment, nextReviewAt: base.nextReviewAt ?? now,
  }).returning();
  if (publish) {
    await db.update(schema.pageRevisions).set({ state: "superseded" })
      .where(and(eq(schema.pageRevisions.pageId, page.id), eq(schema.pageRevisions.state, "published"), eq(schema.pageRevisions.id, page.liveRevisionId!)));
    await db.update(schema.pages).set({ liveRevisionId: created.id, publishedAt: now, updatedAt: now }).where(eq(schema.pages.id, page.id));
  }
  await db.insert(schema.auditLog).values({ actorId: null, action: publish ? "content_expansion_published" : "content_expansion", entity: "page", entityId: page.id, detail: { ...detail, newRevision: created.version } });
  return created;
}

async function expand() {
  const preview: Record<string, Block[]> = {};
  for (const edit of EXPANSIONS) {
    const got = await load(edit.path);
    if (!got?.live) { console.log(`  ! ${edit.path}: no live revision, skipped`); continue; }
    const { page, revs, live } = got;
    if (live.reviewComment?.startsWith(NOTE)) { console.log(`  = ${edit.path}: expanded content is already live (v${live.version})`); continue; }
    if (live.reviewComment?.startsWith(REVERT_NOTE)) { console.log(`  ! ${edit.path}: was reverted on purpose; skipped`); continue; }
    const pending = revs.find((r) => r.reviewComment?.startsWith(NOTE) && r.state === "in_review");
    if (pending && !PUBLISH) { console.log(`  = ${edit.path}: already saved for review (v${pending.version})`); continue; }
    const other = revs.find((r) => r !== pending && ["draft", "in_review", "changes_requested", "approved"].includes(r.state));
    if (other) { console.log(`  ! ${edit.path}: v${other.version} is ${other.state}; skipped so it is not buried`); continue; }
    const next = edit.apply(live.blocks);
    const { errors } = validateBlocks(next);
    if (errors.length) throw new Error(`${edit.path}: ${errors.join("; ")}`);
    preview[edit.path] = next;
    const what = PUBLISH ? "published" : "in review";
    console.log(`  ${DRY ? "~" : "+"} ${edit.path}: v${revs[0].version + 1} ${what}, from live v${live.version} (${live.blocks.length} -> ${next.length} blocks, ~${words(live.blocks)} -> ~${words(next)} words)`);
    if (DRY) continue;
    const comment = PUBLISH
      ? `${NOTE} (based on v${live.version}): ${edit.reason}. Published at Arun's request before clinical review; v${live.version} holds the previous content.`
      : `${NOTE} (based on v${live.version}): ${edit.reason}. Every clinical statement cites a PubMed source; please check each one before approving.`;
    await save(page, revs, live, next, comment, PUBLISH, { path: edit.path, reason: edit.reason, basedOnRevision: live.version });
    if (pending) await db.update(schema.pageRevisions).set({ state: "superseded" }).where(eq(schema.pageRevisions.id, pending.id));
  }
  if (OUT) { writeFileSync(OUT, JSON.stringify(preview, null, 1)); console.log(`Wrote ${OUT}`); }
}

async function revert() {
  for (const edit of EXPANSIONS) {
    const got = await load(edit.path);
    if (!got?.live) { console.log(`  ! ${edit.path}: no live revision, skipped`); continue; }
    const { page, revs, live } = got;
    const m = live.reviewComment?.match(/^Content expansion 2026-12-16 \(based on v(\d+)\)/);
    if (!m) { console.log(`  = ${edit.path}: expanded content is not live (v${live.version}); nothing to revert`); continue; }
    const old = revs.find((r) => r.version === Number(m[1]));
    if (!old) throw new Error(`${edit.path}: v${m[1]} not found`);
    console.log(`  ${DRY ? "~" : "+"} ${edit.path}: v${revs[0].version + 1} published with the content of v${old.version}`);
    if (DRY) continue;
    await save(page, revs, old, old.blocks, `${REVERT_NOTE}: content of v${old.version} restored.`, true, { path: edit.path, restoredRevision: old.version });
  }
}

async function backup(file: string) {
  const out: Record<string, unknown> = {};
  for (const edit of EXPANSIONS) {
    const got = await load(edit.path);
    if (got?.live) out[edit.path] = { version: got.live.version, title: got.live.title, summary: got.live.summary, seoTitle: got.live.seoTitle, seoDescription: got.live.seoDescription, blocks: got.live.blocks };
  }
  writeFileSync(file, JSON.stringify({ exportedAt: new Date().toISOString(), pages: out }, null, 1));
  console.log(`Backed up the live revisions of ${Object.keys(out).length} pages to ${file}`);
}

async function main() {
  const host = (process.env.DATABASE_URL ?? "").match(/@([^/:]+)/)?.[1] ?? "unknown";
  const mode = BACKUP ? "backup" : REVERT ? "revert" : PUBLISH ? "publish" : "save for review";
  console.log(`${NOTE}: ${mode}${DRY ? " (dry run, nothing is written)" : ""}\nDatabase host: ${host}`);
  if (BACKUP) await backup(BACKUP);
  else if (REVERT) await revert();
  else await expand();
  console.log(DRY ? "Dry run complete." : "Done. The live site refreshes within 5 minutes.");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
