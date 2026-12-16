import {
  pgTable, uuid, text, timestamp, integer, jsonb, boolean, pgEnum,
  uniqueIndex, index, doublePrecision, check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { Block } from "@/lib/blocks";

/* ---------- Public content (Neon) ---------- */

export const pageStatus = pgEnum("page_status", ["draft", "published", "held", "retired"]);
export const reviewState = pgEnum("review_state", [
  "draft", "in_review", "changes_requested", "approved", "published", "superseded",
]);
export const pageTemplate = pgEnum("page_template", [
  "home", "directory", "contact", "foundation", "policies", "condition", "overview",
  "therapy", "procedures", "service", "article", "safety_hold", "profile", "generic",
]);

export const pages = pgTable("pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  path: text("path").notNull(),
  template: pageTemplate("template").notNull(),
  locale: text("locale").notNull().default("en-IN"),
  status: pageStatus("status").notNull().default("draft"),
  liveRevisionId: uuid("live_revision_id"),
  navLabel: text("nav_label"),
  parentPath: text("parent_path"),
  sortOrder: integer("sort_order").notNull().default(0),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  originalPublishedAt: timestamp("original_published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("pages_path_uq").on(t.path),
  index("pages_status_idx").on(t.status),
  check("pages_path_format", sql`${t.path} ~ '^/([a-z0-9-]+(/[a-z0-9-]+)*)?$'`),
]);

export const pageRevisions = pgTable("page_revisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  pageId: uuid("page_id").notNull().references(() => pages.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull().default(""),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  blocks: jsonb("blocks").$type<Block[]>().notNull().default([]),
  authorPersonSlug: text("author_person_slug"),
  reviewerPersonSlug: text("reviewer_person_slug"),
  state: reviewState("state").notNull().default("draft"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  nextReviewAt: timestamp("next_review_at", { withTimezone: true }),
  reviewComment: text("review_comment"),
  createdBy: uuid("created_by"),
  approvedBy: uuid("approved_by"),
  /** Hash of reviewed fields at approval time; publish is refused if content changed after approval. */
  approvedHash: text("approved_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("page_revisions_page_version_uq").on(t.pageId, t.version),
  index("page_revisions_next_review_idx").on(t.nextReviewAt),
]);

export const pageTopics = pgTable("page_topics", {
  pageId: uuid("page_id").notNull().references(() => pages.id, { onDelete: "cascade" }),
  topic: text("topic").notNull(),
}, (t) => [uniqueIndex("page_topics_uq").on(t.pageId, t.topic), index("page_topics_topic_idx").on(t.topic)]);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull().default(0),
});

export const roleType = pgEnum("role_type", [
  "surgeon", "doctor", "orthotist", "technical", "operations",
]);

export const people = pgTable("people", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  roleType: roleType("role_type").notNull(),
  designation: text("designation").notNull(),
  organisation: text("organisation"),
  /** Only true when the person is a verified medical doctor. Drives Physician markup. */
  isPhysician: boolean("is_physician").notNull().default(false),
  qualifications: text("qualifications").array().notNull().default(sql`'{}'::text[]`),
  areasOfPractice: text("areas_of_practice").array().notNull().default(sql`'{}'::text[]`),
  languages: text("languages").array().notNull().default(sql`'{}'::text[]`),
  locations: text("locations").array().notNull().default(sql`'{}'::text[]`),
  bio: jsonb("bio").$type<Block[]>().notNull().default([]),
  portraitUrl: text("portrait_url"),
  portraitAlt: text("portrait_alt"),
  sameAs: text("same_as").array().notNull().default(sql`'{}'::text[]`),
  seoDescription: text("seo_description"),
  status: pageStatus("status").notNull().default("published"),
  sortOrder: integer("sort_order").notNull().default(0),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("people_slug_uq").on(t.slug)]);

export const venueKind = pgEnum("venue_kind", ["clinic", "hospital_partner"]);

