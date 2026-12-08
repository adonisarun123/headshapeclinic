import { after, NextResponse, type NextRequest } from "next/server";
import { createRequest, rateLimit } from "@/lib/intake";
import { fieldErrors, requestSchema } from "@/lib/intake-schema";
import { processDueNotifications } from "@/lib/notify";
import { sha256 } from "@/lib/crypto";
import { SITE_URL } from "@/lib/site";

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store", ...headers } });

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(SITE_URL).origin, req.nextUrl.origin, "https://theheadshapeclinic.com"]);
  return allowed.has(origin);
}

/**
 * Private intake: POST /api/v1/requests (PRD "POST /v1/requests").
 * 201 created · 200 replay of the same key · 409 key reused with a different payload ·
 * 422 invalid fields · 429 rate limited · 503 temporary outage. Personal values never reach logs.
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });

  const key = req.headers.get("idempotency-key") ?? "";
  if (!/^[A-Za-z0-9-]{16,100}$/.test(key)) return json(400, { error: "idempotency_key_required" });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "invalid_json" });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return json(422, { error: "invalid_fields", fields: fieldErrors(parsed.error) });
  if (parsed.data.honeypot) return json(201, { reference: "HSC-0000-0000", state: "new" }); // silently drop bots

  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
    const day = new Date().toISOString().slice(0, 10);
    const wait = await rateLimit(`req:${sha256(`${ip}:${day}`).slice(0, 32)}`, 8, 3600);
    if (wait) return json(429, { error: "rate_limited" }, { "retry-after": String(wait) });

    const result = await createRequest(parsed.data, key);
    if (result.kind === "conflict") return json(409, { error: "idempotency_conflict" });

    if (result.kind === "created") {
      // Deliver the staff notification after the response; failures are retried by the scheduled worker.
      after(async () => {
        try { await processDueNotifications(5); } catch { console.error("notification worker failed"); }
      });
    }
    return json(result.kind === "created" ? 201 : 200, { reference: result.reference, state: result.state });
  } catch (e) {
    console.error("intake_write_failed", e instanceof Error ? e.name : "unknown");
    return json(503, { error: "temporarily_unavailable" }, { "retry-after": "5" });
  }
}
