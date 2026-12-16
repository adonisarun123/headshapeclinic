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
import { absoluteUrl, CLINIC_NAME } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Meet the Craniofacial and Orthotic Team | ${CLINIC_NAME}`;
const DESCRIPTION = "Meet the surgeons, doctors, orthotists and support team who care for babies with head shape concerns at The Head Shape Clinic and its partner hospitals.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/the-team" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/the-team" },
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
          <h2 id="g-leads" className="border-b border-line pb-3 text-3xl">Leading the Clinic</h2>
          <ul className="mt-6 grid gap-8 md:grid-cols-2">
            {leads.map((p) => (
              <li key={p.slug} className="grid grid-cols-[7.5rem_1fr] items-start gap-x-5 sm:grid-cols-[11rem_1fr] md:gap-x-6">
                {p.portraitUrl ? (
                  <Image src={p.portraitUrl} alt={p.portraitAlt ?? `Portrait of ${p.name}`} width={365} height={456} sizes="(min-width: 640px) 176px, 120px" className="row-span-4 aspect-[4/5] w-full rounded-xl bg-paper object-cover object-top" priority />
                ) : (
                  <span aria-hidden="true" className="row-span-4 aspect-[4/5] w-full rounded-xl bg-line" />
                )}
                <h3 className="text-2xl md:text-[1.75rem]">{p.name}</h3>
                <p className="font-semibold leading-snug">{p.designation}</p>
                {p.organisation && <p className="text-muted leading-snug">{p.organisation}</p>}
                <Link href={`/${p.slug}`} className="tap mt-1 self-start font-semibold text-forest underline">
                  Read {p.name}&apos;s profile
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
          <section key={g.role} aria-labelledby={`g-${g.role}`} className="mt-14">
            <h2 id={`g-${g.role}`} className="border-b border-line pb-3 text-3xl">{g.label}</h2>
            {/* Phones: a compact row per person (small portrait beside the name) so the list is not one long column of photos. */}
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {members.map((p) => (
                <li key={p.slug} className="grid grid-cols-[6.5rem_1fr] items-start gap-x-4 sm:flex sm:flex-col">
                  {p.portraitUrl ? (
                    <Image src={p.portraitUrl} alt={p.portraitAlt ?? `Portrait of ${p.name}`} width={365} height={456} sizes="(min-width: 1024px) 365px, (min-width: 640px) 45vw, 104px" className="row-span-4 aspect-[4/5] w-full rounded-xl bg-paper object-cover object-top" />
                  ) : (
                    <span aria-hidden="true" className="row-span-4 aspect-[4/5] w-full rounded-xl bg-line sm:hidden" />
                  )}
                  <h3 className="text-xl sm:mt-4 sm:text-2xl">{p.name}</h3>
                  <p className="font-semibold leading-snug">{p.designation}</p>
                  {p.organisation && <p className="text-muted leading-snug">{p.organisation}</p>}
                  <Link href={`/${p.slug}`} className="tap mt-1 self-start font-semibold text-forest underline sm:mt-2">
                    <span className="sm:hidden">View profile<span className="sr-only">: {p.name}</span></span>
                    <span className="hidden sm:inline">Read {p.name}&apos;s profile</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <VideoShelf videos={videosForPage("/the-team")} heading="Videos from the Team" headingId="team-videos" className="mt-16" />

      <section aria-labelledby="partners-h" className="mt-16">
        <h2 id="partners-h" className="border-b border-line pb-3 text-3xl">Our Partners</h2>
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
