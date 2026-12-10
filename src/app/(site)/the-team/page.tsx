import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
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

export default async function TeamPage() {
  const [people, { contact }] = await Promise.all([listPeople(), getSettings()]);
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
        Families usually meet a surgeon for assessment and an orthotist for helmet therapy. Our team manager helps arrange appointments.
      </p>
      <PageCta
        variant="buttons"
        className="mt-6"
        contact={contact}
        copy={DEFAULT_CTA}
      />

      {ROLE_GROUPS.map((g) => {
        const members = people.filter((p) => p.roleType === g.role);
        if (!members.length) return null;
        return (
          <section key={g.role} aria-labelledby={`g-${g.role}`} className="mt-14">
            <h2 id={`g-${g.role}`} className="border-b border-line pb-3 text-3xl">{g.label}</h2>
            <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((p) => (
                <li key={p.slug} className="flex flex-col">
                  {p.portraitUrl && (
                    <Image src={p.portraitUrl} alt={p.portraitAlt ?? `Portrait of ${p.name}`} width={365} height={365} sizes="(min-width: 1024px) 365px, (min-width: 640px) 45vw, 90vw" className="aspect-square w-full rounded-md object-cover grayscale" />
                  )}
                  <h3 className="mt-4 text-2xl">{p.name}</h3>
                  <p className="font-semibold">{p.designation}</p>
                  {p.organisation && <p className="text-muted">{p.organisation}</p>}
                  <Link href={`/${p.slug}`} className="mt-3 font-semibold text-forest underline">
                    Read {p.name}&apos;s profile
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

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