export const venues = pgTable("venues", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull(),
  kind: venueKind("kind").notNull(),
  name: text("name").notNull(),
  streetAddress: text("street_address"),
  locality: text("locality").notNull(),
  region: text("region"),
  postalCode: text("postal_code"),
  country: text("country").notNull().default("IN"),
  phone: text("phone"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  /** e.g. [{ days: ["Mo","Tu"], opens: "09:00", closes: "17:00" }] in Asia/Kolkata. Null = unverified. */
  hours: jsonb("hours").$type<{ days: string[]; opens: string; closes: string }[] | null>(),
  mapUrl: text("map_url"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
}, (t) => [uniqueIndex("venues_slug_uq").on(t.slug)]);

export const visitMode = pgEnum("visit_mode", ["in_person", "video"]);

export const coverage = pgTable("coverage", {
  id: uuid("id").primaryKey().defaultRandom(),
  serviceSlug: text("service_slug").notNull(),
  city: text("city").notNull(),
  mode: visitMode("mode").notNull(),
  venueId: uuid("venue_id").references(() => venues.id),
  contactRoute: text("contact_route"),
  approved: boolean("approved").notNull().default(false),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  sortOrder: integer("sort_order").notNull().default(0),
}, (t) => [uniqueIndex("coverage_service_city_mode_uq").on(t.serviceSlug, t.city, t.mode)]);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  version: integer("version").notNull().default(1),
  updatedBy: uuid("updated_by"),
  reason: text("reason"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const settingsHistory = pgTable("settings_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull(),
  value: jsonb("value").notNull(),
  version: integer("version").notNull(),
  updatedBy: uuid("updated_by"),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const redirects = pgTable("redirects", {
  id: uuid("id").primaryKey().defaultRandom(),
  source: text("source").notNull(),
  target: text("target"),
  /** 301/308 permanent, 410 gone (target null). */
  statusCode: integer("status_code").notNull().default(308),
  reason: text("reason"),
  activeFrom: timestamp("active_from", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("redirects_source_uq").on(t.source),
  check("redirects_status", sql`${t.statusCode} in (301, 308, 410)`),
  check("redirects_no_loop", sql`${t.target} is null or ${t.target} <> ${t.source}`),
]);

/* ---------- Staff ---------- */

export const staffUsers = pgTable("staff_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  /** editor | reviewer | publisher | front_desk | admin */
  roles: text("roles").array().notNull().default(sql`'{}'::text[]`),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("staff_users_email_uq").on(t.email)]);

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id"),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  detail: jsonb("detail"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("audit_log_created_idx").on(t.createdAt)]);

/* ---------- Private intake ----------
 * PRD SEC-01/02: confidential intake belongs in a separately approved environment.
 * These tables are isolated so they can be moved to a different database by
 * pointing INTAKE_DATABASE_URL elsewhere. Contact fields are encrypted at rest.
 */

export const requestState = pgEnum("request_state", ["new", "assigned", "contacted", "confirmed", "closed"]);
export const visitPreference = pgEnum("visit_preference", ["in_person", "video", "help_me_choose"]);

export const consultationRequests = pgTable("consultation_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: text("reference").notNull(),
  idempotencyKey: text("idempotency_key").notNull(),
  payloadHash: text("payload_hash").notNull(),
  /**
   * Holds the BABY's name since Dec 2026 (Dr Vybhav: ask for the baby's name, not the parent's).
   * The column keeps its old name to avoid a production schema change; no requests existed before the switch.
   */
  guardianNameEnc: text("guardian_name_enc").notNull(),
  phoneEnc: text("phone_enc").notNull(),
  emailEnc: text("email_enc"),
  city: text("city").notNull(),
  cityIsListed: boolean("city_is_listed").notNull(),
  visitPreference: visitPreference("visit_preference").notNull(),
  noticeVersion: text("notice_version").notNull(),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
  state: requestState("state").notNull().default("new"),
  assigneeId: uuid("assignee_id"),
  confirmedFor: timestamp("confirmed_for", { withTimezone: true }),
  confirmedMode: visitMode("confirmed_mode"),
  confirmedBy: uuid("confirmed_by"),
  paymentState: text("payment_state").notNull().default("none"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletionDueAt: timestamp("deletion_due_at", { withTimezone: true }).notNull(),
}, (t) => [
  uniqueIndex("consultation_requests_reference_uq").on(t.reference),
  uniqueIndex("consultation_requests_idem_uq").on(t.idempotencyKey),
  index("consultation_requests_state_created_idx").on(t.state, t.createdAt),
]);

export const requestEvents = pgTable("request_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => consultationRequests.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  actorId: uuid("actor_id"),
  providerRef: text("provider_ref"),
  outcome: text("outcome"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("request_events_request_idx").on(t.requestId),
  uniqueIndex("request_events_provider_ref_uq").on(t.providerRef),
]);

export const notificationJobs = pgTable("notification_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => consultationRequests.id, { onDelete: "cascade" }),
  deliveryKey: text("delivery_key").notNull(),
  status: text("status").notNull().default("pending"), // pending | sent | failed | manual
  attempts: integer("attempts").notNull().default(0),
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastError: text("last_error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("notification_jobs_delivery_key_uq").on(t.deliveryKey),
  index("notification_jobs_due_idx").on(t.status, t.nextAttemptAt),
]);
