import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { CommonTopics } from "@/components/CommonTopics";
import { CityTicker } from "@/components/CityTicker";
import { Reviews } from "@/components/Reviews";
import { VideoShelf } from "@/components/VideoShelf";
import { videosForPage } from "@/lib/videos";
import { HeadShapeIcon, type HeadShape } from "@/components/icons/HeadShapeIcon";
import { UiIcon, type UiIconName } from "@/components/icons/UiIcon";
import { getClinicVenue, getCoverage, getPerson, getSettings, listArticles, listPublishedPages } from "@/lib/content";
import { clinicNode, graph, webPageNode, websiteNode } from "@/lib/jsonld";
import { CLINIC_NAME, FOUNDER_PORTRAIT, HERO_IMAGE, DEFAULT_OG_IMAGES } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Infant Head Shape Care in India | ${CLINIC_NAME}`;
const DESCRIPTION = "Assessment and care for babies with head shape concerns. Learn about flat head syndrome, craniosynostosis, helmet therapy and surgery, meet the team and request a consultation.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", images: DEFAULT_OG_IMAGES },
};

type Topic = { shape: HeadShape; noticed: string; term: string; href: string };

/** Plain description first, medical name second (PRD: never ask parents to diagnose). */
const GROUPS: { id: string; title: string; intro: string; guide?: { href: string; label: string }; topics: Topic[] }[] = [
  {
    id: "flat-head",
    title: "A flat area that develops after birth",
    intro: "Common in young babies, and often linked to the position they lie in. This is called flat head syndrome.",
    topics: [
      { shape: "plagiocephaly", noticed: "Flat on one side at the back", term: "Positional plagiocephaly", href: "/positional-plagiocephaly" },
      { shape: "brachycephaly", noticed: "Flat across the back, head looks wide", term: "Positional brachycephaly", href: "/positional-brachycephaly-1" },
    ],
  },
  {
    id: "from-birth",
    title: "An unusual shape, ridge or narrowing from birth",
    intro: "Less common. A growth plate (suture) in the skull may have closed too early. This is called craniosynostosis.",
    guide: { href: "/overview", label: "Read the craniosynostosis guide" },
    topics: [
      { shape: "sagittal", noticed: "Long, narrow head", term: "Sagittal synostosis", href: "/sagittal-synostosis" },
      { shape: "metopic", noticed: "Pointed or triangular forehead", term: "Metopic synostosis", href: "/metopic-synostosis" },
      { shape: "unicoronal", noticed: "One side of the forehead flatter", term: "Unicoronal synostosis", href: "/unicoronal-synostosis" },
      { shape: "bicoronal", noticed: "Broad, flat forehead and tall head", term: "Bicoronal synostosis", href: "/bicoronal-synostosis" },
      { shape: "lambdoid", noticed: "Flat at the back, ear set further back", term: "Lambdoid synostosis", href: "/lambdoid-synostosis" },
      { shape: "syndromic", noticed: "Several sutures, with other features", term: "Syndromic craniosynostosis", href: "/syndromes" },
    ],
  },
  {
    id: "ears",
    title: "Ear shape",
    intro: "Some newborn ear shape differences can be moulded without surgery with the Ear Well System, if care starts early.",
    topics: [{ shape: "ear", noticed: "Folded, pointed or prominent ear", term: "Ear shape differences", href: "/ear-well-system" }],
  },
];

/** "Start here" in the hero: plain words, no diagnosis needed (website review, Dec 2026). */
const START_HERE: { shape?: HeadShape; label: string; hint: string; href: string }[] = [
  { shape: "plagiocephaly", label: "A flat spot", hint: "On the back or one side of the head", href: "#flat-head" },
  { shape: "metopic", label: "A different shape from birth", hint: "A ridge, a narrow or a pointed head", href: "#from-birth" },
  { shape: "ear", label: "An ear concern", hint: "A folded, pointed or prominent ear", href: "#ears" },
  { label: "I’m not sure", hint: "Tell us what you have noticed", href: "/contact-us#request" },
];

/** Links under the treatments: what a family needs to plan a visit. */
const PLANNING: { href: string; label: string }[] = [
  { href: "/costs", label: "Costs and payments" },
  { href: "/international-families", label: "Coming from outside India" },
  { href: "/contact-us#visit", label: "Clinic and partner hospitals" },
];

/** Named people a family meets first (website review, Dec 2026). Order: founder, clinical director, team manager. */
const FIRST_PEOPLE: { slug: string; role: string; line: string }[] = [
  { slug: "dr-vybhav-deraje", role: "Founder, The Head Shape Clinic", line: "Leads the clinic's care for babies with head shape differences, from first assessment to treatment." },
  { slug: "pradeep-kumar", role: "Chief Orthotist and Clinical Director", line: "Certified in cranial remoulding, with more than 10 years of helmet therapy for infants." },
  { slug: "chanchal-arun", role: "Team Manager", line: "Your first point of contact for appointments, travel and accommodation in Bengaluru." },
];

const TREATMENTS: { shape: HeadShape; title: string; body: string; href: string; link: string }[] = [
  { shape: "helmet", title: "Helmet therapy", body: "A custom cranial helmet gently guides head growth over a few months, after an assessment by our orthotists.", href: "/helmet-therapy", link: "How helmet therapy works" },
  { shape: "surgery", title: "Surgery", body: "Open, endoscopic and spring-assisted operations for craniosynostosis, planned by the craniofacial team with partner hospitals.", href: "/surgeries", link: "Surgical options explained" },
  { shape: "ear-moulding", title: "Ear Well System", body: "Non-surgical ear moulding for newborn ear shape differences, started in the first weeks of life. No cuts, no surgery.", href: "/ear-well-system", link: "About the Ear Well System" },
];

const STEPS: { icon: UiIconName; title: string; body: string }[] = [
  { icon: "form", title: "Send a short request", body: "Your baby's name, your phone number, email and city. No medical history is needed at this stage." },
  { icon: "phone", title: "The clinic calls you", body: "To understand what you have noticed and agree a time that suits you." },
  { icon: "calendar", title: "Your baby is assessed", body: "In person at a clinic, or by video if you live further away." },
  { icon: "clipboard", title: "You get a clear plan", body: "The team explains whether any treatment is needed and which options suit your child." },
];

export default async function HomePage() {
  const [settings, venue, articles, helmetCoverage, publishedPages, people] = await Promise.all([
    getSettings(),
    getClinicVenue(),
    listArticles({ perPage: 3 }),
    getCoverage("helmet-therapy"),
    listPublishedPages(),
    Promise.all(FIRST_PEOPLE.map(async (f) => ({ ...f, person: await getPerson(f.slug).catch(() => null) }))),
  ]);
  const team = people.filter((f) => f.person);
  const published = new Set(publishedPages.map((p) => p.path));
  const helmetCities = helmetCoverage.filter((c) => c.mode === "in_person").map((c) => c.city);
  const wa = `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(settings.contact.whatsappGreeting)}`;

  return (
    <>
      <JsonLd data={graph(websiteNode(), webPageNode("/", TITLE, DESCRIPTION, "WebPage", { about: { "@id": "https://theheadshapeclinic.com/#clinic" } }), clinicNode(settings, venue))} />

      {/* Hero. Website review (Dec 2026): lead with what the clinic does, where it is and two routes into care;
          "Caring for little heads!" stays as the supporting line. The phone call bar waits until this section has scrolled away. */}
      <section data-hide-mobile-bar="" className="on-dark relative isolate overflow-hidden bg-ink text-white">
        {/* Phone: the photo sits above the text so the baby's face stays clear of type (PRD media rule). */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[38svh] min-h-64 md:inset-0 md:h-auto">
          <Image
            src={HERO_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-photo object-cover object-[38%_42%] opacity-75 grayscale"
          />
          {/* Phone: a long, soft fade so the photo melts into the dark panel with no visible seam under the heading (Dr Vybhav: "looks weird on phone"). */}
          <div className="hero-fade absolute inset-0 md:bg-gradient-to-r md:from-ink/95 md:via-ink/70 md:to-ink/30" />
        </div>
        <div className="mx-auto grid max-w-site gap-10 px-4 pb-10 pt-[max(12rem,30svh)] md:min-h-[min(84svh,700px)] md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-center md:gap-12 md:px-5 md:py-20 lg:gap-20">
          <div>
            <p className="rise-text font-sans text-sm font-semibold uppercase tracking-[0.14em] text-white/80" style={{ "--d": "20ms" } as React.CSSProperties}>
              Bengaluru, India
            </p>
            <h1 className="rise-text mt-3 max-w-2xl text-balance text-[2.375rem] leading-[1.06] md:text-[4rem]" style={{ "--d": "60ms" } as React.CSSProperties}>
              Specialist care for your baby&rsquo;s head shape
            </h1>
            <p className="rise-text mt-3 font-display text-2xl italic text-white/90 md:text-[1.75rem]" style={{ "--d": "120ms" } as React.CSSProperties}>
              Caring for little heads!
            </p>
            <p className="rise-text mt-4 max-w-xl text-pretty text-lg text-white/90 md:text-xl" style={{ "--d": "160ms" } as React.CSSProperties}>
              Our team assesses flat spots, unusual head shapes and newborn ear differences. We&rsquo;ll explain what your baby may need next.
            </p>
            <div className="rise mt-6 flex flex-col gap-3 sm:flex-row md:mt-8" style={{ "--d": "260ms" } as React.CSSProperties}>
              <Link href="/contact-us#request" className="btn btn-primary">Request a consultation</Link>
              <Link href="/international-families" className="btn btn-outline">Enquire from outside India</Link>
            </div>
            <p className="rise mt-4 text-white/85" style={{ "--d": "300ms" } as React.CSSProperties}>
              Or call{" "}
              <a href={`tel:${settings.contact.phoneE164}`} className="whitespace-nowrap font-semibold text-white underline underline-offset-4">{settings.contact.phoneDisplay}</a>
            </p>
          </div>

          <nav aria-labelledby="start-here" className="rise md:rounded-2xl md:bg-ink/70 md:p-6 md:ring-1 md:ring-white/15 md:backdrop-blur-sm" style={{ "--d": "380ms" } as React.CSSProperties}>
            <h2 id="start-here" className="text-2xl md:text-[1.75rem]">Start here</h2>
            <p className="mt-1 text-sm text-white/75">What have you noticed? You do not need to know the medical name.</p>
            <ul className="mt-3 divide-y divide-white/15 border-y border-white/15 md:border-b-0">
              {START_HERE.map((q) => (
                <li key={q.href}>
                  <a href={q.href} className="group flex min-h-14 items-center gap-3 py-2.5">
                    {q.shape ? (
                      <HeadShapeIcon shape={q.shape} className="size-9 shrink-0" />
                    ) : (
                      <UiIcon name="phone" className="size-6 shrink-0 mx-1.5" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{q.label}</span>
                      <span className="block text-sm text-white/70">{q.hint}</span>
                    </span>
                    <UiIcon name="arrow" className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
      {/* Cities where helmet therapy is available (Dr Vybhav, Dec 2026); static since the website review */}
      <CityTicker cities={helmetCities} />

      {/* Reassurance strip: facts read from verified records */}
      <section aria-label="About the clinic" className="border-b border-line bg-white">
        <ul className="mx-auto grid max-w-site gap-x-8 gap-y-4 px-4 py-6 text-[0.95rem] sm:grid-cols-3 md:px-5">
          <li className="flex items-start gap-3">
            <UiIcon name="team" className="mt-0.5 size-6 shrink-0 text-forest" />
            <span><strong className="font-semibold">One specialist team:</strong> craniofacial clinicians, doctors and orthotists</span>
          </li>
          {helmetCities.length > 0 && (
            <li className="flex items-start gap-3">
              <UiIcon name="pin" className="mt-0.5 size-6 shrink-0 text-forest" />
              <span><strong className="font-semibold">Helmet therapy in {helmetCities.length} cities</strong>, from {helmetCities.slice(0, 2).join(" to ")} and more</span>
            </li>
          )}
          <li className="flex items-start gap-3">
            <UiIcon name="video" className="mt-0.5 size-6 shrink-0 text-forest" />
            <span><strong className="font-semibold">Video consultations</strong> for families anywhere in India</span>
          </li>
        </ul>
      </section>


      {/* 02 What have you noticed: head shape guide */}
      <section aria-labelledby="noticed" className="bg-paper">
        <div className="mx-auto grid max-w-site gap-10 px-4 py-12 md:px-5 md:py-24 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <h2 id="noticed" className="text-balance text-4xl md:text-5xl">What have you noticed?</h2>
            <p className="mt-4 text-pretty">You do not need to know the medical name. Pick the drawing closest to what you see to read about it in plain language.</p>
            <figure className="mt-6 flex items-center gap-4 rounded-lg border border-line bg-white p-4 text-sm">
              <svg viewBox="0 0 64 64" className="size-16 shrink-0 text-ink" aria-hidden="true" fill="none">
                <path d="M32 13 C41 13 47 22 47 33 C47 44 41 53 32 53 C23 53 17 44 17 33 C17 22 23 13 32 13 Z" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2.5 3" />
                <path d="M32 13 L32 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M26 6 L32 2 L38 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <figcaption>
                <strong className="font-semibold">How to read the drawings.</strong> Each head is seen from above, face at the top. The dashed line is a typical head shape. The thick line marks what to look for.
              </figcaption>
            </figure>
            <p className="mt-4 text-sm text-muted">The drawings are a guide and cannot diagnose your baby. If you are worried, ask the clinic.</p>
          </div>

          <div className="space-y-14">
            {GROUPS.map((g) => (
              <div key={g.id} id={g.id} className="scroll-mt-28">
                <h3 className="text-balance text-2xl md:text-[1.75rem]">{g.title}</h3>
                <p className="mt-2 max-w-[60ch] text-pretty text-muted">{g.intro}</p>
                <ul className="topic-grid mt-5">
                  {g.topics.map((t) => (
                    <li key={t.href}>
                      <Link href={t.href} className="topic-tile group">
                        <span className="topic-art">
                          <HeadShapeIcon shape={t.shape} className="size-16" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold leading-snug text-ink">{t.noticed}</span>
                          <span className="mt-1 block text-[0.95rem] text-forest underline decoration-forest/30 underline-offset-4 group-hover:decoration-forest">{t.term}</span>
                        </span>
                        <UiIcon name="arrow" className="topic-arrow size-5 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
                {g.guide && (
                  <Link href={g.guide.href} className="tap mt-4 inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4">
                    {g.guide.label}
                    <UiIcon name="arrow" className="size-4" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* People you will meet (website review, Dec 2026: introduce the named team early, not 6,900px down) */}
      {team.length > 0 && (
        <section aria-labelledby="people" className="border-t border-line bg-white">
          <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 id="people" className="text-balance text-4xl md:text-5xl">The people you will meet</h2>
                <p className="mt-4 text-pretty text-muted">A small, named team looks after every family, from the first call to follow-up.</p>
              </div>
              <Link href="/the-team" className="tap inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4">Meet the whole team<UiIcon name="arrow" className="size-4" /></Link>
            </div>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {team.map(({ slug, role, line, person }) => (
                <li key={slug}>
                  <Link href={`/${slug}`} className="group flex items-center gap-5 lg:block">
                    {person!.portraitUrl && (
                      <Image src={person!.portraitUrl} alt={person!.portraitAlt ?? person!.name} width={480} height={600} sizes="(min-width: 1024px) 380px, 112px" className="aspect-[4/5] w-28 shrink-0 rounded-xl object-cover lg:w-full" />
                    )}
                    <span className="min-w-0 lg:mt-5 lg:block">
                      <span className="block font-display text-2xl leading-tight text-ink group-hover:underline group-hover:underline-offset-4">{person!.name}</span>
                      <span className="mt-1 block font-semibold text-ink">{role}</span>
                      <span className="mt-2 block text-pretty text-muted">{line}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {/* 03 Treatment options */}
      <section aria-labelledby="treatments" className="on-dark bg-ink text-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <div className="max-w-2xl">
            <h2 id="treatments" className="text-balance text-4xl md:text-5xl">Treatment options</h2>
            <p className="mt-4 text-pretty text-white/85">Every child is assessed first. Many babies need no treatment at all. When they do, the team explains which option suits your child and why.</p>
          </div>
          <ul className="mt-10 grid gap-y-10 md:mt-12 md:grid-cols-3 md:divide-x md:divide-white/15">
            {TREATMENTS.map((t) => (
              <li key={t.href} className="grid grid-cols-[4.5rem_1fr] gap-x-4 md:flex md:flex-col md:px-8 md:first:pl-0 md:last:pr-0">
                <HeadShapeIcon shape={t.shape} className="treatment-art row-span-3 size-[4.5rem] text-white md:size-24" />
                <h3 className="text-3xl md:mt-6">{t.title}</h3>
                <p className="mt-3 flex-1 text-pretty text-white/85">{t.body}</p>
                <Link href={t.href} className="tap mt-3 inline-flex justify-self-start items-center gap-2 font-semibold text-mint underline underline-offset-4">
                  {t.link}
                  <UiIcon name="arrow" className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12 border-t border-white/15 pt-8 md:mt-16">
            <h3 className="font-sans text-base font-bold uppercase tracking-wider text-mint">Planning a visit</h3>
            <ul className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
              {PLANNING.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="tap inline-flex items-center gap-2 font-semibold text-white underline underline-offset-4">
                    {l.label}
                    <UiIcon name="arrow" className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 04 Consultations: how it works, then the two ways to be seen */}
      <section aria-labelledby="consult" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 id="consult" className="text-balance text-4xl md:text-5xl">From request to appointment</h2>
              <p className="mt-4 text-pretty">A request is not a booking. The clinic contacts you first, and your appointment is confirmed only when you agree a time together.</p>
            </div>
          </div>
          <ol className="steps mt-8 md:mt-12">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step-mark" aria-hidden="true">
                  <UiIcon name={s.icon} className="size-6" />
                </span>
                <p className="step-num text-sm font-semibold text-forest">Step {i + 1}</p>
                <h3 className="step-title text-2xl">{s.title}</h3>
                <p className="step-body mt-2 text-pretty text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/contact-us#request" className="btn btn-dark">Request a consultation</Link>
            <a href={`tel:${settings.contact.phoneE164}`} className="btn btn-outline"><UiIcon name="phone" className="size-5" />Call the clinic</a>
            <a href={wa} className="btn btn-outline" rel="noopener noreferrer" target="_blank"><UiIcon name="whatsapp" className="size-5" />WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
      </section>

      {/* Most common topics: the photo cards from the previous homepage, Ear Well included */}
      <section aria-labelledby="common" className="bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <div className="max-w-2xl">
            <h2 id="common" className="text-balance text-4xl md:text-5xl">Most common topics</h2>
            <p className="mt-4 text-pretty text-muted">The questions parents ask us most, with photos from the clinic.</p>
          </div>
          <div className="mt-10">
            <CommonTopics published={published} />
          </div>
        </div>
      </section>
      {/* Reviews */}
      <section aria-labelledby="reviews" className="bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <Reviews headingId="reviews" />
        </div>
      </section>

      {/* Short videos from the clinic team (no channel links: Dr Vybhav, 17 Dec 2026) */}
      <section aria-labelledby="home-videos" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <VideoShelf
            videos={videosForPage("/")}
            heading="Questions parents often ask us"
            intro="Short videos from our team on what parents most often want to know. Watch at your own pace, and talk to us whenever you are ready."
            headingId="home-videos"
          />
        </div>
      </section>

      {/* 01 Mission (founder) */}
      <section aria-labelledby="mission" className="on-dark bg-charcoal text-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <div className="max-w-3xl">
            <h2 id="mission" className="text-4xl md:text-5xl">Our mission</h2>
            <p className="mt-3 text-balance font-display text-2xl text-mint md:text-3xl">Why &lsquo;The Head Shape Clinic&rsquo; was born?</p>
          </div>

          <div className="mt-8 grid gap-10 md:mt-14 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:gap-16 lg:gap-24">
            <aside className="md:sticky md:top-28 md:self-start">
              <figure className="flex items-center gap-4 md:block">
                <Image src={FOUNDER_PORTRAIT} alt="Dr Vybhav Deraje, founder of The Head Shape Clinic" width={600} height={600} sizes="(min-width: 768px) 320px, 88px" className="aspect-square w-22 shrink-0 rounded-full object-cover ring-2 ring-mint/70 md:w-full md:rounded-2xl md:ring-1 md:ring-white/15" />
                <figcaption className="md:mt-5">
                  <span className="block font-display text-2xl leading-tight">Dr Vybhav Deraje</span>
                  <span className="mt-1 block text-white/70">Founder, The Head Shape Clinic</span>
                </figcaption>
              </figure>
              <div className="mt-6 hidden flex-col gap-3 md:flex">
                <Link href="/dr-vybhav-deraje" className="btn btn-primary">Meet Dr Vybhav Deraje</Link>
                <Link href="/the-team" className="btn btn-outline">Meet the whole team</Link>
              </div>
            </aside>

            <div className="max-w-[62ch]">
              <p className="text-pretty text-lg text-white/90">
                Our founder, <Link href="/dr-vybhav-deraje" className="underline underline-offset-4">Dr Vybhav Deraje</Link>, has been treating babies with head shape deformities for over 10 years. Over the years, he strongly felt that there is a profound lack of awareness among new parents, the community and even medical professionals regarding head shape issues in infants like positional plagiocephaly, positional brachycephaly and craniosynostosis.
              </p>

              <div className="mt-8 rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10 md:p-7">
                <p className="text-pretty text-white/80">There were stories where concerned parents were inaccurately reassured by medical professionals that</p>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {[
                    "Things would get better by itself",
                    "Wait and watch",
                    "This does not require treatment",
                    "Oh! It is just a cosmetic issue.",
                  ].map((q) => (
                    <li key={q} className="rounded-xl bg-ink/60 px-4 py-3 font-display text-xl italic leading-snug text-white/90">
                      &lsquo;{q}&rsquo;
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-8 text-pretty text-white/90">
                This level of prevalent apathy encouraged Dr Vybhav to start this project of spreading awareness about &lsquo;Flat head syndrome&rsquo; or &lsquo;Abnormal head shape&rsquo; in general, and deformational plagiocephaly, brachycephaly and craniosynostosis in particular.
              </p>

              <blockquote className="my-10 border-l-4 border-mint pl-5 md:my-12 md:pl-8">
                <p className="text-pretty font-display text-2xl leading-snug text-mint md:text-[2rem]">
                  Our mission is to inform, educate and, in specific conditions, treat such head deformities in children, and to increase awareness in the community.
                </p>
              </blockquote>

              <p className="text-pretty text-white/90">
                We are known in the community for expert flat head treatment, advanced helmet therapy services and cutting-edge craniosynostosis surgery in India.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row md:hidden">
                <Link href="/dr-vybhav-deraje" className="btn btn-primary">Meet Dr Vybhav Deraje</Link>
                <Link href="/the-team" className="btn btn-outline">Meet the whole team</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 Visit or learn */}
      <section aria-labelledby="visit" className="bg-paper">
        <div className="mx-auto grid max-w-site gap-12 px-4 py-12 md:grid-cols-2 md:gap-16 md:px-5 md:py-24">
          <div>
            <h2 id="visit" className="text-4xl md:text-5xl">Visit the clinic</h2>
            <p className="mt-4 max-w-prose text-lg">We love our patients and families. People visit us for expert flat head treatment, advanced helmet therapy and craniosynostosis surgery in India.</p>
            {venue?.streetAddress && (
              <div className="mt-6 flex gap-4">
                <UiIcon name="clinic" className="mt-1 size-7 shrink-0 text-forest" />
                <address className="not-italic">
                  <strong className="font-semibold">{venue.name}</strong><br />{venue.streetAddress}<br />{venue.locality} {venue.postalCode}
                </address>
              </div>
            )}
            <p className="mt-4 text-pretty text-muted">Not sure if we see families near you? Call and we will check for you.</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact-us#request" className="btn btn-dark">Request a consultation</Link>
              <Link href="/contact-us#visit" className="btn btn-outline"><UiIcon name="pin" className="size-5" />Directions and contact</Link>
            </div>
          </div>
          <div>
            <h2 className="text-4xl md:text-5xl">For parents</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {articles.items.map((a) => (
                <li key={a.path}>
                  <Link href={a.path} className="group flex items-start justify-between gap-4 py-5">
                    <span>
                      <span className="block text-xl font-semibold leading-snug text-ink group-hover:underline group-hover:underline-offset-4">{a.title}</span>
                      {a.publishedAt && <span className="mt-1 block text-sm text-muted">{a.publishedAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}</span>}
                    </span>
                    <UiIcon name="arrow" className="mt-1.5 size-5 shrink-0 text-forest transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/blog" className="tap mt-4 inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4">All parent resources<UiIcon name="arrow" className="size-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
