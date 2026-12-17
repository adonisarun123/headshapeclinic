import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { VideoShelf } from "@/components/VideoShelf";
import { videosForPage } from "@/lib/videos";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PageCta } from "@/components/PageCta";
import { DEFAULT_CTA } from "@/lib/cta";
import { getSettings, listPeople, ROLE_GROUPS } from "@/lib/content";
import { breadcrumbNode, graph, personId, webPageNode } from "@/lib/jsonld";
import { absoluteUrl, CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Meet the Craniofacial and Orthotic Team | ${CLINIC_NAME}`;
const DESCRIPTION = "Meet the surgeons, doctors, orthotists and support team who care for babies with head shape concerns at The Head Shape Clinic and its partner hospitals.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/the-team" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/the-team", images: DEFAULT_OG_IMAGES },
};

/** The partner logos shown on the previous team page. */
const PARTNERS: { src: string; name: string; width: number; height: number }[] = [
  { src: "/images/legacy/partner-aster.jpg", name: "Aster Whitefield Hospital", width: 360, height: 140 },
  { src: "/images/legacy/partner-surya.jpg", name: "Surya Hospitals", width: 400, height: 400 },
  { src: "/images/legacy/partner-orthomerica.jpg", name: "Orthomerica", width: 639, height: 173 },
  { src: "/images/legacy/partner-starband.jpg", name: "STARband", width: 377, height: 139 },
  { src: "/images/legacy/partner-earwell.webp", name: "EarWell", width: 640, height: 150 },
  { src: "/images/legacy/partner-bumi.svg", name: "Bumi", width: 240, height: 120 },
];

/** Dr Vybhav (Dec 2026): he and Pradeep lead the clinic, so they open the page, ahead of the role groups. */
const LEADS = ["dr-vybhav-deraje", "pradeep-kumar"];

export default async function TeamPage() {
  const [all, { contact }] = await Promise.all([listPeople(), getSettings()]);
  const leads = LEADS.map((slug) => all.find((p) => p.slug === slug)).filter((p): p is (typeof all)[number] => !!p);
  const people = [...leads, ...all.filter((p) => !LEADS.includes(p.slug))];
  const crumbs = [{ href: "/", label: "Home" }, { href: "/the-team", label: "The team" }];
  return (
    <div className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
      <JsonLd
        data={graph(
          webPageNode("/the-team", "The team", DESCRIPTION, "CollectionPage", {
            mainEntity: {
              "@type": "ItemList",
              itemListElement: people.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/${p.slug}`), item: { "@id": personId(p.slug) } })),
            },
          }),
          breadcrumbNode("/the-team", crumbs),
        )}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-[2.25rem] md:text-[3.25rem]">The team</h1>
      <p className="mt-4 max-w-[60ch] text-xl">
        Families usually meet a clinician for assessment and an orthotist for helmet therapy. Our team manager helps arrange appointments.
      </p>
      <PageCta
        variant="buttons"
        className="mt-6"
        contact={contact}
        copy={DEFAULT_CTA}
      />

      {leads.length > 0 && (
        <section aria-labelledby="g-leads" className="mt-14">
          <h2 id="g-leads" className="text-3xl md:text-4xl">Leading the clinic</h2>
          {/* The two people who lead the clinic get the largest portraits on the page (Dr Vybhav, 17 Dec 2026). */}
          <ul className="mt-8 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {leads.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`} className="team-lead group grid h-full overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-[minmax(0,15rem)_1fr] xl:grid-cols-[minmax(0,20rem)_1fr]">
                  {p.portraitUrl ? (
                    <Image src={p.portraitUrl} alt={p.portraitAlt ?? `Portrait of ${p.name}`} width={960} height={1200} sizes="(min-width: 1280px) 320px, (min-width: 640px) 240px, 100vw" className="aspect-[4/5] w-full object-cover" priority />
                  ) : (
                    <span aria-hidden="true" className="aspect-[4/5] w-full bg-line" />
                  )}
                  <span className="flex flex-col justify-end gap-1 p-6 md:p-8">
                    <span className="font-display text-[1.75rem] font-semibold leading-tight text-ink md:text-[2rem]">{p.name}</span>
                    <span className="font-semibold leading-snug">{p.designation}</span>
                    {p.organisation && <span className="text-pretty leading-snug text-muted">{p.organisation}</span>}
                    <span className="mt-4 inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4 group-hover:no-underline">
                      Read profile<span className="sr-only">: {p.name}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ROLE_GROUPS.map((g) => {
        const members = people.filter((p) => p.roleType === g.role && !LEADS.includes(p.slug));
        if (!members.length) return null;
        return (
          <section key={g.role} aria-labelledby={`g-${g.role}`} className="mt-16">
            <h2 id={`g-${g.role}`} className="border-b border-line pb-3 text-2xl md:text-3xl">{g.label}</h2>
            {/* Every portrait in a group is the same size and crop, and smaller than the two leads above: two per row on phones, five on wide screens. */}
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6 lg:grid-cols-5">
              {members.map((p) => (
                <li key={p.slug}>
                  <Link href={`/${p.slug}`} className="team-card group block">
                    {p.portraitUrl ? (
                      <Image src={p.portraitUrl} alt={p.portraitAlt ?? `Portrait of ${p.name}`} width={960} height={1200} sizes="(min-width: 1024px) 220px, (min-width: 768px) 23vw, 45vw" className="aspect-[4/5] w-full rounded-xl border border-line object-cover" />
                    ) : (
                      <span aria-hidden="true" className="block aspect-[4/5] w-full rounded-xl bg-line" />
                    )}
                    <span className="mt-3 block font-display text-xl font-semibold leading-tight text-ink group-hover:underline">{p.name}</span>
                    <span className="mt-1 block text-[0.95rem] font-semibold leading-snug">{p.designation}</span>
                    {p.organisation && <span className="mt-0.5 block text-[0.95rem] leading-snug text-muted">{p.organisation}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <VideoShelf videos={videosForPage("/the-team")} heading="Videos from the team" headingId="team-videos" className="mt-20" />

      <section aria-labelledby="partners-h" className="mt-16">
        <h2 id="partners-h" className="border-b border-line pb-3 text-2xl md:text-3xl">Our partners</h2>
        <ul className="logo-strip mt-6">
          {PARTNERS.map((p) => (
            <li key={p.name}>
              <span className="logo-tile">
                <Image src={p.src} alt={p.name} width={p.width} height={p.height} sizes="12rem" className="h-14 w-auto max-w-full object-contain md:h-16" />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <PageCta
        variant="band"
        className="mt-16"
        contact={contact}
        copy={{
          heading: "Not sure who you need to see?",
          body: "Send a request and the clinic will guide you to the right person.",
          request: "Request a call back",
          whatsapp: "Hello, I would like help choosing who to see at the clinic.",
        }}
      />
    </div>
  );
}
