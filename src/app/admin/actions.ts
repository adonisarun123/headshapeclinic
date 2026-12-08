"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq, sql } from "drizzle-orm";
import { db, intakeDb, schema } from "@/db";
import { audit, createSession, destroySession, getStaff, hasRole, requireStaff } from "@/lib/auth";
import { sha256, verifyPassword } from "@/lib/crypto";
import { rateLimit } from "@/lib/intake";
import { validateBlocks } from "@/lib/blocks";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/content";
import { revisionHash } from "@/lib/revision";

/* ---------------- Session ---------------- */

export async function login(_prev: { error: string }, fd: FormData): Promise<{ error: string }> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const generic = { error: "Email or password is incorrect." };
  if (!email || !password) return generic;
  if (await rateLimit(`login:${sha256(email).slice(0, 32)}`, 8, 900)) {
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  }
  const rows = await db.select().from(schema.staffUsers).where(eq(schema.staffUsers.email, email)).limit(1);
  const user = rows[0];
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    await audit(null, "login_failed", "staff_user", null, { emailHash: sha256(email).slice(0, 16) });
    return generic;
  }
  await createSession(user);
  await audit(user.id, "login", "staff_user", user.id);
  redirect("/admin");
}

export async function logout() {
  const staff = await getStaff();
  if (staff) await audit(staff.id, "logout", "staff_user", staff.id);
  await destroySession();
  redirect("/admin/login");
}

/* ---------------- Request queue (OPS-01) ---------------- */

const { consultationRequests: reqs, requestEvents } = schema;

async function loadRequest(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const rows = await intakeDb.select().from(reqs).where(eq(reqs.id, id)).limit(1);
  return rows[0] ?? null;
}

async function logEvent(requestId: string, actorId: string, type: string, outcome: string) {
  await intakeDb.insert(requestEvents).values({ requestId, actorId, type, outcome });
}

export async function assignToMe(fd: FormData) {
  const staff = await requireStaff("front_desk", "admin");
  const id = String(fd.get("id"));
  const r = await loadRequest(id);
  if (!r) return;
  await intakeDb.update(reqs).set({ assigneeId: staff.id, state: r.state === "new" ? "assigned" : r.state, updatedAt: new Date() }).where(eq(reqs.id, id));
  await logEvent(id, staff.id, "assigned", "assigned");
  revalidatePath(`/admin/requests/${id}`);
}

export async function markContacted(fd: FormData) {
  const staff = await requireStaff("front_desk", "admin");
  const id = String(fd.get("id"));
  const outcome = String(fd.get("outcome") ?? "reached").slice(0, 40);
  const r = await loadRequest(id);
  if (!r || r.state === "closed") return;
  await intakeDb.update(reqs).set({ state: outcome === "reached" ? "contacted" : r.state, assigneeId: r.assigneeId ?? staff.id, updatedAt: new Date() }).where(eq(reqs.id, id));
  await logEvent(id, staff.id, "contact_attempt", outcome);
  revalidatePath(`/admin/requests/${id}`);
}

export async function confirmRequest(_prev: { error: string }, fd: FormData): Promise<{ error: string }> {
  const staff = await requireStaff("front_desk", "admin");
  const id = String(fd.get("id"));
  const local = String(fd.get("when") ?? "");
  const mode = String(fd.get("mode") ?? "");
  const r = await loadRequest(id);
  if (!r) return { error: "Request not found." };
  // Confirmation requires an agreed date, time, timezone (IST), mode and staff member.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return { error: "Enter the agreed date and time." };
  if (mode !== "in_person" && mode !== "video") return { error: "Choose in person or video." };
  const when = new Date(`${local}:00+05:30`);
  if (Number.isNaN(when.getTime())) return { error: "Enter a valid date and time." };
  await intakeDb.update(reqs).set({ state: "confirmed", confirmedFor: when, confirmedMode: mode as "in_person" | "video", confirmedBy: staff.id, assigneeId: r.assigneeId ?? staff.id, updatedAt: new Date() }).where(eq(reqs.id, id));
  await logEvent(id, staff.id, "confirmed", `${mode}`);
  revalidatePath(`/admin/requests/${id}`);
  return { error: "" };
}

export async function closeRequest(fd: FormData) {
  const staff = await requireStaff("front_desk", "admin");
  const id = String(fd.get("id"));
  const reason = String(fd.get("reason") ?? "closed").slice(0, 40);
  const r = await loadRequest(id);
  if (!r) return;
  await intakeDb.update(reqs).set({ state: "closed", updatedAt: new Date() }).where(eq(reqs.id, id));
  await logEvent(id, staff.id, "closed", reason);
  revalidatePath(`/admin/requests/${id}`);
}

