import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { CommonTopics } from "@/components/CommonTopics";
import { ConsultationOptions } from "@/components/ConsultationOptions";
import { IntroVideo } from "@/components/IntroVideo";
import { SiteVideo } from "@/components/SiteVideo";
import { PageCta } from "@/components/PageCta";
import { Reviews } from "@/components/Reviews";
import { HeadShapeIcon, type HeadShape } from "@/components/icons/HeadShapeIcon";
import { UiIcon, type UiIconName } from "@/components/icons/UiIcon";
import { getClinicVenue, getCoverage, getSettings, listArticles, listPublishedPages } from "@/lib/content";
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

const QUICK: { shape: HeadShape; label: string; href: string }[] = [
  { shape: "plagiocephaly", label: "A flat spot", href: "#flat-head" },
  { shape: "metopic", label: "An unusual shape from birth", href: "#from-birth" },
  { shape: "ear", label: "Ear shape", href: "#ear-well" },
];

const TREATMENTS: { shape: HeadShape; title: string; body: string; href: string; link: string }[] = [
  { shape: "helmet", title: "Helmet therapy", body: "A custom cranial helmet gently guides head growth over a few months, after an assessment by our orthotists.", href: "/helmet-therapy", link: "How helmet therapy works" },
  { shape: "surgery", title: "Surgery", body: "Open, endoscopic and spring-assisted operations for craniosynostosis, planned by the craniofacial team with partner hospitals.", href: "/surgeries", link: "Surgical options explained" },
  { shape: "ear-moulding", title: "Ear Well System", body: "Non-surgical ear moulding for newborn ear shape differences, started in the first weeks of life. No cuts, no surgery.", href: "/ear-well-system", link: "About the Ear Well System" },
];

const EAR_FACTS: { title: string; text: string }[] = [
  { title: "Non surgical", text: "Uses a moulding device. No cuts. No surgery. Avoids future surgery." },
  { title: "4 to 6 weeks of treatment", text: "Quick results: 93 to 95% when treatment starts within the first 14 days of birth." },
  { title: "Real results", text: "Proven outcomes: over 600,000 babies have already benefited from Ear Well." },
];

const STEPS: { icon: UiIconName; title: string; body: string }[] = [
  { icon: "form", title: "Send a short request", body: "Your name, phone number and city. No medical history is needed at this stage." },
  { icon: "phone", title: "The clinic calls you", body: "To understand what you have noticed and agree a time that suits you." },
  { icon: "calendar", title: "Your baby is assessed", body: "In person at a clinic, or by video if you live further away." },
  { icon: "clipboard", title: "You get a clear plan", body: "The team explains whether any treatment is needed and which options suit your child." },
];

