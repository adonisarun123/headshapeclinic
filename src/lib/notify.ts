import "server-only";
import { sql } from "drizzle-orm";
import { intakeDb } from "@/db";
import { decrypt } from "./crypto";
import { CONTACT_METHODS, VISIT_PREFERENCES, type ContactPreferences } from "./intake-schema";
import { SITE_URL, TIMEZONE } from "./site";

/** OPS-02 retry schedule: 1, 5 and 30 minutes, then flag for manual action. */
const RETRY_MINUTES = [1, 5, 30];

type Job = {
  id: string;
  request_id: string;
  attempts: number;
  reference: string;
  guardian_name_enc: string;
  phone_enc: string;
  email_enc: string | null;
  city: string;
  city_is_listed: boolean;
  visit_preference: string;
  created_at: string | Date;
  prefs_enc: string | null;
  concern_enc: string | null;
};

export type RequestDetails = {
  reference: string;
  babyName: string;
  phone: string;
  email: string;
  city: string;
  cityIsListed: boolean;
  visitPreference: string;
  createdAt: Date;
  adminUrl: string;
  preferences?: ContactPreferences | null;
  concern?: string;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Dr Vybhav (Dec 18): the staff email shows the full request like an enquiry, with the
 * sign-in link underneath, instead of only a link.
 */
export function formatRequestEmail(d: RequestDetails) {
  const mode = VISIT_PREFERENCES.find((v) => v.value === d.visitPreference)?.label ?? d.visitPreference;
  const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: TIMEZONE }).format(d.createdAt);
  const rows: [string, string][] = [
    ["Reference", d.reference],
    ["Baby's name", d.babyName],
    ["Mobile", d.phone],
    ["Email", d.email || "Not given"],
    ["City", d.cityIsListed ? d.city : `${d.city} (other city)`],
    ["How they'd like to be seen", mode],
    ["Concern", d.concern || "Not given"],
    ["Received", `${when} IST`],
  ];
  const p = d.preferences;
  if (p) {
    rows.splice(5, 0,
      ["Country", p.country],
      ["Reply by", CONTACT_METHODS.find((m) => m.value === p.contactMethod)?.label ?? p.contactMethod],
      ...(p.language ? [["Language", p.language] as [string, string]] : []),
      ...(p.callbackTime ? [["Best time to call", p.callbackTime] as [string, string]] : []),
      ...(p.timeZone ? [["Their time zone", p.timeZone] as [string, string]] : []),
    );
  }
  const subject = `New consultation request: ${d.babyName}, ${d.city} (${d.reference})`;
  const text = [
    "New consultation request from the website",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    `Open it in the staff queue: ${d.adminUrl}`,
  ].join("\n");
  const cell = "padding:6px 12px;border-bottom:1px solid #e5e5e5;vertical-align:top";
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1f1f1f">
<p style="font-size:17px;font-weight:bold;margin:0 0 12px">New consultation request from the website</p>
<table style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="${cell};color:#555">${esc(k)}</td><td style="${cell};font-weight:bold;white-space:pre-wrap">${k === "Mobile" ? `<a href="tel:${esc(v)}">${esc(v)}</a>` : k === "Email" && d.email ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : esc(v)}</td></tr>`)
    .join("")}</table>
<p style="margin:16px 0 0"><a href="${esc(d.adminUrl)}">Open it in the staff queue</a></p>
</div>`;
  return { subject, text, html };
}

/** Where staff emails go: NOTIFY_EMAIL_TO (comma-separated), else ADMIN_EMAIL. */
export function emailConfig(env: Record<string, string | undefined> = process.env) {
  const host = env.SMTP_HOST?.trim();
  const to = (env.NOTIFY_EMAIL_TO || env.ADMIN_EMAIL || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!host || !to.length) return null;
  const port = Number(env.SMTP_PORT || 587);
  const user = env.SMTP_USER?.trim();
  return {
    host,
    port,
    secure: port === 465,
    auth: user ? { user, pass: env.SMTP_PASS ?? "" } : undefined,
    from: env.FROM_EMAIL?.trim() || user || "",
    to,
  };
}

