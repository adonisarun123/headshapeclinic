import "server-only";
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { intakeDb } from "@/db";
import { encrypt, newReference, sha256 } from "./crypto";
import type { ValidRequest } from "./intake-schema";

const RETENTION_DAYS = Number(process.env.INTAKE_RETENTION_DAYS || 365);

export type CreateResult =
  | { kind: "created"; reference: string; state: "new" }
  | { kind: "replayed"; reference: string; state: string }
  | { kind: "conflict" };

/** Stable hash of the submitted values so a retry with the same key can be recognised. */
export function payloadHash(v: ValidRequest) {
  return sha256(JSON.stringify([v.babyName, v.phoneE164, v.city, v.email, v.visitPreference, v.noticeVersion, v.preferences, v.concern]));
}

/**
 * REQ-01 / PRD POST /v1/requests: save the request, its first event and its notification job in a
 * single SQL statement so they commit together. A repeated Idempotency-Key with the same payload
 * returns the original reference; with a different payload it is a conflict.
 */
export async function createRequest(v: ValidRequest, idempotencyKey: string): Promise<CreateResult> {
  const id = randomUUID();
  const reference = newReference();
  const hash = payloadHash(v);
  const now = new Date();
  const deletionDue = new Date(now.getTime() + RETENTION_DAYS * 86400_000);
  // Reply preferences of families outside India, kept encrypted on a request event (no schema change needed).
  const prefsEnc = v.preferences ? encrypt(JSON.stringify(v.preferences)) : "";
  // The parent's description of the concern, also kept encrypted on a request event.
  const concernEnc = encrypt(v.concern);

  const inserted = await intakeDb.execute(sql`
    with r as (
      insert into consultation_requests
        (id, reference, idempotency_key, payload_hash, guardian_name_enc, phone_enc, email_enc, city, city_is_listed,
         visit_preference, notice_version, consent_at, deletion_due_at)
      values
        (${id}, ${reference}, ${idempotencyKey}, ${hash}, ${encrypt(v.babyName)}, ${encrypt(v.phoneE164)},
         ${encrypt(v.email)}, ${v.city}, ${v.cityIsListed}, ${v.visitPreference}, ${v.noticeVersion},
         ${now.toISOString()}, ${deletionDue.toISOString()})
      on conflict (idempotency_key) do nothing
      returning id, reference
    ), e as (
      insert into request_events (request_id, type, outcome)
      select id, 'created', 'saved' from r
    ), p as (
      insert into request_events (request_id, type, outcome)
      select id, 'contact_preferences', ${prefsEnc}::text from r where ${prefsEnc}::text <> ''
    ), c as (
      insert into request_events (request_id, type, outcome)
      select id, 'concern', ${concernEnc}::text from r
    ), j as (
      insert into notification_jobs (request_id, delivery_key)
      select id, 'new-request:' || id from r
    )
    select reference from r
  `);

  if (inserted.rows.length) return { kind: "created", reference, state: "new" };

  const existing = await intakeDb.execute(sql`
    select reference, payload_hash, state from consultation_requests where idempotency_key = ${idempotencyKey} limit 1
  `);
  const row = existing.rows[0] as { reference: string; payload_hash: string; state: string } | undefined;
  if (!row) throw new Error("Insert skipped but no existing request found");
  if (row.payload_hash !== hash) return { kind: "conflict" };
  return { kind: "replayed", reference: row.reference, state: row.state };
}

/** Fixed-window rate limit stored in Postgres. Returns seconds to wait, or 0 if allowed. */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<number> {
  const res = await intakeDb.execute(sql`
    insert into rate_limits (key, window_start, count) values (${key}, now(), 1)
    on conflict (key) do update set
      count = case when rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) then 1 else rate_limits.count + 1 end,
      window_start = case when rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) then now() else rate_limits.window_start end
    returning count, extract(epoch from (window_start + make_interval(secs => ${windowSeconds}) - now()))::int as retry_after
  `);
  const row = res.rows[0] as { count: number; retry_after: number };
  return row.count > limit ? Math.max(1, row.retry_after) : 0;
}
