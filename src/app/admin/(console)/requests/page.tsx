import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { intakeDb, schema } from "@/db";
import { requireStaff } from "@/lib/auth";

const STATES = ["new", "assigned", "contacted", "confirmed", "closed"] as const;

export default async function RequestsPage({ searchParams }: PageProps<"/admin/requests">) {
  await requireStaff("front_desk", "admin");
  const sp = await searchParams;
  const state = STATES.find((s) => s === sp.state);
  const r = schema.consultationRequests;
  const rows = await intakeDb
    .select({ id: r.id, reference: r.reference, city: r.city, cityIsListed: r.cityIsListed, pref: r.visitPreference, state: r.state, createdAt: r.createdAt, confirmedFor: r.confirmedFor })
    .from(r)
    .where(state ? eq(r.state, state) : undefined)
    .orderBy(desc(r.createdAt))
    .limit(200);
  return (
    <div>
      <h1 className="text-3xl">Consultation requests</h1>
      <p className="mt-2 text-muted">Names and phone numbers appear only on the request page. Every view is logged.</p>
      <nav aria-label="Filter by state" className="mt-4 flex flex-wrap gap-3 text-sm">
        <Link href="/admin/requests" aria-current={!state ? "page" : undefined} className="underline">All</Link>
        {STATES.map((s) => <Link key={s} href={`/admin/requests?state=${s}`} aria-current={state === s ? "page" : undefined} className="underline">{s}</Link>)}
      </nav>
      <div className="mt-4 overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b"><tr><th className="p-3">Reference</th><th className="p-3">Received</th><th className="p-3">City</th><th className="p-3">Preference</th><th className="p-3">State</th></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id} className="border-b last:border-0">
                <td className="p-3"><Link className="underline" href={`/admin/requests/${x.id}`}>{x.reference}</Link></td>
                <td className="p-3">{x.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                <td className="p-3">{x.city}{x.cityIsListed ? "" : " (not listed)"}</td>
                <td className="p-3">{x.pref.replace(/_/g, " ")}</td>
                <td className="p-3">{x.state}{x.confirmedFor ? ` · ${x.confirmedFor.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}` : ""}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-3 text-muted">No requests.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
