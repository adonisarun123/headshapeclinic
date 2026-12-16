/**
 * Apply content/legacy-port.ts to the database: the sections, photos, videos and pages that the
 * first migration left out of the previous website.
 *
 * Each changed page gets a NEW revision (the previous one is kept as "superseded" and can be
 * restored from the admin console). People and the social links setting are updated in place,
 * with the setting change recorded in settings history. Re-running is safe: anything already
 * applied is skipped.
 *
 * Run this only after the code that renders the new block types (video, gallery, logos,
 * download, features) is deployed, or the live site will show pages it cannot render.
 *
 *   npm run db:sync-legacy -- --dry-run   # show what would change
 *   npm run db:sync-legacy                # apply
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { validateBlocks, type Block } from "../src/lib/blocks";
import { PAGE_CONFIG } from "../content/pages.config";
import { ARTICLE_COVERS, PAGE_EDITS, PERSON_EDITS, SETTING_EDITS } from "../content/legacy-port";
import { DEFAULT_SETTINGS } from "../src/lib/content";

const DRY = process.argv.includes("--dry-run");
const NOTE = "Legacy content port 2026-12-16";

const migrated = JSON.parse(readFileSync("content/migrated.json", "utf8")) as {
  pages: Record<string, { blocks: Block[] }>;
};

/** Same filter the seed applies: drop shop links and legacy calls to action. */
function cleanMigrated(blocks: Block[]): Block[] {
  return blocks.filter((b) => {
    if (b.type === "paragraph" && /rzp\.io|add to cart|buy now/i.test(b.text)) return false;
    if (b.type === "heading" && /^(brochure|book appointment here)$/i.test(b.text)) return false;
    if (b.type === "videos" && b.items.length === 0) return false;
    return true;
  });
}

/** Compare as Postgres jsonb stores it: object keys are reordered there, so sort them first. */
function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object" && !(v instanceof Date)) {
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, canonical(x)]));
  }
  return v;
}
const same = (a: unknown, b: unknown) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

async function currentRevision(page: typeof schema.pages.$inferSelect) {
  if (page.liveRevisionId) {
    const [r] = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.id, page.liveRevisionId));
    if (r) return r;
  }
  const [latest] = await db.select().from(schema.pageRevisions)
    .where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
  return latest ?? null;
}

type PagePatch = {
  title: string; summary: string; seoTitle: string | null; seoDescription: string | null; blocks: Block[];
  status: "published" | "held" | "draft" | "retired"; template: (typeof schema.pages.$inferSelect)["template"]; navLabel: string | null;
};

async function writePage(path: string, reason: string, build: (cur: PagePatch) => PagePatch) {
  const [page] = await db.select().from(schema.pages).where(eq(schema.pages.path, path));
  if (!page) { console.log(`  ! ${path}: page not found, skipped`); return; }
  const rev = await currentRevision(page);
  const cfg = PAGE_CONFIG.find((c) => c.path === path);
  const cur: PagePatch = {
    title: rev?.title ?? cfg?.h1 ?? path,
    summary: rev?.summary ?? cfg?.summary ?? "",
    seoTitle: rev?.seoTitle ?? cfg?.seoTitle ?? null,
    seoDescription: rev?.seoDescription ?? cfg?.seoDescription ?? null,
    blocks: page.liveRevisionId && rev ? rev.blocks : [],
    status: page.status, template: page.template, navLabel: page.navLabel,
  };
  const next = build(cur);
  const { errors } = validateBlocks(next.blocks);
  if (errors.length) throw new Error(`${path}: ${errors.join("; ")}`);

  const revChanged = !page.liveRevisionId || !same(
    [cur.title, cur.summary, cur.seoTitle, cur.seoDescription, cur.blocks],
    [next.title, next.summary, next.seoTitle, next.seoDescription, next.blocks],
  );
  const pageChanged = cur.status !== next.status || cur.template !== next.template || cur.navLabel !== next.navLabel;
  if (!revChanged && !pageChanged) { console.log(`  = ${path}: already up to date`); return; }
  console.log(`  ${DRY ? "~" : "+"} ${path}: ${revChanged ? `new revision (${cur.blocks.length} -> ${next.blocks.length} blocks)` : "page settings only"}; ${reason}`);
  if (DRY) return;

  const now = new Date();
  let liveRevisionId = page.liveRevisionId;
  if (revChanged) {
    const [top] = await db.select({ version: schema.pageRevisions.version }).from(schema.pageRevisions)
      .where(eq(schema.pageRevisions.pageId, page.id)).orderBy(desc(schema.pageRevisions.version)).limit(1);
    const max = top?.version ?? 0;
    const [created] = await db.insert(schema.pageRevisions).values({
      pageId: page.id, version: max + 1, title: next.title, summary: next.summary,
      seoTitle: next.seoTitle, seoDescription: next.seoDescription, blocks: next.blocks,
      authorPersonSlug: rev?.authorPersonSlug ?? null, reviewerPersonSlug: rev?.reviewerPersonSlug ?? null,
      state: "published", reviewComment: `${NOTE}: ${reason}`, nextReviewAt: rev?.nextReviewAt ?? now,
    }).returning();
    if (page.liveRevisionId) {
      await db.update(schema.pageRevisions).set({ state: "superseded" })
        .where(and(eq(schema.pageRevisions.id, page.liveRevisionId), eq(schema.pageRevisions.pageId, page.id)));
    }
    liveRevisionId = created.id;
  }
  await db.update(schema.pages).set({
    liveRevisionId, status: next.status, template: next.template, navLabel: next.navLabel,
    publishedAt: page.publishedAt ?? (next.status === "published" ? now : null), updatedAt: now,
  }).where(eq(schema.pages.id, page.id));
  await db.insert(schema.auditLog).values({ actorId: null, action: "legacy_content_port", entity: "page", entityId: page.id, detail: { path, reason } });
}

