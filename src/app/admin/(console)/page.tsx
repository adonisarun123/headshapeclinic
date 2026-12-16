import Link from "next/link";
import { and, asc, eq, isNotNull, lt, sql } from "drizzle-orm";
import { db, intakeDb, schema } from "@/db";
import { hasRole, requireStaff } from "@/lib/auth";

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const canRequests = hasRole(staff, "front_desk", "admin");
  const counts = canRequests
    ? ((await intakeDb.execute(sql`select state, count(*)::int as n from consultation_requests group by state`)).rows as { state: string; n: number }[])
    : [];
  const manual = canRequests
    ? ((await intakeDb.execute(sql`select count(*)::int as n from notification_jobs where status = 'manual'`)).rows[0] as { n: number }).n
    : 0;
  const inReview = await db.select({ id: schema.pageRevisions.pageId, title: schema.pageRevisions.title })
    .from(schema.pageRevisions).where(eq(schema.pageRevisions.state, "in_review")).limit(20);
  const dueReview = await db.select({ id: schema.pageRevisions.pageId, title: schema.pageRevisions.title, due: schema.pageRevisions.nextReviewAt })
    .from(schema.pageRevisions)
    .where(and(eq(schema.pageRevisions.state, "published"), isNotNull(schema.pageRevisions.nextReviewAt), lt(schema.pageRevisions.nextReviewAt, sql`now() + interval '30 days'`)))
    .orderBy(asc(schema.pageRevisions.nextReviewAt)).limit(20);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl">Overview</h1>
      {sp.denied && <p role="alert" className="rounded border border-red-300 bg-red-50 p-3">Your role does not allow that page.</p>}
      {canRequests && (
        <section aria-labelledby="req-h" className="rounded-lg bg-white p-5 shadow-sm">
          <h2 id="req-h" className="text-xl">Consultation requests</h2>
          <ul className="mt-3 flex flex-wrap gap-4">
            {["new", "assigned", "contacted", "confirmed", "closed"].map((s) => (
              <li key={s}><Link className="underline" href={`/admin/requests?state=${s}`}>{s}: {counts.find((c) => c.state === s)?.n ?? 0}</Link></li>
            ))}
          </ul>
          {manual > 0 && <p className="mt-3 font-semibold text-red-800">{manual} notification(s) failed and need manual follow-up.</p>}
        </section>
      )}
      <section aria-labelledby="rev-h" className="rounded-lg bg-white p-5 shadow-sm">
        <h2 id="rev-h" className="text-xl">Waiting for clinical review</h2>
        {inReview.length ? (
          <ul className="mt-3 list-disc pl-5">{inReview.map((r) => <li key={r.id}><Link className="underline" href={`/admin/content/${r.id}`}>{r.title}</Link></li>)}</ul>
        ) : <p className="mt-2 text-muted">Nothing is waiting.</p>}
      </section>
      <section aria-labelledby="due-h" className="rounded-lg bg-white p-5 shadow-sm">
        <h2 id="due-h" className="text-xl">Review dates due in 30 days</h2>
        {dueReview.length ? (
          <ul className="mt-3 list-disc pl-5">{dueReview.map((r) => <li key={r.id}><Link className="underline" href={`/admin/content/${r.id}`}>{r.title}</Link> · {r.due?.toLocaleDateString("en-IN")}</li>)}</ul>
        ) : <p className="mt-2 text-muted">No published page is due for review.</p>}
      </section>
    </div>
  );
}
