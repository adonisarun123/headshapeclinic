/**
 * Seed the content database from the migration export.
 * Idempotent: existing pages, people and settings are left untouched unless
 * --force is passed, so staff edits are never overwritten by a re-run.
 *
 *   npm run db:seed            # insert anything missing
 *   npm run db:seed -- --force # replace migrated content (destructive for content tables only)
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { DEFAULT_SETTINGS } from "../src/lib/content";
import { hashPassword } from "../src/lib/crypto";
import { goneRoutes } from "../src/lib/legacy-routes";
import type { Block } from "../src/lib/blocks";
import { PAGE_CONFIG, ARTICLE_TOPIC_MAP } from "../content/pages.config";

const FORCE = process.argv.includes("--force");
const migrated = JSON.parse(readFileSync("content/migrated.json", "utf8")) as {
  pages: Record<string, { title: string | null; lead: string | null; blocks: Block[] }>;
  articles: Record<string, { title: string; publishedAt: string; categories: string[]; featuredImage: string | null; blocks: Block[] }>;
};
const people = JSON.parse(readFileSync("content/people.json", "utf8")) as (typeof schema.people.$inferInsert & { legacyTitle?: string })[];

const MIGRATION_NOTE = "Migrated from the legacy website on 2026-12-08. Awaiting clinical review before the reviewer line is shown.";

const PILLOW_BLOCKS: Block[] = [
  { type: "paragraph", text: "The clinic has paused sales of the head-shaping pillow through this website while it reviews safety evidence and its regulatory position." },
  { type: "paragraph", text: "If you are worried about a flat spot or the shape of your baby's head, a clinician can assess your baby and explain the options. [Learn about positional plagiocephaly](/positional-plagiocephaly) or [request a consultation](/contact-us)." },
  { type: "callout", text: "For safe sleep, place your baby on their back on a firm, flat surface without pillows or other soft objects, and ask your paediatrician if you have questions." },
];

function cleanBlocks(key: string, blocks: Block[]): Block[] {
  // Drop legacy calls to action and shop links; keep educational content.
  return blocks.filter((b) => {
    if (b.type === "paragraph" && /rzp\.io|add to cart|buy now/i.test(b.text)) return false;
    if (b.type === "heading" && /^(brochure|book appointment here)$/i.test(b.text)) return false;
    if (b.type === "videos" && b.items.length === 0) return false;
    return true;
  }).map((b) => {
    // The policies page is one long FAQ in the legacy builder; give each policy a stable heading instead.
    return b;
  });
}

function policiesBlocks(blocks: Block[]): Block[] {
  const faq = blocks.find((b) => b.type === "faq");
  if (!faq || faq.type !== "faq") return blocks;
  const out: Block[] = [{ type: "callout", text: "Effective date: to be confirmed by the clinic. These policies were migrated from the previous website and are under review." }];
  for (const item of faq.items) {
    out.push({ type: "heading", level: 2, text: item.q });
    for (const a of item.a) out.push(a);
  }
  return out;
}

async function upsertSetting(key: string, value: unknown) {
  const existing = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  if (existing.length && !FORCE) return;
  await db.insert(schema.settings).values({ key, value, reason: "Initial seed" })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, reason: "Re-seeded", updatedAt: new Date() } });
}

async function seedPage(opts: {
  path: string; template: (typeof schema.pages.$inferInsert)["template"]; status: "published" | "held" | "draft";
  navLabel?: string; parentPath?: string; sortOrder: number; originalPublishedAt?: Date;
  title: string; summary: string; seoTitle?: string; seoDescription?: string; blocks: Block[]; topics?: string[];
}) {
  const existing = await db.select().from(schema.pages).where(eq(schema.pages.path, opts.path));
  if (existing.length && !FORCE) return "skipped";
  if (existing.length) await db.delete(schema.pages).where(eq(schema.pages.path, opts.path));
  const now = new Date();
  const [page] = await db.insert(schema.pages).values({
    path: opts.path, template: opts.template, status: opts.status, navLabel: opts.navLabel ?? null,
    parentPath: opts.parentPath ?? null, sortOrder: opts.sortOrder, publishedAt: opts.status === "draft" ? null : now,
    originalPublishedAt: opts.originalPublishedAt ?? null,
  }).returning();
  const [rev] = await db.insert(schema.pageRevisions).values({
    pageId: page.id, version: 1, title: opts.title, summary: opts.summary, seoTitle: opts.seoTitle ?? null,
    seoDescription: opts.seoDescription ?? null, blocks: opts.blocks, state: opts.status === "draft" ? "draft" : "published",
    reviewComment: MIGRATION_NOTE, nextReviewAt: now, authorPersonSlug: opts.template === "article" ? null : null,
  }).returning();
  if (opts.status !== "draft") await db.update(schema.pages).set({ liveRevisionId: rev.id }).where(eq(schema.pages.id, page.id));
  for (const t of opts.topics ?? []) await db.insert(schema.pageTopics).values({ pageId: page.id, topic: t }).onConflictDoNothing();
  return "created";
}

async function main() {
  console.log(FORCE ? "Seeding (force)..." : "Seeding (insert missing only)...");

  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) if (v !== null) await upsertSetting(k, v);

  // Venues
  const venueRows: (typeof schema.venues.$inferInsert)[] = [
    { slug: "docube-koramangala", kind: "clinic", name: "The Head Shape Clinic at Docube Clinic", streetAddress: "Suite 7, Docube Clinic, 1st Cross Road, 3rd Block, Koramangala", locality: "Bengaluru", region: "Karnataka", postalCode: "560034", phone: "+919535581616", lat: 12.9250684, lng: 77.6278988, hours: [{ days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "11:00", closes: "19:00" }] },
    { slug: "aster-whitefield", kind: "hospital_partner", name: "Aster Whitefield Hospital", locality: "Bengaluru", region: "Karnataka" },
    { slug: "surya-mumbai", kind: "hospital_partner", name: "Surya Hospitals", locality: "Mumbai", region: "Maharashtra" },
  ];
  for (const v of venueRows) await db.insert(schema.venues).values(v).onConflictDoNothing();
  const venues = await db.select().from(schema.venues);
  const vid = (slug: string) => venues.find((v) => v.slug === slug)?.id ?? null;

  // Coverage. Seven cities appear in both the helmet-therapy banner and FAQ; Pune, Ahmedabad
  // and Lucknow appear only in the banner and stay unapproved until operations confirm them.
  const helmetCities = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Kochi", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Lucknow"];
  const pending = new Set(["Pune", "Ahmedabad", "Lucknow"]);
  const cov: (typeof schema.coverage.$inferInsert)[] = helmetCities.map((city, i) => ({
    serviceSlug: "helmet-therapy", city, mode: "in_person", approved: !pending.has(city),
    venueId: city === "Bengaluru" ? vid("docube-koramangala") : null, contactRoute: "phone", sortOrder: i,
  }));
  cov.push(
    { serviceSlug: "surgery", city: "Bengaluru", mode: "in_person", approved: true, venueId: vid("aster-whitefield"), sortOrder: 0 },
    { serviceSlug: "surgery", city: "Mumbai", mode: "in_person", approved: true, venueId: vid("surya-mumbai"), sortOrder: 1 },
    { serviceSlug: "ear-moulding", city: "Bengaluru", mode: "in_person", approved: true, venueId: vid("docube-koramangala"), sortOrder: 0 },
    { serviceSlug: "video-consultation", city: "India", mode: "video", approved: true, sortOrder: 0 },
  );
  for (const c of cov) await db.insert(schema.coverage).values(c).onConflictDoNothing();

  // People
  for (const p of people) {
    const { legacyTitle: _legacyTitle, ...row } = p;
    void _legacyTitle;
    const existing = await db.select().from(schema.people).where(eq(schema.people.slug, row.slug));
    if (existing.length && !FORCE) continue;
    await db.insert(schema.people).values(row).onConflictDoUpdate({ target: schema.people.slug, set: { ...row, updatedAt: new Date() } });
  }

  // Pages
  for (const cfg of PAGE_CONFIG) {
    const m = migrated.pages[cfg.legacyKey];
    let blocks: Block[] = m ? cleanBlocks(cfg.legacyKey, m.blocks) : [];
    if (cfg.template === "safety_hold") blocks = PILLOW_BLOCKS;
    if (cfg.template === "policies") blocks = policiesBlocks(blocks);
    if (m?.lead && cfg.template !== "safety_hold") blocks = [{ type: "heading", level: 2, text: m.lead }, ...blocks];
    const status = cfg.status ?? (blocks.length ? "published" : "draft");
    const r = await seedPage({
      path: cfg.path, template: cfg.template, status, navLabel: cfg.navLabel, parentPath: cfg.parentPath,
      sortOrder: cfg.sortOrder, title: cfg.h1, summary: cfg.summary, seoTitle: cfg.seoTitle, seoDescription: cfg.seoDescription,
      blocks, topics: cfg.topics,
    });
    console.log(`  page ${cfg.path}: ${r}${status === "draft" ? " (draft: legacy content not captured)" : ""}`);
  }

  // Articles
  for (const [slug, a] of Object.entries(migrated.articles)) {
    const blocks = a.blocks;
    const firstPara = blocks.find((b) => b.type === "paragraph");
    const summary = firstPara && firstPara.type === "paragraph" ? firstPara.text.slice(0, 280) : "";
    const r = await seedPage({
      path: `/f/${slug}`, template: "article", status: "published", sortOrder: 0,
      originalPublishedAt: new Date(a.publishedAt), title: a.title, summary,
      seoTitle: `${a.title} | The Head Shape Clinic`, seoDescription: summary.slice(0, 155), blocks,
      topics: ARTICLE_TOPIC_MAP[slug] ?? [],
    });
    console.log(`  article /f/${slug}: ${r}`);
  }

  // Redirect register (410s)
  for (const g of goneRoutes) {
    await db.insert(schema.redirects).values({ source: g.source, target: null, statusCode: 410, reason: g.reason }).onConflictDoNothing();
  }

  // First administrator
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    await db.insert(schema.staffUsers).values({
      email: email.toLowerCase(), name: process.env.ADMIN_NAME || "Administrator", passwordHash: hashPassword(password),
      roles: ["admin", "editor", "reviewer", "publisher", "front_desk"],
    }).onConflictDoNothing();
    console.log(`  admin user ${email}: ensured`);
  } else {
    console.log("  ADMIN_EMAIL / ADMIN_PASSWORD not set: no staff user created");
  }
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
