"use client";

import { useActionState } from "react";
import type { SiteSettings } from "@/lib/content";
import { saveContact, saveVideoConsultation, type SettingsState } from "../../actions";

function Status({ s }: { s: SettingsState }) {
  if (s.error) return <p role="alert" className="field-error">{s.error}</p>;
  if (s.ok) return <p role="status" className="text-forest">Saved. The live site updates within a minute.</p>;
  return null;
}

export function VideoForm({ v }: { v: SiteSettings["videoConsultation"] }) {
  const [s, action, pending] = useActionState(saveVideoConsultation, { error: "" });
  return (
    <form action={action} className="space-y-3">
      <Status s={s} />
      <div><label htmlFor="fee" className="field-label">Fee (₹)</label><input id="fee" name="fee" inputMode="decimal" defaultValue={v.feeMinor / 100} className="field-input w-40" /></div>
      <div><label htmlFor="paymentUrl" className="field-label">Razorpay payment link</label><input id="paymentUrl" name="paymentUrl" type="url" defaultValue={v.paymentUrl} className="field-input" /></div>
      <div><label htmlFor="description" className="field-label">Short description</label><textarea id="description" name="description" rows={2} defaultValue={v.description} className="field-input" /></div>
      <label className="block"><input type="checkbox" name="verified" defaultChecked={v.verified} /> Fee and link checked by operations. Show the fee and payment button on the site.</label>
      <div><label htmlFor="v-reason" className="field-label">Reason for change</label><input id="v-reason" name="reason" required className="field-input" /></div>
      <button disabled={pending} className="btn btn-dark">Save</button>
    </form>
  );
}

export function ContactForm({ c }: { c: SiteSettings["contact"] }) {
  const [s, action, pending] = useActionState(saveContact, { error: "" });
  return (
    <form action={action} className="space-y-3">
      <Status s={s} />
      <div><label htmlFor="phoneE164" className="field-label">Phone (international format)</label><input id="phoneE164" name="phoneE164" defaultValue={c.phoneE164} className="field-input" /></div>
      <div><label htmlFor="phoneDisplay" className="field-label">Phone as shown</label><input id="phoneDisplay" name="phoneDisplay" defaultValue={c.phoneDisplay} className="field-input" /></div>
      <div><label htmlFor="whatsapp" className="field-label">WhatsApp number (digits)</label><input id="whatsapp" name="whatsapp" defaultValue={c.whatsapp} className="field-input" /></div>
      <label className="block"><input type="checkbox" name="verified" defaultChecked={c.verified} /> Numbers checked by operations</label>
      <div><label htmlFor="c-reason" className="field-label">Reason for change</label><input id="c-reason" name="reason" required className="field-input" /></div>
      <button disabled={pending} className="btn btn-dark">Save</button>
    </form>
  );
}