async function sendEmail(job: Job, adminUrl: string) {
  const cfg = emailConfig();
  if (!cfg) return false;
  const mail = formatRequestEmail({
    reference: job.reference,
    babyName: decrypt(job.guardian_name_enc),
    phone: decrypt(job.phone_enc),
    email: job.email_enc ? decrypt(job.email_enc) : "",
    city: job.city,
    cityIsListed: job.city_is_listed,
    visitPreference: job.visit_preference,
    createdAt: new Date(job.created_at),
    adminUrl,
    concern: job.concern_enc ? decrypt(job.concern_enc) : "",
    preferences: job.prefs_enc ? (JSON.parse(decrypt(job.prefs_enc)) as ContactPreferences) : null,
  });
  const nodemailer = await import("nodemailer");
  const transport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.auth,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  await transport.sendMail({ from: cfg.from, to: cfg.to, subject: mail.subject, text: mail.text, html: mail.html });
  return true;
}

async function postWebhook(job: Job, text: string) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  if (!url) return false;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "idempotency-key": `new-request:${job.request_id}` },
    body: JSON.stringify({ text, reference: job.reference }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Notification endpoint returned ${res.status}`);
  return true;
}

async function deliver(job: Job): Promise<void> {
  const adminUrl = `${SITE_URL}/admin/requests/${job.request_id}`;
  // The webhook stays opaque (reference + link); the staff email carries the full request.
  const text = `New consultation request ${job.reference}. Review it in the staff queue: ${adminUrl}`;
  const sentEmail = await sendEmail(job, adminUrl);
  const sentWebhook = await postWebhook(job, text);
  if (!sentEmail && !sentWebhook) {
    throw new Error("No notification channel configured (SMTP_HOST + NOTIFY_EMAIL_TO/ADMIN_EMAIL, or NOTIFY_WEBHOOK_URL)");
  }
}

/**
 * Claim due jobs with an atomic lock (FOR UPDATE SKIP LOCKED + lease) so two workers never
 * process the same job, then try to deliver each one.
 */
export async function processDueNotifications(limit = 10) {
  const claimed = await intakeDb.execute(sql`
    update notification_jobs j set locked_until = now() + interval '2 minutes'
    from consultation_requests r
    where j.id in (
      select id from notification_jobs
      where status = 'pending' and next_attempt_at <= now() and (locked_until is null or locked_until < now())
      order by next_attempt_at
      limit ${limit}
      for update skip locked
    ) and r.id = j.request_id
    returning j.id, j.request_id, j.attempts, r.reference, r.guardian_name_enc, r.phone_enc, r.email_enc,
      r.city, r.city_is_listed, r.visit_preference, r.created_at,
      (select e.outcome from request_events e where e.request_id = r.id and e.type = 'contact_preferences' limit 1) as prefs_enc,
      (select e.outcome from request_events e where e.request_id = r.id and e.type = 'concern' limit 1) as concern_enc
  `);
  const results: { id: string; ok: boolean }[] = [];
  for (const job of claimed.rows as Job[]) {
    try {
      await deliver(job);
      await intakeDb.execute(sql`update notification_jobs set status = 'sent', attempts = attempts + 1, locked_until = null, last_error = null where id = ${job.id}`);
      await intakeDb.execute(sql`insert into request_events (request_id, type, outcome) values (${job.request_id}, 'notification', 'sent')`);
      results.push({ id: job.id, ok: true });
    } catch (e) {
      const attempts = job.attempts + 1;
      const msg = e instanceof Error ? e.message.slice(0, 300) : "Unknown error";
      if (attempts > RETRY_MINUTES.length) {
        await intakeDb.execute(sql`update notification_jobs set status = 'manual', attempts = ${attempts}, locked_until = null, last_error = ${msg} where id = ${job.id}`);
        await intakeDb.execute(sql`insert into request_events (request_id, type, outcome) values (${job.request_id}, 'notification', 'needs_manual_action')`);
      } else {
        const next = RETRY_MINUTES[attempts - 1];
        await intakeDb.execute(sql`update notification_jobs set attempts = ${attempts}, locked_until = null, last_error = ${msg}, next_attempt_at = now() + make_interval(mins => ${next}) where id = ${job.id}`);
      }
      results.push({ id: job.id, ok: false });
    }
  }
  return results;
}
