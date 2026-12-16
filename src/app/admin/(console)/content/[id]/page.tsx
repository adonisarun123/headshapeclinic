import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { hasRole, requireStaff } from "@/lib/auth";
import { revisionHash } from "@/lib/revision";
import { createDraft, publishRevision, reviewDecision, setPageStatus, submitForReview } from "../../../actions";
import { BlockEditor } from "./BlockEditor";

const fmt = (d: Date | null) => (d ? d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "");

export default async function ContentDetail({ params }: PageProps<"/admin/content/[id]">) {
  const staff = await requireStaff("editor", "reviewer", "publisher", "admin");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [page] = await db.select().from(schema.pages).where(eq(schema.pages.id, id));
  if (!page) notFound();
  const revs = await db.select().from(schema.pageRevisions).where(eq(schema.pageRevisions.pageId, id)).orderBy(desc(schema.pageRevisions.version));
  const people = await db.select({ slug: schema.people.slug, name: schema.people.name }).from(schema.people).orderBy(asc(schema.people.sortOrder));
  const actorIds = [...new Set(revs.flatMap((r) => [r.createdBy, r.approvedBy]).filter((x): x is string => !!x))];
  const actors = actorIds.length ? await db.select({ id: schema.staffUsers.id, name: schema.staffUsers.name }).from(schema.staffUsers).where(inArray(schema.staffUsers.id, actorIds)) : [];
  const who = (x: string | null) => actors.find((a) => a.id === x)?.name ?? (x ? "Staff" : "Migration");

  const latest = revs[0];
  const editable = latest && (latest.state === "draft" || latest.state === "changes_requested");
  const canEdit = hasRole(staff, "editor", "admin");
  const canReview = hasRole(staff, "reviewer");
  const canPublish = hasRole(staff, "publisher");

  return (
    <div className="space-y-6">
      <p><Link href="/admin/content" className="underline">← All content</Link></p>
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-3xl">{latest?.title ?? page.path}</h1>
        <a href={page.path} target="_blank" rel="noopener" className="underline">View live page</a>
      </div>
      <p className="text-muted">Path <code>{page.path}</code> · {page.template} · page status <strong>{page.status}</strong>{page.liveRevisionId ? ` · live: v${revs.find((r) => r.id === page.liveRevisionId)?.version}` : " · nothing live"}</p>

      {hasRole(staff, "admin") && (
        <form action={setPageStatus} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="pageId" value={page.id} />
          <div>
            <label htmlFor="status" className="field-label">Page status</label>
            <select id="status" name="status" defaultValue={page.status} className="field-input">
              <option value="published">Published</option>
              <option value="held">Held (shown with safety notice, not indexed)</option>
              <option value="retired">Retired (removed)</option>
            </select>
          </div>
          <button className="btn btn-outline">Change status</button>
        </form>
      )}

      {latest && (
        <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="wf-h">
          <h2 id="wf-h" className="text-xl">Revision v{latest.version}: {latest.state.replace("_", " ")}</h2>
          {latest.reviewComment && <p className="mt-2 rounded bg-amber-50 p-3"><strong>Reviewer note:</strong> {latest.reviewComment}</p>}
          <div className="mt-3 flex flex-wrap gap-3">
            {!editable && canEdit && (
              <form action={createDraft}><input type="hidden" name="pageId" value={page.id} /><button className="btn btn-outline">Start a new draft</button></form>
            )}
            {editable && canEdit && (
              <form action={submitForReview}><input type="hidden" name="revisionId" value={latest.id} /><button className="btn btn-outline">Submit for clinical review</button></form>
            )}
          </div>

          {latest.state === "in_review" && canReview && (
            latest.createdBy === staff.id ? (
              <p className="mt-3 text-muted">You wrote this revision, so another reviewer must approve it.</p>
            ) : (
              <form action={reviewDecision} className="mt-4 space-y-3">
                <input type="hidden" name="revisionId" value={latest.id} />
                <div><label htmlFor="comment" className="field-label">Comment</label><textarea id="comment" name="comment" rows={3} className="field-input" /></div>
                <div><label htmlFor="nextReview" className="field-label">Next review date</label><input id="nextReview" name="nextReview" type="date" className="field-input w-auto" /></div>
                <div className="flex gap-3">
                  <button name="decision" value="approve" className="btn btn-dark">Approve this revision</button>
                  <button name="decision" value="changes" className="btn btn-outline">Request changes</button>
                </div>
              </form>
            )
          )}

          {latest.state === "approved" && canPublish && (
            latest.approvedHash === revisionHash(latest) ? (
              <form action={publishRevision} className="mt-4 space-y-3">
                <input type="hidden" name="revisionId" value={latest.id} />
                <div><label htmlFor="reason" className="field-label">Publishing note</label><input id="reason" name="reason" className="field-input" /></div>
                <label className="block"><input type="checkbox" name="confirm" value="yes" required /> I have checked the preview below and want this revision live.</label>
                <button className="btn btn-dark">Publish v{latest.version}</button>
              </form>
            ) : <p className="mt-3 font-semibold text-red-800">The approved content has changed. It must be reviewed again.</p>
          )}
        </section>
      )}

      {latest && editable && canEdit && (
        <section className="rounded-lg bg-[#fbfaf7] p-5 shadow-sm" aria-labelledby="ed-h">
          <h2 id="ed-h" className="mb-4 text-xl">Edit draft</h2>
          <BlockEditor
            people={people}
            draft={{
              revisionId: latest.id,
              loadedVersion: latest.createdAt.toISOString(),
              title: latest.title,
              summary: latest.summary,
              seoTitle: latest.seoTitle ?? "",
              seoDescription: latest.seoDescription ?? "",
              authorPersonSlug: latest.authorPersonSlug ?? "",
              reviewerPersonSlug: latest.reviewerPersonSlug ?? "",
              blocks: latest.blocks,
            }}
          />
        </section>
      )}

      <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="hist-h">
        <h2 id="hist-h" className="text-xl">Revision history</h2>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="border-b"><tr><th className="p-2">Version</th><th className="p-2">State</th><th className="p-2">Written by</th><th className="p-2">Approved by</th><th className="p-2">Reviewed</th><th className="p-2"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {revs.map((r) => (
              <tr key={r.id} className="border-b last:border-0">
                <td className="p-2">v{r.version}{r.id === page.liveRevisionId ? " (live)" : ""}</td>
                <td className="p-2">{r.state.replace("_", " ")}</td>
                <td className="p-2">{who(r.createdBy)}</td>
                <td className="p-2">{r.approvedBy ? who(r.approvedBy) : ""}</td>
                <td className="p-2">{fmt(r.reviewedAt)}</td>
                <td className="p-2">
                  {canPublish && r.state === "superseded" && r.approvedHash && r.approvedHash === revisionHash(r) && (
                    <form action={publishRevision}>
                      <input type="hidden" name="revisionId" value={r.id} />
                      <input type="hidden" name="confirm" value="yes" />
                      <input type="hidden" name="reason" value="restore" />
                      <button className="underline">Restore</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
