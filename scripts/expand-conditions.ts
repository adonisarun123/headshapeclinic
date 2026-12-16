/**
 * Saves the expanded condition and Ear Well content (content/condition-expansion.ts)
 * as a NEW revision of each page in the "in_review" state. Nothing changes on the
 * live site: the current published revision stays live until a clinician approves
 * the new revision in /admin/content and a publisher publishes it.
 *
 * Each new revision is built from whatever revision is live when the script runs,
 * so earlier copy fixes are kept. Re-running is safe: a page that already has a
 * revision from this script is skipped.
 *
 *   npm run db:expand-conditions -- --dry-run          # show what would change
 *   npm run db:expand-conditions -- --dry-run --out x  # also write the new blocks to x.json
 *   npm run db:expand-conditions                       # save the revisions for review
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";
import { EXPANSIONS } from "../content/condition-expansion";

const DRY = process.argv.includes("--dry-run");
const outAt = process.argv.indexOf("--out");
const OUT = outAt > 0 ? process.argv[outAt + 1] : null;
const NOTE = "Content expansion 2026-12-16";

const words = (blocks: Block[]) => JSON.stringify(blocks).replace(/"(type|src|href|url|youtubeId|poster)":"[^"]*"/g, "").split(/\s+/).length;

async function main() {
  const host = (process.env.DATABASE_URL ?? "").match(/@([^/:]+)/)?.[1] ?? "unknown";
  console.log(`${NOTE}${DRY ? " (dry run, nothing is written)" : ""}\nDatabase host: ${host}`);
  const preview: Record<string, Block[]> = {};
  for (const edit of EXPANSIONS) {
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, edit.path));
    if (!page?.liveRevisionId) { console.log(`  ! ${edit.path}: no live revision, skipped`); continue; }
    const revs = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version));
    if (revs.some((r) => r.reviewComment?.startsWith(NOTE))) { console.log(`  = ${edit.path}: already saved for review`); continue; }
    const pending = revs.find((r) => ["draft", "in_review", "changes_requested", "approved"].includes(r.state));
    if (pending) { console.log(`  ! ${edit.path}: v${pending.version} is already ${pending.state}; skipped so it is not buried`); continue; }
    const live = revs.find((r) => r.id === page.liveRevisionId)!;
    const next = edit.apply(live.blocks);
    const { errors } = validateBlocks(next);
    if (errors.length) throw new Error(`${edit.path}: ${errors.join("; ")}`);
    preview[edit.path] = next;
    console.log(`  ${DRY ? "~" : "+"} ${edit.path}: v${revs[0].version + 1} in review, from live v${live.version} (${live.blocks.length} -> ${next.length} blocks, ~${words(live.blocks)} -> ~${words(next)} words)`);
    if (DRY) continue;
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: revs[0].version + 1, title: live.title, summary: live.summary,
      seoTitle: live.seoTitle, seoDescription: live.seoDescription, blocks: next,
      authorPersonSlug: live.authorPersonSlug, reviewerPersonSlug: live.reviewerPersonSlug,
      state: "in_review",
      reviewComment: `${NOTE}: ${edit.reason}. Every clinical statement cites a PubMed source; please check each one before approving.`,
      nextReviewAt: live.nextReviewAt ?? new Date(),
    }).returning();
    await db.insert(schema.auditLog).values({
      actorId: null, action: "content_expansion", entity: "page_revision", entityId: created.id,
      detail: { path: edit.path, reason: edit.reason, basedOnRevision: live.version },
    });
  }
  if (OUT) { writeFileSync(OUT, JSON.stringify(preview, null, 1)); console.log(`Wrote ${OUT}`); }
  console.log(DRY ? "Dry run complete." : "Done. The new revisions wait for clinical review in /admin/content; the live pages are unchanged.");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
