import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { CoverageList } from "@/components/CoverageList";
import { JsonLd } from "@/components/JsonLd";
import { ConsultationOptions } from "@/components/ConsultationOptions";
import { getClinicVenue, getSettings, listArticles } from "@/lib/content";
import { clinicNode, graph, webPageNode, websiteNode } from "@/lib/jsonld";
import { CLINIC_NAME, FOUNDER_PORTRAIT, HERO_IMAGE } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Infant Head Shape Care in India | ${CLINIC_NAME}`;
const DESCRIPTION = "Assessment and care for babies with head shape concerns. Learn about flat head syndrome, craniosynostosis, helmet therapy and surgery, meet the team and request a consultation.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

const CONCERNS = [
  {
    title: "A flat or uneven head shape",
    body: "A flat spot at the back or on one side is common in young babies and often relates to how they lie. A clinician can check whether anything else is involved.",
    href: "/positional-plagiocephaly",
    link: "Read about flat head syndrome",
  },
  {
    title: "A ridge, an unusual shape from birth, or a narrow head",
    body: "Sometimes a growth plate in the skull closes too early. This is called craniosynostosis and is assessed by a specialist team.",
    href: "/overview",
    link: "Read the craniosynostosis guide",
  },
  {
    title: "Ear shape differences in newborns",
    body: "Some ear shape differences can be moulded without surgery if treatment starts in the first weeks of life.",
    href: "/ear-well-system",
    link: "Read about ear moulding",
  },
];

const ALL_TOPICS = [
  { href: "/positional-plagiocephaly", label: "Positional plagiocephaly" },
  { href: "/positional-brachycephaly-1", label: "Positional brachycephaly" },
  { href: "/metopic-synostosis", label: "Metopic synostosis" },
  { href: "/unicoronal-synostosis", label: "Unicoronal synostosis" },
  { href: "/sagittal-synostosis", label: "Sagittal synostosis" },
  { href: "/bicoronal-synostosis", label: "Bicoronal synostosis" },
  { href: "/lambdoid-synostosis", label: "Lambdoid synostosis" },
  { href: "/syndromes", label: "Syndromic craniosynostosis" },
];

const TREATMENTS = [
  { title: "Helmet therapy", body: "A custom cranial helmet gently guides head growth over a few months, after an assessment by our orthotists.", href: "/helmet-therapy", link: "How helmet therapy works" },
  { title: "Surgery", body: "Open, endoscopic and spring-assisted operations for craniosynostosis, planned by the craniofacial team with partner hospitals.", href: "/surgeries", link: "Surgical options explained" },
  { title: "Ear moulding", body: "A non-surgical moulding device for newborn ear shape differences, started in the first weeks of life.", href: "/ear-well-system", link: "About ear moulding" },
];

export default async function HomePage() {
  const [settings, venue, articles] = await Promise.all([getSettings(), getClinicVenue(), listArticles({ perPage: 3 })]);

  return (
    <>
      <JsonLd data={graph(websiteNode(), webPageNode("/", TITLE, DESCRIPTION, "WebPage", { about: { "@id": "https://theheadshapeclinic.com/#clinic" } }), clinicNode(settings, venue))} />

      {/* Hero */}
      <section className="on-dark relative isolate overflow-hidden bg-ink text-white">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[35%_40%] opacity-70 grayscale"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/55 to-ink/30 md:bg-gradient-to-r md:from-ink/85 md:via-ink/45 md:to-transparent" />
        <div className="mx-auto flex min-h-[min(78svh,640px)] max-w-site flex-col justify-end px-4 py-12 md:justify-center md:px-5 md:py-20">
          <h1 className="max-w-xl text-[2.4rem] leading-[1.05] md:text-[3.75rem]">Caring for little heads!</h1>
          <p className="mt-4 max-w-md text-lg text-white/90 md:text-xl">Assessment and care for babies with head shape concerns.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact-us#request" className="btn btn-primary">Request a consultation</Link>
            <a href={`tel:${settings.contact.phoneE164}`} className="btn btn-outline">Call the clinic: {settings.contact.phoneDisplay}</a>
          </div>
        </div>
      </section>

      {/* 01 Mission */}
      <section aria-labelledby="mission" className="on-dark bg-charcoal text-white">
        <div className="mx-auto grid max-w-site items-center gap-10 px-4 py-16 md:grid-cols-[minmax(0,320px)_1fr] md:px-5 md:py-20">
          <Image src={FOUNDER_PORTRAIT} alt="Dr Vybhav Deraje, founder of The Head Shape Clinic" width={600} height={600} sizes="(min-width: 768px) 320px, 70vw" className="mx-auto aspect-square w-64 rounded-full object-cover grayscale md:w-full" />
          <div className="max-w-[60ch]">
            <h2 id="mission" className="text-4xl">Our mission</h2>
            <p className="mt-4 text-white/90">
              Our founder, Dr Vybhav Deraje, has treated babies with head shape differences for over a decade. He saw how often new parents, and even health professionals, were unsure where to turn when a baby&apos;s head looked flat or unusual.
            </p>
            <p className="mt-3 text-white/90">
              The Head Shape Clinic exists to inform and support families, and to treat specific head shape conditions with a dedicated team.
            </p>
            <Link href="/dr-vybhav-deraje" className="mt-6 inline-block font-semibold text-mint underline">Meet Dr Vybhav Deraje</Link>
          </div>
        </div>
      </section>

      {/* 02 Common concerns */}
      <section aria-labelledby="concerns" className="bg-paper">
        <div className="mx-auto max-w-site px-4 py-16 md:px-5">
          <h2 id="concerns" className="text-4xl">Common concerns</h2>
          <p className="mt-3 max-w-[60ch] text-muted">You do not need to know the medical name. Start with what you have noticed.</p>
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CONCERNS.map((c) => (
              <li key={c.href} className="flex flex-col rounded-md border border-line bg-white p-6">
                <h3 className="text-2xl">{c.title}</h3>
                <p className="mt-3 flex-1">{c.body}</p>
                <Link href={c.href} className="mt-4 font-semibold text-forest underline">{c.link}</Link>
              </li>
            ))}
          </ul>
          <h3 className="mt-12 font-sans text-lg font-bold">All conditions</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ALL_TOPICS.map((t) => (
              <li key={t.href}><Link href={t.href} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-forest hover:border-forest">{t.label}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 Treatment options */}
      <section aria-labelledby="treatments" className="on-dark bg-ink text-white">
        <div className="mx-auto max-w-site px-4 py-16 md:px-5">
          <h2 id="treatments" className="text-4xl">Treatment options</h2>
          <p className="mt-3 max-w-[60ch] text-white/80">Every child is assessed first. The team then explains which option, if any, suits your child.</p>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {TREATMENTS.map((t) => (
              <li key={t.href} className="flex flex-col border-t border-white/20 pt-5">
                <h3 className="text-2xl">{t.title}</h3>
                <p className="mt-2 flex-1 text-white/85">{t.body}</p>
                <Link href={t.href} className="mt-4 font-semibold text-mint underline">{t.link}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 Consultations */}
      <section aria-labelledby="consult" className="bg-paper">
        <div className="mx-auto max-w-site px-4 py-16 md:px-5">
          <h2 id="consult" className="text-4xl">Consultations</h2>
          <ConsultationOptions settings={settings} />
        </div>
      </section>

      {/* 05 Family stories: hidden until approved, attributable stories exist (PRD). */}

      {/* 06 Visit or learn */}
      <section aria-labelledby="visit" className="on-dark bg-charcoal text-white">
        <div className="mx-auto grid max-w-site gap-10 px-4 py-16 md:grid-cols-2 md:px-5">
          <div>
            <h2 id="visit" className="text-4xl">Visit the clinic</h2>
            {venue?.streetAddress && (
              <address className="mt-4 not-italic text-white/90">
                {venue.name}<br />{venue.streetAddress}<br />{venue.locality} {venue.postalCode}
              </address>
            )}
            <p className="mt-4 text-white/90">Helmet therapy is currently available in: <CoverageList service="helmet-therapy" compact />.</p>
            <p className="mt-2 text-white/80">Not sure if we see families near you? Call and we will check for you.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact-us#request" className="btn btn-primary">Request a consultation</Link>
              <Link href="/contact-us#visit" className="btn btn-outline">Directions and contact</Link>
            </div>
          </div>
          <div>
            <h2 className="text-4xl">For parents</h2>
            <ul className="mt-4 divide-y divide-white/15">
              {articles.items.map((a) => (
                <li key={a.path} className="py-4">
                  <Link href={a.path} className="text-xl font-semibold underline decoration-white/40 hover:decoration-mint">{a.title}</Link>
                  {a.publishedAt && <p className="mt-1 text-sm text-white/70">{a.publishedAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}</p>}
                </li>
              ))}
            </ul>
            <Link href="/blog" className="mt-4 inline-block font-semibold text-mint underline">All parent resources</Link>
          </div>
        </div>
      </section>
    </>
  );
}
