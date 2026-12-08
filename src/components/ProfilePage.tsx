import Image from "next/image";
import Link from "next/link";
import { Blocks } from "./Blocks";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import type { Person } from "@/lib/content";
import { breadcrumbNode, graph, personId } from "@/lib/jsonld";
import { absoluteUrl, CLINIC_ID, LOCALE } from "@/lib/site";

const RELATED_BY_ROLE: Record<Person["roleType"], { href: string; label: string }[]> = {
  surgeon: [
    { href: "/surgeries", label: "Surgery for craniosynostosis" },
    { href: "/overview", label: "Craniosynostosis overview" },
  ],
  doctor: [{ href: "/surgeries", label: "Surgery for craniosynostosis" }],
  orthotist: [
    { href: "/helmet-therapy", label: "Helmet therapy for babies" },
    { href: "/positional-plagiocephaly", label: "Positional plagiocephaly" },
  ],
  technical: [{ href: "/helmet-therapy", label: "Helmet therapy for babies" }],
  operations: [{ href: "/contact-us", label: "Contact the clinic" }],
};

export function ProfilePage({ person }: { person: Person }) {
  const path = `/${person.slug}`;
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/the-team", label: "The team" },
    { href: path, label: person.name },
  ];
  // Physician markup only for a doctor whose credentials have been verified (TEAM-03, AT-04).
  const physician = person.isPhysician && person.verifiedAt;
  const personNode: Record<string, unknown> = {
    "@type": physician ? ["Person", "IndividualPhysician"] : "Person",
    "@id": personId(person.slug),
    name: person.name,
    jobTitle: person.designation,
    url: absoluteUrl(path),
    image: person.portraitUrl ?? undefined,
    affiliation: { "@id": CLINIC_ID },
    ...(person.languages.length ? { knowsLanguage: person.languages } : {}),
    ...(person.sameAs.length ? { sameAs: person.sameAs } : {}),
    ...(physician ? { practicesAt: { "@id": CLINIC_ID } } : {}),
  };

  return (
    <article className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
      <JsonLd
        data={graph(
          { "@type": "ProfilePage", "@id": `${absoluteUrl(path)}#page`, url: absoluteUrl(path), name: person.name, inLanguage: LOCALE, mainEntity: { "@id": personId(person.slug) } },
          personNode,
          breadcrumbNode(path, crumbs),
        )}
      />
      <Breadcrumbs items={crumbs} />
      <div className="grid gap-10 md:grid-cols-[280px_minmax(0,1fr)]">
        <div>
          {person.portraitUrl ? (
            <Image src={person.portraitUrl} alt={person.portraitAlt ?? `Portrait of ${person.name}`} width={560} height={560} sizes="(min-width: 768px) 280px, 70vw" className="aspect-square w-full max-w-72 rounded-md object-cover grayscale" priority />
          ) : null}
        </div>
        <div>
          <h1 className="text-[2.25rem] md:text-[3rem]">{person.name}</h1>
          <p className="mt-2 text-xl">{person.designation}</p>
          {person.organisation && <p className="text-muted">{person.organisation}</p>}

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {person.qualifications.length > 0 && (
              <div><dt className="font-bold">Qualifications</dt><dd><ul className="list-disc pl-5">{person.qualifications.map((q) => <li key={q}>{q}</li>)}</ul></dd></div>
            )}
            {person.areasOfPractice.length > 0 && (
              <div><dt className="font-bold">Areas of practice</dt><dd>{person.areasOfPractice.join(", ")}</dd></div>
            )}
            {person.languages.length > 0 && (
              <div><dt className="font-bold">Languages</dt><dd>{person.languages.join(", ")}</dd></div>
            )}
            {person.locations.length > 0 && (
              <div><dt className="font-bold">Locations</dt><dd>{person.locations.join(", ")}</dd></div>
            )}
          </dl>

          <div className="mt-8"><Blocks blocks={person.bio} /></div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact-us#request" className="btn btn-dark">Request a consultation</Link>
            <Link href="/the-team" className="btn btn-outline">Back to the team</Link>
          </div>
          <nav aria-labelledby="rel" className="mt-10 border-t border-line pt-6">
            <h2 id="rel" className="font-sans text-base font-bold">Related</h2>
            <ul className="mt-2 space-y-1">
              {RELATED_BY_ROLE[person.roleType].map((l) => <li key={l.href}><Link className="text-forest underline" href={l.href}>{l.label}</Link></li>)}
            </ul>
          </nav>
        </div>
      </div>
    </article>
  );
}
