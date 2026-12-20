import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db, intakeDb, schema } from "@/db";
import { audit, requireStaff } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import type { ContactPreferences } from "@/lib/intake-schema";
import { assignToMe, closeRequest, markContacted, setPaymentState } from "../../../actions";
import { ConfirmForm } from "./ConfirmForm";

const fmt = (d: Date | null) => (d ? d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "");

function safeDecrypt(v: string | null) {
  if (!v) return "";
  try { return decrypt(v); } catch { return "(could not decrypt)"; }
}

export default async function RequestDetail({ params }: PageProps<"/admin/requests/[id]">) {
  const staff = await requireStaff("front_desk", "admin");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const r = schema.consultationRequests;
  const [req] = await intakeDb.select().from(r).where(eq(r.id, id)).limit(1);
  if (!req) notFound();
  await audit(staff.id, "request_viewed", "consultation_request", id);
  const events = await intakeDb.select().from(schema.requestEvents).where(eq(schema.requestEvents.requestId, id)).orderBy(asc(schema.requestEvents.createdAt));
  const actorIds = [...new Set([req.assigneeId, req.confirmedBy, ...events.map((e) => e.actorId)].filter((x): x is string => !!x))];
  const actors = actorIds.length ? await db.select({ id: schema.staffUsers.id, name: schema.staffUsers.name }).from(schema.staffUsers).where(inArray(schema.staffUsers.id, actorIds)) : [];
  const who = (x: string | null) => actors.find((a) => a.id === x)?.name ?? (x ? "Staff" : "System");
  const phone = safeDecrypt(req.phoneEnc);
  const closed = req.state === "closed";
  // Families outside India: reply preferences are stored encrypted on a "contact_preferences" event (intake.ts).
  const concernEvent = events.find((e) => e.type === "concern" && e.outcome);
  const prefsEvent = events.find((e) => e.type === "contact_preferences" && e.outcome);
  let prefs: Partial<ContactPreferences> | null = null;
  if (prefsEvent) { try { prefs = JSON.parse(decrypt(prefsEvent.outcome!)); } catch { prefs = null; } }

  return (
    <div className="space-y-6">
      <p><Link href="/admin/requests" className="underline">← All requests</Link></p>
      <h1 className="text-3xl">Request {req.reference}</h1>
      <dl className="grid gap-x-6 gap-y-2 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-[12rem_1fr]">
        <dt className="font-semibold">State</dt><dd>{req.state}{req.confirmedFor ? ` · ${fmt(req.confirmedFor)} · ${req.confirmedMode?.replace("_", " ")} · by ${who(req.confirmedBy)}` : ""}</dd>
        {/* guardian_name_enc holds the baby's name (see schema.ts). */}
        <dt className="font-semibold">Baby&apos;s name</dt><dd>{safeDecrypt(req.guardianNameEnc)}</dd>
        <dt className="font-semibold">Phone</dt><dd><a className="underline" href={`tel:${phone}`}>{phone}</a> · <a className="underline" href={`https://wa.me/${phone.replace(/\D/g, "")}`} rel="noopener noreferrer" target="_blank">WhatsApp</a></dd>
        <dt className="font-semibold">Email</dt><dd>{safeDecrypt(req.emailEnc) || "Not given"}</dd>
        <dt className="font-semibold">City</dt><dd>{req.city}{req.cityIsListed ? "" : " (not on the approved list)"}</dd>
        {prefs && (
          <>
            <dt className="font-semibold">Outside India</dt>
            <dd>
              Country: {prefs.country || "not given"} · Reply by: {prefs.contactMethod ?? "not given"}
              {prefs.language ? ` · Language: ${prefs.language}` : ""}
              {prefs.callbackTime ? ` · Best time (their local time): ${prefs.callbackTime}` : ""}
              {prefs.timeZone ? ` · Time zone: ${prefs.timeZone}` : ""}
            </dd>
          </>
        )}
        <dt className="font-semibold">Concern</dt><dd className="whitespace-pre-wrap">{concernEvent ? safeDecrypt(concernEvent.outcome) : "Not given (sent before this field existed)"}</dd>
        <dt className="font-semibold">Preference</dt><dd>{req.visitPreference.replace(/_/g, " ")}</dd>
        <dt className="font-semibold">Received</dt><dd>{fmt(req.createdAt)}</dd>
        <dt className="font-semibold">Assigned to</dt><dd>{req.assigneeId ? who(req.assigneeId) : "Nobody"}</dd>
        <dt className="font-semibold">Payment</dt><dd>{req.paymentState.replace(/_/g, " ")}</dd>
        <dt className="font-semibold">Privacy notice</dt><dd>Version {req.noticeVersion}, accepted {fmt(req.consentAt)}</dd>
        <dt className="font-semibold">Delete after</dt><dd>{fmt(req.deletionDueAt)}</dd>
      </dl>

      {!closed && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="space-y-3 rounded-lg bg-white p-5 shadow-sm" aria-labelledby="act-h">
            <h2 id="act-h" className="text-xl">Follow up</h2>
            {req.assigneeId !== staff.id && (
              <form action={assignToMe}><input type="hidden" name="id" value={id} /><button className="btn btn-outline">Assign to me</button></form>
            )}
            <form action={markContacted} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={id} />
              <div>
                <label htmlFor="outcome" className="field-label">Contact attempt</label>
                <select id="outcome" name="outcome" className="field-input">
                  <option value="reached">Reached the family</option>
                  <option value="no_answer">No answer</option>
                  <option value="left_message">Left a message</option>
                  <option value="wrong_number">Wrong number</option>
                </select>
              </div>
              <button className="btn btn-outline">Record</button>
            </form>
            <form action={setPaymentState} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={id} />
              <div>
                <label htmlFor="paymentState" className="field-label">Payment</label>
                <select id="paymentState" name="paymentState" defaultValue={req.paymentState} className="field-input">
                  <option value="none">None</option>
                  <option value="link_sent">Link sent</option>
                  <option value="verified_by_staff">Checked in Razorpay by staff</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
              <button className="btn btn-outline">Save</button>
            </form>
            <form action={closeRequest} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={id} />
              <div>
                <label htmlFor="reason" className="field-label">Close request</label>
                <select id="reason" name="reason" className="field-input">
                  <option value="seen">Consultation done</option>
                  <option value="not_proceeding">Family not proceeding</option>
                  <option value="unreachable">Could not reach</option>
                  <option value="duplicate">Duplicate</option>
                  <option value="out_of_area">Outside service area</option>
                </select>
              </div>
              <button className="btn btn-outline">Close</button>
            </form>
          </section>
          <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="conf-h">
            <h2 id="conf-h" className="text-xl">Confirm appointment</h2>
            <div className="mt-3"><ConfirmForm id={id} /></div>
          </section>
        </div>
      )}

      <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="hist-h">
        <h2 id="hist-h" className="text-xl">History</h2>
        <ol className="mt-3 space-y-1 text-sm">
          {events.map((e) => <li key={e.id}>{fmt(e.createdAt)} · {e.type.replace(/_/g, " ")}{e.outcome && e.type !== "contact_preferences" && e.type !== "concern" ? ` (${e.outcome.replace(/_/g, " ")})` : ""} · {who(e.actorId)}</li>)}
        </ol>
      </section>
    </div>
  );
}
