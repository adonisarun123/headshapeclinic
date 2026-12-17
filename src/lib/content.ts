import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Block } from "./blocks";

const { pages, pageRevisions, pageTopics, people, coverage, venues, settings } = schema;

/* ---------------- Settings ---------------- */

export type SiteSettings = {
  contact: { phoneE164: string; phoneDisplay: string; whatsapp: string; whatsappGreeting: string; verified: boolean };
  videoConsultation: { feeMinor: number; currency: "INR"; paymentUrl: string; verified: boolean; description: string };
  generalPayment: { url: string; label: string; purpose: string; verified: boolean };
  notice: { version: string; path: string };
  responseWindow: string | null;
  social: { label: string; url: string }[];
  owner: { legalName: string; verified: boolean };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    phoneE164: "+919535581616",
    phoneDisplay: "+91 95355 81616",
    whatsapp: "919535581616",
    whatsappGreeting: "Hello, I would like to ask about a consultation.",
    verified: false,
  },
  videoConsultation: {
    feeMinor: 120000,
    currency: "INR",
    paymentUrl: "https://pages.razorpay.com/pl_QZCucjAc7Z6iQN/view",
    verified: true,
    description: "A video consultation with the clinical team. The clinic contacts you to agree a time.",
  },
  generalPayment: {
    url: "https://pages.razorpay.com/pl_QZCucjAc7Z6iQN/view",
    label: "Make a payment",
    purpose: "",
    verified: true,
  },
  notice: { version: "2026-12-08", path: "/policies#privacy-policy" },
  responseWindow: null,
  social: [
    { label: "Facebook", url: "https://www.facebook.com/theheadshapeclinic" },
    { label: "Instagram", url: "https://www.instagram.com/theheadshapeclinic" },
    { label: "YouTube", url: "https://www.youtube.com/@drvybhavderaje" },
  ],
  owner: { legalName: "Cranioalign LLP", verified: false },
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await db.select().from(settings);
    const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const r of rows) merged[r.key] = r.value;
    return merged as SiteSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export function formatFee(minor: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(minor / 100);
}

/* ---------------- Pages ---------------- */

export type PublishedPage = {
  id: string;
  path: string;
  template: (typeof pages.$inferSelect)["template"];
  status: (typeof pages.$inferSelect)["status"];
  parentPath: string | null;
  navLabel: string | null;
  publishedAt: Date | null;
  originalPublishedAt: Date | null;
  updatedAt: Date;
  revision: {
    id: string;
    version: number;
    title: string;
    summary: string;
    seoTitle: string | null;
    seoDescription: string | null;
    blocks: Block[];
    authorPersonSlug: string | null;
    reviewerPersonSlug: string | null;
    reviewedAt: Date | null;
    createdAt: Date;
  };
};

/** Public renderer reads only the live (published) revision. */
export const getPublishedPage = cache(async (path: string): Promise<PublishedPage | null> => {
  const rows = await db
    .select({ page: pages, rev: pageRevisions })
    .from(pages)
    .innerJoin(pageRevisions, eq(pageRevisions.id, pages.liveRevisionId))
    .where(and(eq(pages.path, path), inArray(pages.status, ["published", "held"])))
    .limit(1);
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.page.id,
    path: r.page.path,
    template: r.page.template,
    status: r.page.status,
    parentPath: r.page.parentPath,
    navLabel: r.page.navLabel,
    publishedAt: r.page.publishedAt,
    originalPublishedAt: r.page.originalPublishedAt,
    updatedAt: r.page.updatedAt,
    revision: {
      id: r.rev.id,
      version: r.rev.version,
      title: r.rev.title,
      summary: r.rev.summary,
      seoTitle: r.rev.seoTitle,
      seoDescription: r.rev.seoDescription,
      blocks: r.rev.blocks,
      authorPersonSlug: r.rev.authorPersonSlug,
      reviewerPersonSlug: r.rev.reviewerPersonSlug,
      reviewedAt: r.rev.reviewedAt,
      createdAt: r.rev.createdAt,
    },
  };
});

export async function listPublishedPages() {
  return db
    .select({ path: pages.path, template: pages.template, updatedAt: pages.updatedAt, status: pages.status, navLabel: pages.navLabel, parentPath: pages.parentPath, title: pageRevisions.title, summary: pageRevisions.summary })
    .from(pages)
    .innerJoin(pageRevisions, eq(pageRevisions.id, pages.liveRevisionId))
    .where(eq(pages.status, "published"))
    .orderBy(asc(pages.sortOrder), asc(pages.path));
}

export const ARTICLE_TOPICS: Record<string, string> = {
  "flat-head": "Flat Head",
  "helmet-therapy": "Helmet Therapy",
  craniosynostosis: "Craniosynostosis",
  "ear-shape": "Ear shape",
  "about-the-clinic": "About the clinic",
};

