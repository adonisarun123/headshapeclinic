import { asc, desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { hasRole, requireStaff } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { addCoverage, toggleCoverage } from "../../actions";
import { ContactForm, VideoForm } from "./SettingsForms";

export default async function SettingsPage() {
  const staff = await requireStaff("admin", "publisher");
  const isAdmin = hasRole(staff, "admin");
  const settings = await getSettings();
  const coverage = await db.select().from(schema.coverage).orderBy(asc(schema.coverage.serviceSlug), asc(schema.coverage.sortOrder), asc(schema.coverage.city));
  const history = await db.select().from(schema.settingsHistory).orderBy(desc(schema.settingsHistory.createdAt)).limit(15);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl">Settings</h1>
      {isAdmin && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="v-h"><h2 id="v-h" className="mb-3 text-xl">Video consultation</h2><VideoForm v={settings.videoConsultation} /></section>
          <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="c-h"><h2 id="c-h" className="mb-3 text-xl">Phone and WhatsApp</h2><ContactForm c={settings.contact} /></section>
        </div>
      )}
      <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="cov-h">
        <h2 id="cov-h" className="text-xl">Service coverage</h2>
        <p className="mt-1 text-sm text-muted">Only approved cities appear on the site and in the request form.</p>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="border-b"><tr><th className="p-2">Service</th><th className="p-2">City</th><th className="p-2">Mode</th><th className="p-2">Approved</th><th className="p-2"><span className="sr-only">Change</span></th></tr></thead>
          <tbody>
            {coverage.map((c) => (
              <tr key={c.id} className="border-b last:border-0">
                <td className="p-2">{c.serviceSlug}</td><td className="p-2">{c.city}</td><td className="p-2">{c.mode.replace("_", " ")}</td>
                <td className="p-2">{c.approved ? "Yes" : "No"}</td>
                <td className="p-2">
                  <form action={toggleCoverage}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="approved" value={String(!c.approved)} />
                    <button className="underline">{c.approved ? "Withdraw" : "Approve"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {isAdmin && (
          <form action={addCoverage} className="mt-4 flex flex-wrap items-end gap-2">
            <div><label htmlFor="service" className="field-label">Service</label>
              <select id="service" name="service" className="field-input"><option>helmet-therapy</option><option>surgery</option><option>ear-moulding</option><option>video-consultation</option></select></div>
            <div><label htmlFor="city" className="field-label">City</label><input id="city" name="city" required className="field-input" /></div>
            <div><label htmlFor="mode" className="field-label">Mode</label><select id="mode" name="mode" className="field-input"><option value="in_person">In person</option><option value="video">Video</option></select></div>
            <button className="btn btn-outline">Add (unapproved)</button>
          </form>
        )}
      </section>
      <section className="rounded-lg bg-white p-5 shadow-sm" aria-labelledby="h-h">
        <h2 id="h-h" className="text-xl">Recent setting changes</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {history.map((h) => <li key={h.id}>{h.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · {h.key} v{h.version} · {h.reason}</li>)}
          {!history.length && <li className="text-muted">No changes yet.</li>}
        </ul>
      </section>
    </div>
  );
}
