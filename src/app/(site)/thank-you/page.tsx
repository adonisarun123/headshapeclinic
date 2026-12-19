import Link from "next/link";
import type { Metadata } from "next";
import { VideoShelf } from "@/components/VideoShelf";
import { videosForPage } from "@/lib/videos";
import { CopyReference } from "@/components/CopyReference";
import { LeadEvent } from "@/components/LeadEvent";
import { UiIcon, type UiIconName } from "@/components/icons/UiIcon";
import { getSettings } from "@/lib/content";
import { CLINIC_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Request received | ${CLINIC_NAME}`,
  description: "Your consultation request has been received.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
};

const REF = /^HSC-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;
type Mode = "in_person" | "video" | "help_me_choose";
const MODE_LABEL: Record<Mode, string> = { in_person: "In person", video: "Video consultation", help_me_choose: "Help me choose" };

const REPLY_LABEL = { whatsapp: "on WhatsApp", phone: "by phone", email: "by email" } as const;

const PROGRESS: { icon: UiIconName; label: string; done?: boolean }[] = [
  { icon: "form", label: "Request received", done: true },
  { icon: "phone", label: "The clinic calls you" },
  { icon: "calendar", label: "Appointment confirmed" },
];

export default async function ThankYouPage({ searchParams }: PageProps<"/thank-you">) {
  const sp = await searchParams;
  const rawRef = typeof sp.ref === "string" ? sp.ref.toUpperCase() : "";
  const reference = REF.test(rawRef) ? rawRef : null;
  const mode = typeof sp.mode === "string" && sp.mode in MODE_LABEL ? (sp.mode as Mode) : null;
  // Families outside India (website review, Dec 2026): say how and when the team replies.
  const abroad = sp.from === "abroad";
  const reply = typeof sp.reply === "string" && sp.reply in REPLY_LABEL ? REPLY_LABEL[sp.reply as keyof typeof REPLY_LABEL] : null;
  const settings = await getSettings();
  const wa = `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(
    reference ? `Hello, my consultation request reference is ${reference}.` : settings.contact.whatsappGreeting,
  )}`;
  const video = settings.videoConsultation;

  return (
    <div className="bg-paper">
      <LeadEvent reference={reference} mode={mode} from={abroad ? "abroad" : "india"} />
      <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-20">
        <div className="mx-auto max-w-3xl">
          <span className="inline-grid size-14 place-items-center rounded-full bg-mint text-forest" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <h1 className="mt-6 text-balance text-[2.5rem] leading-tight md:text-[3.5rem]">Thank you. We&apos;ve received your request.</h1>
          {abroad ? (
            <p className="mt-4 max-w-[60ch] text-pretty text-xl">
              The team in Bengaluru will reply {reply ?? "by your chosen method"}, at the time you suggested where possible. They reply Monday to Saturday,
              11am to 7pm India time (IST, UTC+5:30). Please do not pay or book travel until the team has confirmed what is possible for your child.
            </p>
          ) : (
            <p className="mt-4 max-w-[60ch] text-pretty text-xl">
              The clinic will call you{settings.responseWindow ? ` ${settings.responseWindow}` : ""} to understand what you have noticed and agree a time.
              Your appointment is confirmed only when you agree it together.
            </p>
          )}

          {reference && (
            <section aria-labelledby="ref-h" className="mt-10 rounded-lg border-2 border-forest bg-white p-6 md:p-8">
              <h2 id="ref-h" className="font-sans text-base font-bold">Your appointment reference</h2>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <p className="font-mono text-3xl font-semibold tracking-[0.12em] text-ink md:text-4xl">{reference}</p>
                <CopyReference value={reference} />
              </div>
              <p className="mt-3 text-sm text-muted">Please keep this reference, or take a screenshot of this page. Quote it whenever you call or message the clinic.</p>
              {mode && (
                <p className="mt-4 border-t border-line pt-4 text-sm">
                  <span className="text-muted">You asked to be seen:</span> <strong className="font-semibold">{MODE_LABEL[mode]}</strong>
                </p>
              )}
            </section>
          )}

          <ol className="mt-10 grid gap-3 sm:grid-cols-3" aria-label="Where your request is">
            {PROGRESS.map((p, i) => (
              <li key={p.label} className={`flex items-center gap-3 rounded-md border p-4 ${p.done ? "border-forest bg-white" : "border-line bg-white/60"}`}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${p.done ? "bg-forest text-white" : "border border-line text-muted"}`}>
                  <UiIcon name={p.icon} className="size-5" />
                </span>
                <span>
                  <span className="block text-[0.8125rem] font-semibold uppercase tracking-wide text-muted">Step {i + 1}{p.done ? " · done" : ""}</span>
                  <span className="font-semibold text-ink">{p.label}</span>
                </span>
              </li>
            ))}
          </ol>

          <section aria-labelledby="next-h" className="mt-14">
            <h2 id="next-h" className="text-3xl md:text-4xl">What happens next</h2>
            <ul className="mt-6 space-y-5">
              <li className="flex gap-4">
                <UiIcon name="phone" className="mt-1 size-6 shrink-0 text-forest" />
                <p><strong className="font-semibold">Keep your phone nearby.</strong> Save {settings.contact.phoneDisplay} in your contacts so you recognise the clinic when it calls.</p>
              </li>
              <li className="flex gap-4">
                <UiIcon name="clipboard" className="mt-1 size-6 shrink-0 text-forest" />
                <p><strong className="font-semibold">Have a few details ready.</strong> Your baby&apos;s date of birth, roughly when you first noticed the head shape, and any scans or letters from your paediatrician.</p>
              </li>
              {mode === "video" ? (
                <li className="flex gap-4">
                  <UiIcon name="video" className="mt-1 size-6 shrink-0 text-forest" />
                  <p>
                    <strong className="font-semibold">For a video consultation,</strong> use a phone or laptop with a camera in a well-lit room. The clinic will tell you how to join.
                    {video.verified && video.paymentUrl ? " The clinic will also explain how to pay before the call." : ""}
                  </p>
                </li>
              ) : (
                <li className="flex gap-4">
                  <UiIcon name="clinic" className="mt-1 size-6 shrink-0 text-forest" />
                  <p><strong className="font-semibold">For a visit,</strong> bring any scans, reports or letters with you. The clinic will confirm the address and time when it calls.</p>
                </li>
              )}
              <li className="flex gap-4">
                <UiIcon name="form" className="mt-1 size-6 shrink-0 text-forest" />
                <p><strong className="font-semibold">No need to send another request.</strong> If your details change, call or message the clinic and quote your reference.</p>
              </li>
            </ul>
          </section>

          <section aria-labelledby="sooner-h" className="on-dark mt-14 rounded-lg bg-charcoal p-6 text-white md:p-8">
            <h2 id="sooner-h" className="text-2xl md:text-3xl">Need to talk sooner?</h2>
            <p className="mt-2 text-white/85">This is not an emergency service. If your baby is unwell, contact your doctor or nearest hospital.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={`tel:${settings.contact.phoneE164}`} className="btn btn-primary" data-event="contact_click" data-channel="phone"><UiIcon name="phone" className="size-5" />Call {settings.contact.phoneDisplay}</a>
              <a href={wa} className="btn btn-outline" rel="noopener noreferrer" target="_blank" data-event="contact_click" data-channel="whatsapp"><UiIcon name="whatsapp" className="size-5" />WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
            <p className="mt-4 text-sm text-white/75">Please do not send medical details or photos on WhatsApp.</p>
          </section>

          <section aria-labelledby="read-h" className="mt-14">
            <h2 id="read-h" className="text-2xl md:text-3xl">While you wait</h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {[
                { href: "/overview", label: "Head shape conditions explained" },
                { href: "/helmet-therapy", label: "How helmet therapy works" },
                { href: "/the-team", label: "Meet the team" },
                ...(abroad ? [{ href: "/international-families", label: "Planning care from outside India" }, { href: "/costs", label: "Costs and payments" }] : []),
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group flex items-center justify-between gap-4 py-4 text-lg font-semibold text-ink">
                    {l.label}
                    <UiIcon name="arrow" className="size-5 shrink-0 text-forest transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/" className="tap mt-6 inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4">Back to the homepage</Link>
          </section>
        </div>
        <VideoShelf videos={videosForPage("/thank-you")} heading="While you wait" headingId="thanks-videos" className="mt-16 border-t border-line pt-12" />
      </div>
    </div>
  );
}
