import Image from "next/image";
import Link from "next/link";
import { Blocks } from "./Blocks";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { UiIcon } from "./icons/UiIcon";
import { getSettings, type Person } from "@/lib/content";
import { whatsappHref } from "@/lib/cta";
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

/** A readable name for a profile link, from its host. */
export function linkLabel(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const known: Record<string, string> = { "facebook.com": "Facebook", "instagram.com": "Instagram", "youtube.com": "YouTube", "linkedin.com": "LinkedIn", "x.com": "X", "twitter.com": "X" };
    return known[host] ?? host;
  } catch {
    return url;
  }
}

export async function ProfilePage({ person }: { person: Person }) {
  const { contact } = await getSettings();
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
            <Image src={person.portraitUrl} alt={person.portraitAlt ?? `Portrait of ${person.name}`} width={560} height={560} sizes="(min-width: 768px) 280px, 70vw" className="aspect-square w-full max-w-72 rounded-md object-cover" priority />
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

          {person.sameAs.length > 0 && (
            <section aria-labelledby="connect-h" className="mt-8">
              <h2 id="connect-h" className="text-2xl">Connect with {person.name}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {person.sameAs.map((url) => (
                  <li key={url}>
                    <a href={url} rel="noopener noreferrer" target="_blank" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 font-semibold text-forest hover:border-forest">
                      {linkLabel(url)}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="no-print on-dark mt-8 rounded-md bg-charcoal p-6 text-white md:p-8">
            <h2 className="text-2xl md:text-3xl">{["surgeon", "doctor", "orthotist"].includes(person.roleType) ? `Would you like to see ${person.name}?` : "Talk to the clinic"}</h2>
            <p className="mt-2 text-white/85">Send a request and the clinic will call you to agree a time. A request is not a booking.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/contact-us#request" className="btn btn-primary" data-event="cta_click" data-cta="profile">Request a consultation</Link>
              <a href={whatsappHref(contact.whatsapp, `Hello, I would like to ask about a consultation with ${person.name}.`)} className="btn btn-outline" rel="noopener noreferrer" target="_blank" data-event="contact_click" data-channel="whatsapp"><UiIcon name="whatsapp" className="size-5" />WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
              <Link href="/the-team" className="btn btn-outline">Back to the team</Link>
            </div>
          </div>

          <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/contact-us#request" className="btn btn-dark" data-event="cta_click" data-cta="profile_top">Request a consultation</Link>
            <a href={`tel:${contact.phoneE164}`} className="btn btn-outline" data-event="contact_click" data-channel="phone"><UiIcon name="phone" className="size-5" />Call {contact.phoneDisplay}</a>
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
