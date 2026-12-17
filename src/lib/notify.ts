import "server-only";
import { sql } from "drizzle-orm";
import { intakeDb } from "@/db";
import { SITE_URL } from "./site";

/** OPS-02 retry schedule: 1, 5 and 30 minutes, then flag for manual action. */
const RETRY_MINUTES = [1, 5, 30];

type Job = { id: string; request_id: string; attempts: number; reference: string };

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

async function sendEmail(job: Job, text: string) {
  const cfg = emailConfig();
  if (!cfg) return false;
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
  await transport.sendMail({
    from: cfg.from,
    to: cfg.to,
    subject: `New consultation request ${job.reference}`,
    text: `${text}\n\nFor privacy, the family's details are only shown after you sign in.`,
  });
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
  // Opaque reference and sign-in link only: never personal or medical details.
  const text = `New consultation request ${job.reference}. Review it in the staff queue: ${SITE_URL}/admin/requests/${job.request_id}`;
  const sentEmail = await sendEmail(job, text);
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
    returning j.id, j.request_id, j.attempts, r.reference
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
