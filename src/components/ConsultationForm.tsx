"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { MESSAGES, requestSchema, VISIT_PREFERENCES, fieldErrors } from "@/lib/intake-schema";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; reference: string }
  | { kind: "error"; message: string; retryable: boolean };

type Props = { cities: string[]; noticeVersion: string; noticePath: string; phoneE164: string; phoneDisplay: string };

const FIELD_ORDER = ["babyName", "phone", "email", "city", "cityOther", "visitPreference", "consent"] as const;
const SHOWN = new Set<string>(FIELD_ORDER);

/**
 * Errors for fields without their own message slot (country code, notice version, honeypot)
 * used to be dropped, so the button appeared to do nothing. Fold them into a form-level message.
 */
function visibleErrors(errors: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  const hidden: string[] = [];
  for (const [k, v] of Object.entries(errors)) {
    if (SHOWN.has(k) || k === "form") out[k] = v;
    else if (k === "countryCode") out.phone = out.phone ?? v;
    else hidden.push(k);
  }
  if (hidden.length && !out.form) out.form = "Something in the form could not be sent. Please refresh the page and try again.";
  if (!Object.keys(out).length) out.form = "Please check the form.";
  return out;
}

export function ConsultationForm({ cities, noticeVersion, noticePath, phoneE164, phoneDisplay }: Props) {
  const uid = useId();
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [city, setCity] = useState("");
  // One idempotency key per filled-in request: a retry after a timeout reuses it (REQ-03).
  const keyRef = useRef<string>("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (Object.keys(errors).length) summaryRef.current?.focus();
  }, [errors]);
  useEffect(() => {
    if (status.kind === "success") successRef.current?.focus();
  }, [status]);

  function newKey() {
    keyRef.current = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}-key`;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "submitting") return; // ignore double taps
    const fd = new FormData(e.currentTarget);
    const payload = {
      babyName: String(fd.get("babyName") ?? ""),
      countryCode: String(fd.get("countryCode") ?? "+91"),
      phone: String(fd.get("phone") ?? ""),
      city: String(fd.get("city") ?? ""),
      cityOther: String(fd.get("cityOther") ?? ""),
      email: String(fd.get("email") ?? ""),
      visitPreference: String(fd.get("visitPreference") ?? ""),
      consent: fd.get("consent") === "on",
      noticeVersion,
      website: String(fd.get("website") ?? ""),
    };
    const check = requestSchema.safeParse(payload);
    if (!check.success) {
      setErrors(visibleErrors(fieldErrors(check.error)));
      return;
    }
    setErrors({});
    if (!keyRef.current) newKey();
    setStatus({ kind: "submitting" });

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch("/api/v1/requests", {
          method: "POST",
          headers: { "content-type": "application/json", "idempotency-key": keyRef.current },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(15000),
        });
        if (res.status === 201 || res.status === 200) {
          const data = (await res.json()) as { reference: string };
          setStatus({ kind: "success", reference: data.reference });
          keyRef.current = "";
          formRef.current?.reset();
          // Every successful request lands on the thank-you page with its reference.
          router.push(`/thank-you?${new URLSearchParams({ ref: data.reference, mode: payload.visitPreference })}`);
          return;
        }
        if (res.status === 422) {
          const data = (await res.json()) as { fields?: Record<string, string> };
          setErrors(visibleErrors(data.fields ?? {}));
          setStatus({ kind: "idle" });
          return;
        }
        if (res.status === 409) {
          // Same key with changed details: start a fresh request.
          newKey();
          continue;
        }
        if (res.status === 429) {
          setStatus({ kind: "error", retryable: false, message: `Too many requests from this connection. Please call the clinic on ${phoneDisplay}.` });
          return;
        }
        if (res.status >= 500) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          continue;
        }
        // Any other answer (for example 400 or 403) will not change on retry.
        break;
      } catch {
        // Timeout or network failure: keep the same key and retry.
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      }
    }
    setStatus({ kind: "error", retryable: true, message: "We could not confirm that your request was saved. Your details are still in the form." });
  }

  if (status.kind === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-md border-2 border-forest bg-white p-6">
        <h3 className="text-2xl">We&apos;ve received your request</h3>
        <p className="mt-2">The clinic will contact you to agree a time. Your appointment is still pending.</p>
        <p className="mt-3">Your reference: <strong className="font-mono text-lg tracking-wider">{status.reference}</strong></p>
        <p className="mt-3 text-sm text-muted">Please keep this reference. If you need to speak to someone sooner, call <a className="text-forest underline" href={`tel:${phoneE164}`}>{phoneDisplay}</a>.</p>
        <button type="button" className="btn btn-outline mt-5" onClick={() => setStatus({ kind: "idle" })}>Send another request</button>
      </div>
    );
  }

  const err = (k: string) => errors[k];
  const describedBy = (k: string, hint?: string) => [hint, err(k) ? `${uid}-${k}-err` : null].filter(Boolean).join(" ") || undefined;
  const errorList = FIELD_ORDER.filter((k) => errors[k]);

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-6" aria-describedby={`${uid}-intro`}>
      <p id={`${uid}-intro`} className="text-sm text-muted">
        This form is not for emergencies. Please do not include your child&apos;s medical history here. Fields marked “required” must be filled in.
      </p>

      {(errorList.length > 0 || errors.form) && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-md border-2 border-[#b3261e] bg-white p-4">
          <h3 className="font-sans text-lg font-bold">Please correct the following</h3>
          <ul className="mt-2 list-disc pl-5">
            {errors.form && <li>{errors.form}</li>}
            {errorList.map((k) => <li key={k}><a className="underline" href={`#${uid}-${k}`}>{errors[k]}</a></li>)}
          </ul>
        </div>
      )}

      <div>
        <label htmlFor={`${uid}-babyName`} className="field-label">Baby&apos;s name <span className="font-normal text-muted">(required)</span></label>
        <input id={`${uid}-babyName`} name="babyName" autoComplete="off" required maxLength={100} className="field-input" aria-invalid={!!err("babyName")} aria-describedby={describedBy("babyName")} />
        {err("babyName") && <p id={`${uid}-babyName-err`} className="field-error">{err("babyName")}</p>}
      </div>

      <div>
        <span className="field-label" id={`${uid}-phone-label`}>Mobile number <span className="font-normal text-muted">(required)</span></span>
        <div className="flex gap-2">
          <label htmlFor={`${uid}-countryCode`} className="sr-only">Country code</label>
          <input id={`${uid}-countryCode`} name="countryCode" defaultValue="+91" inputMode="tel" autoComplete="tel-country-code" className="field-input !w-24" aria-describedby={`${uid}-phone-hint`} />
          <input id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required className="field-input" aria-labelledby={`${uid}-phone-label`} aria-invalid={!!err("phone")} aria-describedby={describedBy("phone", `${uid}-phone-hint`)} />
        </div>
        <p id={`${uid}-phone-hint`} className="mt-1 text-sm text-muted">For example 98765 43210. Change the country code if needed.</p>
        {err("phone") && <p id={`${uid}-phone-err`} className="field-error">{err("phone")}</p>}
      </div>

      <div>
        <label htmlFor={`${uid}-email`} className="field-label">Email <span className="font-normal text-muted">(required)</span></label>
        <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required maxLength={254} className="field-input" aria-invalid={!!err("email")} aria-describedby={describedBy("email")} />
        {err("email") && <p id={`${uid}-email-err`} className="field-error">{err("email")}</p>}
      </div>

      <div>
        <label htmlFor={`${uid}-city`} className="field-label">City <span className="font-normal text-muted">(required)</span></label>
        <select id={`${uid}-city`} name="city" required value={city} onChange={(e) => setCity(e.target.value)} className="field-input" aria-invalid={!!err("city")} aria-describedby={describedBy("city", `${uid}-city-hint`)}>
          <option value="" disabled>Choose your city</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Other">Other city</option>
        </select>
        <p id={`${uid}-city-hint`} className="mt-1 text-sm text-muted">Choosing a city does not confirm that an appointment is available there. The clinic will check with you.</p>
        {err("city") && <p id={`${uid}-city-err`} className="field-error">{err("city")}</p>}
      </div>

      {city === "Other" && (
        <div>
          <label htmlFor={`${uid}-cityOther`} className="field-label">Your city <span className="font-normal text-muted">(required)</span></label>
          <input id={`${uid}-cityOther`} name="cityOther" autoComplete="address-level2" maxLength={100} className="field-input" aria-invalid={!!err("cityOther")} aria-describedby={describedBy("cityOther")} />
          {err("cityOther") && <p id={`${uid}-cityOther-err`} className="field-error">{err("cityOther")}</p>}
        </div>
      )}

      <fieldset aria-describedby={describedBy("visitPreference")}>
        <legend id={`${uid}-visitPreference`} className="field-label" tabIndex={-1}>How would you like to be seen? <span className="font-normal text-muted">(required)</span></legend>
        <div className="space-y-2">
          {VISIT_PREFERENCES.map((v) => (
            <label key={v.value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line bg-white px-4">
              <input type="radio" name="visitPreference" value={v.value} className="h-5 w-5 accent-[#1f1f1f]" />
              {v.label}
            </label>
          ))}
        </div>
        {err("visitPreference") && <p id={`${uid}-visitPreference-err`} className="field-error">{err("visitPreference")}</p>}
      </fieldset>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input id={`${uid}-consent`} type="checkbox" name="consent" className="mt-1 h-5 w-5 shrink-0 accent-[#1f1f1f]" aria-invalid={!!err("consent")} aria-describedby={describedBy("consent")} />
          <span>
            I am the parent or guardian, and I agree that the clinic may use these details to contact me about this request, as described in the{" "}
            <Link href={noticePath} className="text-forest underline">privacy notice</Link>. <span className="text-muted">(required)</span>
          </span>
        </label>
        {err("consent") && <p id={`${uid}-consent-err`} className="field-error">{err("consent") ?? MESSAGES.consent}</p>}
      </div>

      {/* Honeypot for bots: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="hidden">
        <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {status.kind === "error" && (
        <div role="alert" className="rounded-md border-2 border-[#b3261e] bg-white p-4">
          <p>{status.message}</p>
          <p className="mt-2">You can try again, or call the clinic on <a className="text-forest underline" href={`tel:${phoneE164}`}>{phoneDisplay}</a>.</p>
        </div>
      )}

      <button type="submit" className="btn btn-dark w-full sm:w-auto" aria-disabled={status.kind === "submitting"} disabled={status.kind === "submitting"}>
        {status.kind === "submitting" ? "Sending your request…" : status.kind === "error" && status.retryable ? "Try sending again" : "Send request"}
      </button>
      <p aria-live="polite" className="sr-only">{status.kind === "submitting" ? "Sending your request" : ""}</p>
    </form>
  );
}