async function main() {
  console.log(DRY ? "Legacy content port (dry run, nothing is written)" : "Legacy content port");

  console.log("Pages");
  for (const edit of PAGE_EDITS) {
    const key = edit.path.replace(/^\//, "");
    const mig = cleanMigrated(migrated.pages[key]?.blocks ?? []);
    await writePage(edit.path, edit.reason, (cur) => ({
      title: edit.title ?? cur.title,
      summary: edit.summary ?? cur.summary,
      seoTitle: edit.seoTitle ?? cur.seoTitle,
      seoDescription: edit.seoDescription ?? cur.seoDescription,
      blocks: edit.blocks(cur.blocks, mig),
      status: edit.status ?? cur.status,
      template: edit.template ?? cur.template,
      navLabel: edit.navLabel ?? cur.navLabel,
    }));
  }

  console.log("Article cover photos");
  for (const [slug, cover] of Object.entries(ARTICLE_COVERS)) {
    await writePage(`/f/${slug}`, "Restore the article's featured photo.", (cur) => {
      const first = cur.blocks[0];
      const hasCover = first?.type === "image" && first.src === cover.src;
      return { ...cur, blocks: hasCover ? cur.blocks : [{ type: "image", src: cover.src, alt: cover.alt }, ...cur.blocks] };
    });
  }

  console.log("People");
  for (const edit of PERSON_EDITS) {
    const [person] = await db.select().from(schema.people).where(eq(schema.people.slug, edit.slug));
    if (!person) { console.log(`  ! ${edit.slug}: not found, skipped`); continue; }
    const changed = Object.entries(edit.set).filter(([k, v]) => !same(person[k as keyof typeof person], v)).map(([k]) => k);
    if (!changed.length) { console.log(`  = ${edit.slug}: already up to date`); continue; }
    if (edit.set.bio) {
      const { errors } = validateBlocks(edit.set.bio);
      if (errors.length) throw new Error(`${edit.slug} bio: ${errors.join("; ")}`);
    }
    console.log(`  ${DRY ? "~" : "+"} ${edit.slug}: ${changed.join(", ")}; ${edit.reason}`);
    if (DRY) continue;
    await db.update(schema.people).set({ ...edit.set, updatedAt: new Date() }).where(eq(schema.people.id, person.id));
    await db.insert(schema.auditLog).values({ actorId: null, action: "legacy_content_port", entity: "person", entityId: person.id, detail: { slug: edit.slug, fields: changed, reason: edit.reason } });
  }

  console.log("Settings");
  for (const edit of SETTING_EDITS) {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, edit.key));
    const current = row?.value ?? (DEFAULT_SETTINGS as Record<string, unknown>)[edit.key] ?? null;
    const value = Array.isArray(edit.set) ? edit.set : { ...(current as Record<string, unknown>), ...edit.set };
    if (same(current, value) && row) { console.log(`  = ${edit.key}: already up to date`); continue; }
    console.log(`  ${DRY ? "~" : "+"} ${edit.key}: ${edit.reason}`);
    if (DRY) continue;
    const version = (row?.version ?? 0) + 1;
    const reason = `${NOTE}: ${edit.reason}`;
    await db.insert(schema.settings).values({ key: edit.key, value, version, reason })
      .onConflictDoUpdate({ target: schema.settings.key, set: { value, version, reason, updatedAt: new Date() } });
    await db.insert(schema.settingsHistory).values({ key: edit.key, value, version, reason });
    await db.insert(schema.auditLog).values({ actorId: null, action: "setting_changed", entity: "setting", entityId: edit.key, detail: { version, reason } });
  }

  console.log(DRY ? "Dry run complete." : "Done. Pages refresh on the live site within 5 minutes.");
}

main().catch((e) => { console.error(e); process.exit(1); });