export async function setPaymentState(fd: FormData) {
  const staff = await requireStaff("front_desk", "admin");
  const id = String(fd.get("id"));
  const state = String(fd.get("paymentState"));
  if (!["none", "link_sent", "verified_by_staff", "refunded"].includes(state)) return;
  await intakeDb.update(reqs).set({ paymentState: state, updatedAt: new Date() }).where(eq(reqs.id, id));
  await logEvent(id, staff.id, "payment_state", state);
  revalidatePath(`/admin/requests/${id}`);
}

/* ---------------- Publishing workflow (CMS-02, AT-10) ---------------- */

const { pages, pageRevisions } = schema;

export async function createDraft(fd: FormData) {
  const staff = await requireStaff("editor", "admin");
  const pageId = String(fd.get("pageId"));
  const [latest] = await db.select().from(pageRevisions).where(eq(pageRevisions.pageId, pageId)).orderBy(desc(pageRevisions.version)).limit(1);
  if (!latest) return;
  if (latest.state === "draft" || latest.state === "changes_requested") redirect(`/admin/content/${pageId}`);
  const [page] = await db.select().from(pages).where(eq(pages.id, pageId));
  const base = page?.liveRevisionId ? (await db.select().from(pageRevisions).where(eq(pageRevisions.id, page.liveRevisionId)))[0] ?? latest : latest;
  await db.insert(pageRevisions).values({
    pageId, version: latest.version + 1, title: base.title, summary: base.summary, seoTitle: base.seoTitle, seoDescription: base.seoDescription,
    blocks: base.blocks, authorPersonSlug: base.authorPersonSlug, reviewerPersonSlug: base.reviewerPersonSlug, state: "draft", createdBy: staff.id,
  });
  await audit(staff.id, "draft_created", "page", pageId, { fromVersion: base.version });
  redirect(`/admin/content/${pageId}`);
}

export type SaveState = { error: string; errors: string[]; savedAt?: string };

export async function saveDraft(_prev: SaveState, fd: FormData): Promise<SaveState> {
  const staff = await requireStaff("editor", "admin");
  const revId = String(fd.get("revisionId"));
  const loadedAt = String(fd.get("loadedVersion"));
  const [rev] = await db.select().from(pageRevisions).where(eq(pageRevisions.id, revId));
  if (!rev) return { error: "Revision not found.", errors: [] };
  if (rev.state !== "draft" && rev.state !== "changes_requested") return { error: "This revision is locked. Create a new draft to make changes.", errors: [] };
  // CMS-02: warn if another editor saved a newer copy since this one was opened.
  if (loadedAt && rev.createdAt.toISOString() !== loadedAt && fd.get("force") !== "1") {
    return { error: "Another editor saved this draft after you opened it. Reload to see their changes, or save again to overwrite.", errors: [] };
  }
  let blocksRaw: unknown;
  try {
    blocksRaw = JSON.parse(String(fd.get("blocks") ?? "[]"));
  } catch {
    return { error: "The content could not be read.", errors: [] };
  }
  const { blocks, errors } = validateBlocks(blocksRaw);
  const title = String(fd.get("title") ?? "").trim();
  const summary = String(fd.get("summary") ?? "").trim();
  if (!title) errors.unshift("Add a page heading.");
  if (!summary) errors.unshift("Add a short summary that answers the parent's question.");
  if (errors.length) return { error: "Fix the problems below before saving.", errors };
  const now = new Date();
  await db.update(pageRevisions).set({
    title, summary,
    seoTitle: String(fd.get("seoTitle") ?? "").trim() || null,
    seoDescription: String(fd.get("seoDescription") ?? "").trim() || null,
    reviewerPersonSlug: String(fd.get("reviewerPersonSlug") ?? "").trim() || null,
    authorPersonSlug: String(fd.get("authorPersonSlug") ?? "").trim() || null,
    blocks, createdAt: now,
  }).where(eq(pageRevisions.id, revId));
  await audit(staff.id, "draft_saved", "page_revision", revId);
  revalidatePath(`/admin/content/${rev.pageId}`);
  return { error: "", errors: [], savedAt: now.toISOString() };
}