export async function listArticles(opts: { topic?: string; page?: number; perPage?: number } = {}) {
  const perPage = opts.perPage ?? 9;
  const page = Math.max(1, opts.page ?? 1);
  const topicLabel = opts.topic ? ARTICLE_TOPICS[opts.topic] : undefined;
  const where = and(
    eq(pages.template, "article"),
    eq(pages.status, "published"),
    topicLabel ? inArray(pages.id, db.select({ id: pageTopics.pageId }).from(pageTopics).where(eq(pageTopics.topic, opts.topic!))) : undefined,
  );
  const rows = await db
    .select({ path: pages.path, title: pageRevisions.title, summary: pageRevisions.summary, publishedAt: pages.originalPublishedAt, updatedAt: pages.updatedAt, blocks: pageRevisions.blocks })
    .from(pages)
    .innerJoin(pageRevisions, eq(pageRevisions.id, pages.liveRevisionId))
    .where(where)
    .orderBy(desc(pages.originalPublishedAt))
    .limit(perPage + 1)
    .offset((page - 1) * perPage);
  return { items: rows.slice(0, perPage), hasNext: rows.length > perPage, page };
}

export async function getArticleTopics(pageId: string): Promise<string[]> {
  const rows = await db.select({ topic: pageTopics.topic }).from(pageTopics).where(eq(pageTopics.pageId, pageId)).orderBy(asc(pageTopics.topic));
  return rows.map((r) => r.topic);
}

/* ---------------- People ---------------- */

export type Person = typeof people.$inferSelect;

/**
 * Team portraits re-cropped in Dec 2026 (Dr Vybhav: "black margins", "zoom to fit", uneven sizes).
 * Each file in public/images/team is the person's old-site photo on white, cropped 4:5 with the
 * head at the same size and height, so every portrait lines up. A portrait still pointing at the
 * old site's image host is swapped for its processed copy; one uploaded in the admin is kept.
 */
const PROCESSED_PORTRAITS = new Set([
  "chanchal-arun", "chanchal-bharti", "dr-dheeraj-masapu", "dr-dipesh-rao", "dr-sonal-jain-atluri",
  "dr-swaroop-gopal", "dr-vybhav-deraje", "hardik-sharma", "kuldeep-singh", "mini-krishnan",
  "pradeep-kumar", "sanjeev-kashyap", "vinita-lokhande", "wilson-s",
]);

export function portraitFor(p: Pick<Person, "slug" | "portraitUrl">): string | null {
  const legacy = !p.portraitUrl || p.portraitUrl.includes("img1.wsimg.com") || p.portraitUrl === `/images/team/${p.slug}.jpg`;
  return PROCESSED_PORTRAITS.has(p.slug) && legacy ? `/images/team/${p.slug}.jpg` : p.portraitUrl;
}

const withPortrait = (p: Person): Person => ({ ...p, portraitUrl: portraitFor(p) });

export const listPeople = cache(async () =>
  (await db.select().from(people).where(eq(people.status, "published")).orderBy(asc(people.sortOrder), asc(people.name))).map(withPortrait),
);

export const getPerson = cache(async (slug: string) => {
  const rows = await db.select().from(people).where(and(eq(people.slug, slug), eq(people.status, "published"))).limit(1);
  return rows[0] ? withPortrait(rows[0]) : null;
});

export const ROLE_GROUPS: { role: Person["roleType"]; label: string }[] = [
  { role: "surgeon", label: "Surgeons" },
  { role: "doctor", label: "Doctors" },
  { role: "orthotist", label: "Orthotists and Prosthetists" },
  { role: "technical", label: "Technical staff" },
  { role: "operations", label: "Operations" },
];

/* ---------------- Coverage and venues ---------------- */

export const getCoverage = cache(async (service: string) =>
  db
    .select({ city: coverage.city, mode: coverage.mode, venueName: venues.name, contactRoute: coverage.contactRoute })
    .from(coverage)
    .leftJoin(venues, eq(venues.id, coverage.venueId))
    .where(and(eq(coverage.serviceSlug, service), eq(coverage.approved, true), sql`(${coverage.expiresAt} is null or ${coverage.expiresAt} > now())`))
    .orderBy(asc(coverage.sortOrder), asc(coverage.city)),
);

/** Cities offered in the request form: any approved in-person coverage. */
export const getApprovedCities = cache(async () => {
  const rows = await db
    .selectDistinct({ city: coverage.city })
    .from(coverage)
    .where(and(eq(coverage.approved, true), eq(coverage.mode, "in_person")))
    .orderBy(asc(coverage.city));
  return rows.map((r) => r.city);
});

export const getVenues = cache(async () => db.select().from(venues).where(isNotNull(venues.name)).orderBy(asc(venues.kind), asc(venues.name)));

export const getClinicVenue = cache(async () => {
  const rows = await db.select().from(venues).where(eq(venues.kind, "clinic")).limit(1);
  return rows[0] ?? null;
});
