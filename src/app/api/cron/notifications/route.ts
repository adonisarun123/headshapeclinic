import { NextResponse, type NextRequest } from "next/server";
import { processDueNotifications } from "@/lib/notify";

/** Scheduled worker (see vercel.json schedules). Protected by CRON_SECRET. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const results = await processDueNotifications(25);
  return NextResponse.json({ processed: results.length, failed: results.filter((r) => !r.ok).length }, { headers: { "cache-control": "no-store" } });
}
