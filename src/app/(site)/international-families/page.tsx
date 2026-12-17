import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { VideoShelf } from "@/components/VideoShelf";
import { UiIcon, type UiIconName } from "@/components/icons/UiIcon";
import { getClinicVenue, getCoverage, getPerson, getSettings, getVenues } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/jsonld";
import { videosForPage } from "@/lib/videos";
import { CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Families Outside India | ${CLINIC_NAME}`;
const DESCRIPTION =
  "Live outside India? Send an enquiry before you pay or book travel. The team in Bengaluru will tell you which services are available, where your child would be seen and how follow-up could work at home.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/international-families" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/international-families", images: DEFAULT_OG_IMAGES },
};

/**
 * Route into care for families outside India (website review, Dec 2026): enquiry first, eligibility and
 * fees confirmed by the clinic before any payment, and a written plan before travel. Nothing here promises
 * a service; support the clinic offers is framed as something to confirm.
 */
const STEPS: { icon: UiIconName; title: string; body: string }[] = [
  { icon: "form", title: "Send a short enquiry", body: "Tell us the country and city where your child is now, how you would like us to reply and a good time to reach you. No medical records at this stage." },
  { icon: "phone", title: "The team replies", body: "We reply by WhatsApp, phone or email, at a time that suits you, and tell you which services may be possible for your child." },
  { icon: "video", title: "A first consultation", body: "Often by video. The clinic confirms whether this is possible from your country, and the fee, before asking you to pay." },
  { icon: "clipboard", title: "A written plan before you travel", body: "If your child needs to come to India, ask for the plan in writing: where, when, the estimate and the follow-up." },
];

/** Questions to have answered before booking travel. Framed as questions: nothing is promised here. */
const PLAN: { title: string; items: string[] }[] = [
  {
    title: "Where your child would be seen",
    items: [
      "Consultations take place at the clinic in Koramangala, Bengaluru.",
      "Surgery takes place at a partner hospital: Aster Whitefield Hospital in Bengaluru or Surya Hospitals in Mumbai.",
      "Ask which place, which dates and how long your child would need to stay in India.",
    ],
  },
  {
    title: "When you would need to return",
    items: [
      "Helmet therapy needs regular checks and adjustments, often every few weeks.",
      "Ask which visits need travel, whether any checks can be done by video, and what happens if a helmet needs replacing.",
    ],
  },
  {
    title: "Who looks after your child at home",
    items: [
      "Ask for a named contact at the clinic and a summary for your local paediatrician.",
      "Agree a follow-up schedule, and when to seek care locally.",
      "If you need help with language, accommodation or travel letters, ask the team what they can arrange for you.",
    ],
  },
];

export default async function InternationalFamiliesPage() {
  const [settings, venue, venues, chanchal, helmetCoverage] = await Promise.all([
    getSettings(),
    getClinicVenue().catch(() => null),
    getVenues().catch(() => []),
    getPerson("chanchal-arun").catch(() => null),
    getCoverage("helmet-therapy").catch(() => []),
  ]);
  const crumbs = [{ href: "/", label: "Home" }, { href: "/international-families", label: "Families outside India" }];
  const wa = `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent("Hello, we live outside India and would like to ask about care for our child.")}`;
  const partners = venues.filter((v) => v.kind === "hospital_partner");
  const helmetCities = helmetCoverage.filter((c) => c.mode === "in_person").map((c) => c.city);
  const languages = Array.isArray(chanchal?.languages) ? (chanchal.languages as string[]) : [];

  return (
    <div className="bg-white">
      <JsonLd data={graph(webPageNode("/international-families", "Families outside India", DESCRIPTION), breadcrumbNode("/international-families", crumbs))} />

      <div className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
        <Breadcrumbs items={crumbs} />
        <header className="max-w-[46rem]">
          <p className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-muted">International families</p>
          <h1 className="mt-2 text-balance text-[2.25rem] md:text-[3.25rem]">Care for your child from outside India</h1>
        </header>

        <div data-hide-mobile-bar="" className="on-dark mt-8 max-w-[52rem] rounded-2xl bg-ink p-6 text-white md:p-9">
          <p className="text-pretty font-display text-2xl leading-snug md:text-[1.75rem]">
            Tell us where your child is now. Before you pay or book travel, ask our team which services are available,
            where your child would be seen and how follow-up could work when you return home.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact-us?from=abroad#request" className="btn btn-primary">Send an enquiry</Link>
            <a href={wa} className="btn btn-outline" rel="noopener noreferrer" target="_blank" data-event="contact_click" data-channel="whatsapp">
              <UiIcon name="whatsapp" className="size-5" />WhatsApp the team<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <p className="mt-4 text-sm text-white/75">Please do not send medical records or photos on WhatsApp. After the first reply, the team will tell you a secure way to share them.</p>
        </div>

        <section aria-labelledby="how-h" className="mt-14 md:mt-20">
          <h2 id="how-h" className="text-3xl md:text-4xl">What happens after you get in touch</h2>
          <ol className="steps mt-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step-mark" aria-hidden="true"><UiIcon name={s.icon} className="size-6" /></span>
                <p className="step-num text-sm font-semibold text-forest">Step {i + 1}</p>
                <h3 className="step-title text-2xl">{s.title}</h3>
                <p className="step-body mt-2 text-pretty text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="who-h" className="mt-14 grid gap-8 rounded-2xl border border-line bg-paper p-6 md:mt-20 md:grid-cols-[minmax(0,14rem)_1fr] md:p-9">
          {chanchal?.portraitUrl && (
            <Image src={chanchal.portraitUrl} alt={chanchal.portraitAlt ?? chanchal.name} width={480} height={600} sizes="(min-width: 768px) 224px, 160px" className="aspect-[4/5] w-40 rounded-xl object-cover md:w-full" />
          )}
          <div>
            <h2 id="who-h" className="text-3xl md:text-4xl">Who will reply</h2>
            {chanchal ? (
              <p className="mt-4 text-pretty text-lg">
                <Link href="/chanchal-arun" className="font-semibold underline underline-offset-4">{chanchal.name}</Link>, our Team Manager, looks after
                appointments, treatment and surgery dates, and can guide you on accommodation in Bengaluru.
                {languages.length > 0 && <> Languages: {languages.join(", ")}.</>}
              </p>
            ) : (
              <p className="mt-4 text-lg">Our Team Manager looks after appointments and can guide you on accommodation in Bengaluru.</p>
            )}
            <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[11rem_1fr]">
              <dt className="font-semibold">Clinic hours</dt>
              <dd>Monday to Saturday, 11am to 7pm India time (IST, UTC+5:30). Closed on Sundays.</dd>
              <dt className="font-semibold">Outside these hours</dt>
              <dd>Send a WhatsApp message or the enquiry form, and the team will reply in clinic hours.</dd>
              <dt className="font-semibold">Phone and WhatsApp</dt>
              <dd><a href={`tel:${settings.contact.phoneE164}`} className="underline underline-offset-4">{settings.contact.phoneDisplay}</a></dd>
            </dl>
            <p className="mt-6 text-sm text-muted">This is not an emergency service. If your child is unwell, contact your local doctor or the nearest hospital.</p>
          </div>
        </section>

        <section aria-labelledby="plan-h" className="mt-14 md:mt-20">
          <div className="max-w-[46rem]">
            <h2 id="plan-h" className="text-3xl md:text-4xl">Have a plan before you book travel</h2>
            <p className="mt-3 text-pretty">These are the questions families most often need answered. The team will confirm what applies to your child, in writing, before you travel.</p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PLAN.map((p) => (
              <section key={p.title} className="rounded-xl border border-line bg-white p-6">
                <h3 className="text-2xl">{p.title}</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-pretty">
                  {p.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
              </section>
            ))}
          </div>
          {(venue?.streetAddress || partners.length > 0) && (
            <p className="mt-6 text-sm text-muted">
              {venue?.streetAddress ? <>Clinic: {venue.name}, {venue.streetAddress}, {venue.locality}. </> : null}
              {partners.length > 0 && <>Partner hospitals for surgery: {partners.map((p) => `${p.name}, ${p.locality}`).join("; ")}. These are hospital partners, not clinic branches.</>}
            </p>
          )}
          {helmetCities.length > 0 && (
            <p className="mt-2 text-sm text-muted">Helmet therapy is also available in {helmetCities.join(", ")}. Ask whether visits closer to where you will stay are possible.</p>
          )}
        </section>

        <section aria-labelledby="cost-h" className="mt-14 md:mt-20">
          <div className="max-w-[46rem]">
            <h2 id="cost-h" className="text-3xl md:text-4xl">Costs and payment</h2>
            <p className="mt-3 text-pretty">
              Our published fees are in Indian rupees (INR) and are a guide for an uncomplicated case. Before you pay, ask for a written estimate that covers:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>the consultation, treatment and hospital stay it includes</li>
              <li>tests and medicines, which are billed separately</li>
              <li>for helmet therapy, how many helmets are included, and the cost of adjustments and replacements</li>
              <li>deposits, refunds and whether your insurance can be used</li>
            </ul>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/costs" className="btn btn-outline">See costs and payments</Link>
              <Link href="/contact-us?from=abroad#request" className="btn btn-dark">Send an enquiry</Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="travel-h" className="mt-14 border-t border-line pt-14 md:mt-20 md:pt-16">
          <div className="max-w-[46rem]">
            <h2 id="travel-h" className="text-3xl md:text-4xl">Travelling to Bengaluru for treatment</h2>
            <p className="mt-3 text-pretty">
              In this short video, the team describes how they support families who travel from abroad: a video consultation first, then any tests and
              treatment planning, help with visa letters, travel and accommodation, care in Bengaluru, and a fit-to-fly check before you go home.
              Every plan depends on your child&apos;s assessment, so please confirm with the team what applies to your family.
            </p>
          </div>
          <VideoShelf videos={videosForPage("/international-families")} heading="How the team supports travelling families" as="h3" headingId="travel-videos" className="mt-8" />
        </section>
      </div>
    </div>
  );
}