export async function submitForReview(fd: FormData) {
  const staff = await requireStaff("editor", "admin");
  const revId = String(fd.get("revisionId"));
  const [rev] = await db.select().from(pageRevisions).where(eq(pageRevisions.id, revId));
  if (!rev || (rev.state !== "draft" && rev.state !== "changes_requested")) return;
  await db.update(pageRevisions).set({ state: "in_review", reviewComment: null }).where(eq(pageRevisions.id, revId));
  await audit(staff.id, "submitted_for_review", "page_revision", revId);
  revalidatePath(`/admin/content/${rev.pageId}`);
}

export async function reviewDecision(fd: FormData) {
  const staff = await requireStaff("reviewer");
  const revId = String(fd.get("revisionId"));
  const decision = String(fd.get("decision"));
  const comment = String(fd.get("comment") ?? "").slice(0, 2000);
  const nextReview = String(fd.get("nextReview") ?? "");
  const [rev] = await db.select().from(pageRevisions).where(eq(pageRevisions.id, revId));
  if (!rev || rev.state !== "in_review") return;
  // A reviewer cannot approve their own medical changes.
  if (rev.createdBy === staff.id && decision === "approve") {
    await audit(staff.id, "self_approval_blocked", "page_revision", revId);
    return;
  }
  if (decision === "approve") {
    const next = /^\d{4}-\d{2}-\d{2}$/.test(nextReview) ? new Date(`${nextReview}T00:00:00+05:30`) : new Date(Date.now() + 365 * 86400_000);
    await db.update(pageRevisions).set({ state: "approved", reviewedAt: new Date(), approvedBy: staff.id, approvedHash: revisionHash(rev), nextReviewAt: next, reviewComment: comment || null }).where(eq(pageRevisions.id, revId));
    await audit(staff.id, "approved", "page_revision", revId);
  } else {
    await db.update(pageRevisions).set({ state: "changes_requested", reviewComment: comment || "Changes requested" }).where(eq(pageRevisions.id, revId));
    await audit(staff.id, "changes_requested", "page_revision", revId);
  }
  revalidatePath(`/admin/content/${rev.pageId}`);
}

export async function publishRevision(fd: FormData) {
  const staff = await requireStaff("publisher");
  const revId = String(fd.get("revisionId"));
  const reason = String(fd.get("reason") ?? "").slice(0, 500);
  if (fd.get("confirm") !== "yes") return;
  const [rev] = await db.select().from(pageRevisions).where(eq(pageRevisions.id, revId));
  if (!rev) return;
  // Stale approval cannot publish changed content (AT-10).
  const restorable = rev.state === "approved" || (rev.state === "superseded" && rev.approvedHash);
  if (!restorable || !rev.approvedHash || rev.approvedHash !== revisionHash(rev)) {
    await audit(staff.id, "publish_blocked", "page_revision", revId, { reason: "approval_missing_or_stale" });
    return;
  }
  const [page] = await db.select().from(pages).where(eq(pages.id, rev.pageId));
  if (!page) return;
  const now = new Date();
  await db.batch([
    db.update(pageRevisions).set({ state: "superseded" }).where(and(eq(pageRevisions.pageId, page.id), eq(pageRevisions.state, "published"))),
    db.update(pageRevisions).set({ state: "published" }).where(eq(pageRevisions.id, rev.id)),
    db.update(pages).set({ liveRevisionId: rev.id, status: page.status === "draft" ? "published" : page.status, publishedAt: now, updatedAt: now }).where(eq(pages.id, page.id)),
  ]);
  await audit(staff.id, rev.state === "superseded" ? "restored" : "published", "page", page.id, { revisionId: rev.id, version: rev.version, reason });
  // ARCH-01: invalidate the page and related listings.
  revalidatePath(page.path);
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/", "layout");
  revalidatePath(`/admin/content/${page.id}`);
}

export async function setPageStatus(fd: FormData) {
  const staff = await requireStaff("admin");
  const pageId = String(fd.get("pageId"));
  const status = String(fd.get("status"));
  if (!["published", "held", "retired"].includes(status)) return;
  const [page] = await db.select().from(pages).where(eq(pages.id, pageId));
  if (!page) return;
  await db.update(pages).set({ status: status as "published" | "held" | "retired", updatedAt: new Date() }).where(eq(pages.id, pageId));
  await audit(staff.id, "page_status", "page", pageId, { status });
  revalidatePath(page.path);
  revalidatePath("/", "layout");
  revalidatePath(`/admin/content/${pageId}`);
}

/* ---------------- Settings and coverage ---------------- */

