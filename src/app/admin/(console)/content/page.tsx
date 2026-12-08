import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth";

export default async function ContentList() {
  await requireStaff("editor", "reviewer", "publisher", "admin");
  const pages = await db.select().from(schema.pages).orderBy(asc(schema.pages.template), asc(schema.pages.path));
  const revs = await db
    .select({ pageId: schema.pageRevisions.pageId, state: schema.pageRevisions.state, version: schema.pageRevisions.version, title: schema.pageRevisions.title })
    .from(schema.pageRevisions)
    .orderBy(desc(schema.pageRevisions.version));
  const latest = new Map<string, (typeof revs)[number]>();
  for (const r of revs) if (!latest.has(r.pageId)) latest.set(r.pageId, r);
  return (
    <div>
      <h1 className="text-3xl">Content</h1>
      <p className="mt-2 text-muted">Medical pages go live only after a clinical reviewer approves the exact revision and a publisher publishes it.</p>
      <div className="mt-4 overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b"><tr><th className="p-3">Page</th><th className="p-3">Path</th><th className="p-3">Type</th><th className="p-3">Page status</th><th className="p-3">Latest revision</th></tr></thead>
          <tbody>
            {pages.map((p) => {
              const r = latest.get(p.id);
              return (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="p-3"><Link className="underline" href={`/admin/content/${p.id}`}>{r?.title ?? p.path}</Link></td>
                  <td className="p-3"><code>{p.path}</code></td>
                  <td className="p-3">{p.template}</td>
                  <td className="p-3">{p.status}</td>
                  <td className="p-3">{r ? `v${r.version} · ${r.state.replace("_", " ")}` : "none"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