export default async function HomePage() {
  const [settings, venue, articles, helmetCoverage, publishedPages] = await Promise.all([
    getSettings(),
    getClinicVenue(),
    listArticles({ perPage: 3 }),
    getCoverage("helmet-therapy"),
    listPublishedPages(),
  ]);
  const published = new Set(publishedPages.map((p) => p.path));
  const helmetCities = helmetCoverage.filter((c) => c.mode === "in_person").map((c) => c.city);
  const wa = `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(settings.contact.whatsappGreeting)}`;

  return (
    <>
      <JsonLd data={graph(websiteNode(), webPageNode("/", TITLE, DESCRIPTION, "WebPage", { about: { "@id": "https://theheadshapeclinic.com/#clinic" } }), clinicNode(settings, venue))} />

      {/* Hero */}
      <section className="on-dark relative isolate overflow-hidden bg-ink text-white">
        {/* Phone: the photo sits above the text so the baby's face stays clear of type (PRD media rule). */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[36svh] min-h-56 md:inset-0 md:h-auto">
          <Image
            src={HERO_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-photo object-cover object-[38%_42%] opacity-75 grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/10 via-ink/25 to-ink md:bg-gradient-to-r md:from-ink/90 md:via-ink/50 md:to-transparent" />
        </div>
        <div className="mx-auto flex max-w-site flex-col px-4 pb-10 pt-[max(13rem,30svh)] md:min-h-[min(84svh,700px)] md:justify-center md:px-5 md:py-24">
          <h1 className="rise-text max-w-xl text-balance text-[2.5rem] leading-[1.04] md:text-[4rem]" style={{ "--d": "60ms" } as React.CSSProperties}>
            Caring for little heads!
          </h1>
          <p className="rise-text mt-4 max-w-md text-lg text-white/90 md:text-xl" style={{ "--d": "160ms" } as React.CSSProperties}>
            Assessment and care for babies with head shape concerns.
          </p>
          <div className="rise mt-6 flex flex-col gap-3 sm:flex-row md:mt-8" style={{ "--d": "260ms" } as React.CSSProperties}>
            <Link href="/contact-us#request" className="btn btn-primary">Request a consultation</Link>
            <a href={`tel:${settings.contact.phoneE164}`} className="btn btn-outline">
              <UiIcon name="phone" className="size-5" />
              Call {settings.contact.phoneDisplay}
            </a>
          </div>

          <nav aria-label="Start with what you have noticed" className="rise mt-8 md:mt-14" style={{ "--d": "380ms" } as React.CSSProperties}>
            <p className="text-sm font-semibold text-white/80">Not sure where to start? I have noticed…</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {QUICK.map((q) => (
                <li key={q.href}>
                  <a href={q.href} className="quick-chip">
                    <HeadShapeIcon shape={q.shape} className="size-7" />
                    {q.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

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

      {/* Most common topics: the photo cards from the previous homepage */}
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


      {/* Ear Well System: the clinic's newborn ear treatment, with the same facts, photo and video as the previous Ear Well page */}
      <section id="ear-well" aria-labelledby="ear-well-h" className="scroll-mt-24 border-t border-line bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-forest">Ear treatment for newborns</p>
              <h2 id="ear-well-h" className="mt-2 text-balance text-4xl md:text-5xl">Ear Well System: correcting ear shape without surgery</h2>
              <p className="mt-4 text-pretty text-lg">
                EarWell is a non-surgical, painless alternative to childhood ear surgery that corrects deformed and malformed ears in newborns.
                The Head Shape Clinic provides this service in Bengaluru.
              </p>
            </div>
            <Link href="/ear-well-system" className="btn btn-dark self-start lg:self-end">Read about the Ear Well System</Link>
          </div>

          <figure className="mt-10 overflow-hidden rounded-xl border border-line bg-white">
            <Image src="/images/legacy/earwell-banner.jpg" alt="The EarWell transformation in five steps: before treatment, three treatment stages, and the ear after treatment" width={2560} height={983} sizes="(min-width: 1200px) 1200px, 100vw" className="h-auto w-full" />
          </figure>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
            <div>
              <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                {EAR_FACTS.map((f) => (
                  <li key={f.title} className="rounded-lg border border-line bg-paper p-5">
                    <p className="font-display text-2xl font-semibold leading-tight">{f.title}</p>
                    <p className="mt-1 text-muted">{f.text}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-pretty">
                Prominent or bat ear, cryptotia (cup ear), Stahl ear and folded ear are some of the shapes that can be treated.
                Treatment works best when it starts within the first 14 days after birth, so contact the clinic early.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/contact-us#request" className="btn btn-primary" data-event="cta_click" data-cta="home_ear_well">Ask about ear correction</Link>
                <a href="/docs/earwell-brochure.pdf" className="btn btn-outline" download>Download the brochure (PDF)</a>
              </div>
            </div>
            <SiteVideo
              src="/media/earwell-intro.mp4"
              poster="/media/earwell-intro.jpg"
              title="Ear Well: infant ear correction system"
              caption="A short video showing how the Ear Well System is fitted (about 1 minute)."
            />
          </div>
        </div>
      </section>

      {/* Intro video */}
      <section aria-labelledby="intro-video" className="on-dark bg-charcoal text-white">
        <div className="mx-auto grid max-w-site items-center gap-10 px-4 py-12 md:px-5 md:py-24 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
          <div>
            <h2 id="intro-video" className="text-balance text-4xl md:text-5xl">The clinic in 41 seconds</h2>
            <p className="mt-4 text-pretty text-white/85">A short look at flat head shape, how a custom helmet helps, and how to reach us.</p>
            <Link href="/helmet-therapy" className="tap mt-4 inline-flex items-center gap-2 font-semibold text-mint underline underline-offset-4">
              Read about helmet therapy
              <UiIcon name="arrow" className="size-4" />
            </Link>
          </div>
          <IntroVideo />
        </div>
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
                <strong className="font-semibold">How to read the drawings.</strong> Each head is seen from above, face at the top. The dashed line is a typical head shape. The green line marks what to look for.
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
            <PageCta
              variant="band"
              contact={settings.contact}
              copy={{
                heading: "Not sure which drawing matches your baby?",
                body: "The drawings cannot diagnose your baby. Send a request or message the clinic, and a clinician will help you work out the next step.",
                request: "Request a head shape assessment",
                whatsapp: "Hello, I would like to ask about my baby's head shape.",
              }}
            />
          </div>
        </div>
      </section>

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
          <div className="mt-14 flex flex-col gap-4 border-t border-white/15 pt-10 md:flex-row md:items-center md:justify-between">
            <p className="max-w-xl text-pretty text-lg text-white/90">Not sure which option suits your child? The team assesses every baby first.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/contact-us#request" className="btn btn-primary" data-event="cta_click" data-cta="home_treatments">Request an assessment</Link>
              <a href={`tel:${settings.contact.phoneE164}`} className="btn btn-outline" data-event="contact_click" data-channel="phone"><UiIcon name="phone" className="size-5" />Call the clinic</a>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section aria-labelledby="reviews" className="bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-24">
          <Reviews headingId="reviews" />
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
          <div className="mt-16 border-t border-line pt-12">
            <h3 className="text-3xl">Two ways to be seen</h3>
            <ConsultationOptions settings={settings} />
          </div>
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
            {helmetCities.length > 0 && (
              <>
                <h3 className="mt-8 font-sans text-base font-bold">Helmet therapy is available in</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {helmetCities.map((c) => (
                    <li key={c} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[0.95rem]">
                      <UiIcon name="pin" className="size-4 text-forest" />{c}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="mt-4 text-pretty text-muted">Not sure if we see families near you? Call and we will check for you.</p>
            {settings.social.length > 0 && (
              <>
                <h3 className="mt-8 font-sans text-base font-bold">Connect with us</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {settings.social.map((so) => (
                    <li key={so.url}>
                      <a href={so.url} rel="noopener noreferrer" target="_blank" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 font-semibold text-forest hover:border-forest">
                        {so.label}<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}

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