async function writeSetting<K extends keyof SiteSettings>(key: K, value: SiteSettings[K], actorId: string, reason: string) {
  const [existing] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  const version = (existing?.version ?? 0) + 1;
  await db.batch([
    db.insert(schema.settings).values({ key, value, version, updatedBy: actorId, reason })
      .onConflictDoUpdate({ target: schema.settings.key, set: { value, version, updatedBy: actorId, reason, updatedAt: new Date() } }),
    db.insert(schema.settingsHistory).values({ key, value, version, updatedBy: actorId, reason }),
  ]);
  await audit(actorId, "setting_changed", "setting", key, { version, reason });
}

export type SettingsState = { error: string; ok?: boolean };

export async function saveVideoConsultation(_prev: SettingsState, fd: FormData): Promise<SettingsState> {
  const staff = await requireStaff("admin");
  const rupees = Number(String(fd.get("fee") ?? "").replace(/[^\d.]/g, ""));
  const paymentUrl = String(fd.get("paymentUrl") ?? "").trim();
  const reason = String(fd.get("reason") ?? "").trim();
  if (!reason) return { error: "Record why this is changing." };
  if (!Number.isFinite(rupees) || rupees <= 0 || rupees > 100000) return { error: "Enter the fee in rupees." };
  if (!/^https:\/\/(rzp\.io|razorpay\.me|pages\.razorpay\.com)\//.test(paymentUrl)) return { error: "Payment links must be Razorpay https links." };
  const current = (await db.select().from(schema.settings).where(eq(schema.settings.key, "videoConsultation")))[0]?.value as SiteSettings["videoConsultation"] | undefined;
  await writeSetting("videoConsultation", {
    ...(current ?? DEFAULT_SETTINGS.videoConsultation),
    feeMinor: Math.round(rupees * 100),
    paymentUrl,
    verified: fd.get("verified") === "on",
    description: String(fd.get("description") ?? "").trim() || DEFAULT_SETTINGS.videoConsultation.description,
  }, staff.id, reason);
  revalidatePath("/", "layout");
  return { error: "", ok: true };
}

export async function saveContact(_prev: SettingsState, fd: FormData): Promise<SettingsState> {
  const staff = await requireStaff("admin");
  const phoneE164 = String(fd.get("phoneE164") ?? "").trim();
  const phoneDisplay = String(fd.get("phoneDisplay") ?? "").trim();
  const whatsapp = String(fd.get("whatsapp") ?? "").replace(/\D/g, "");
  const reason = String(fd.get("reason") ?? "").trim();
  if (!reason) return { error: "Record why this is changing." };
  if (!/^\+\d{8,15}$/.test(phoneE164) || !phoneDisplay || whatsapp.length < 8) return { error: "Check the phone and WhatsApp numbers." };
  const current = (await db.select().from(schema.settings).where(eq(schema.settings.key, "contact")))[0]?.value as SiteSettings["contact"] | undefined;
  await writeSetting("contact", { ...(current ?? DEFAULT_SETTINGS.contact), phoneE164, phoneDisplay, whatsapp, verified: fd.get("verified") === "on" }, staff.id, reason);
  revalidatePath("/", "layout");
  return { error: "", ok: true };
}

export async function toggleCoverage(fd: FormData) {
  const staff = await requireStaff("admin", "publisher");
  const id = String(fd.get("id"));
  const approved = fd.get("approved") === "true";
  await db.update(schema.coverage).set({ approved, verifiedAt: approved ? new Date() : null }).where(eq(schema.coverage.id, id));
  await audit(staff.id, approved ? "coverage_approved" : "coverage_withdrawn", "coverage", id);
  revalidatePath("/", "layout");
}

export async function addCoverage(fd: FormData) {
  const staff = await requireStaff("admin");
  const service = String(fd.get("service") ?? "").trim();
  const city = String(fd.get("city") ?? "").trim();
  const mode = String(fd.get("mode") ?? "in_person") === "video" ? "video" : "in_person";
  if (!/^[a-z-]{3,40}$/.test(service) || city.length < 2) return;
  await db.insert(schema.coverage).values({ serviceSlug: service, city, mode, approved: false }).onConflictDoNothing();
  await audit(staff.id, "coverage_added", "coverage", null, { service, city, mode });
  revalidatePath("/admin/settings");
}

export async function touchStaffCheck() {
  // Used by pages to verify the current role set without changing anything.
  const staff = await getStaff();
  return staff ? { name: staff.name, roles: staff.roles, canFrontDesk: hasRole(staff, "front_desk", "admin") } : null;
}

export async function countOpenRequests() {
  await requireStaff("front_desk", "admin");
  const res = await intakeDb.execute(sql`select state, count(*)::int as n from consultation_requests group by state`);
  return res.rows as { state: string; n: number }[];
}
