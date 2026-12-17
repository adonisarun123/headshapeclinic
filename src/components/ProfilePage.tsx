import Image from "next/image";
import Link from "next/link";
import { ProfileBio } from "./ProfileBio";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { UiIcon } from "./icons/UiIcon";
import { getSettings, type Person } from "@/lib/content";
import { whatsappHref } from "@/lib/cta";
import { bioWithoutRepeats } from "@/lib/profile";
import { videosForProfile } from "@/lib/videos";
import { VideoShelf } from "./VideoShelf";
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

  const vids = videosForProfile(person.slug, person.roleType);
  const canSee = ["surgeon", "doctor", "orthotist"].includes(person.roleType);
  const bio = bioWithoutRepeats(person.bio, person.qualifications);
  // When the bio already lists education with dates, the sidebar would repeat it.
  const quals = bio.some((b) => b.type === "heading" && /^education/i.test(b.text)) ? [] : person.qualifications;
  const hasAside = quals.length > 0 || person.sameAs.length > 0;
  const wa = whatsappHref(contact.whatsapp, `Hello, I would like to ask about a consultation with ${person.name}.`);
  const facts = [
    ...(person.locations.length ? [{ label: "Locations", value: person.locations.join(", ") }] : []),
    ...(person.languages.length ? [{ label: "Languages", value: person.languages.join(", ") }] : []),
  ];

  return (
    <article>
      <JsonLd
        data={graph(
          { "@type": "ProfilePage", "@id": `${absoluteUrl(path)}#page`, url: absoluteUrl(path), name: person.name, inLanguage: LOCALE, mainEntity: { "@id": personId(person.slug) } },
          personNode,
          breadcrumbNode(path, crumbs),
        )}
      />

      {/* Introduction: who they are and how to see them */}
      <header className="border-b border-line bg-white">
        <div className="mx-auto max-w-site px-4 pb-10 pt-4 md:px-5 md:pb-16 md:pt-6">
          <Breadcrumbs items={crumbs} />
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:gap-14">
            {person.portraitUrl ? (
              <Image src={person.portraitUrl} alt={person.portraitAlt ?? `Portrait of ${person.name}`} width={960} height={1200} sizes="(min-width: 768px) 320px, 70vw" className="aspect-[4/5] w-2/3 max-w-80 rounded-2xl bg-white object-cover ring-1 ring-line md:w-full md:max-w-none" priority />
            ) : null}
            <div>
              <h1 className="text-balance text-[2.5rem] leading-[1.05] md:text-[3.5rem]">{person.name}</h1>
              <p className="mt-3 text-balance font-display text-2xl text-forest md:text-[1.75rem]">{person.designation}</p>
              {person.organisation && <p className="mt-1 text-pretty text-muted">{person.organisation}</p>}

              {person.areasOfPractice.length > 0 && (
                <ul aria-label="Areas of practice" className="mt-6 flex flex-wrap gap-2">
                  {person.areasOfPractice.map((a) => (
                    <li key={a} className="rounded-full bg-mint/60 px-3.5 py-1.5 text-sm font-semibold text-ink">{a}</li>
                  ))}
                </ul>
              )}

              {facts.length > 0 && (
                <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt className="text-sm text-muted">{f.label}</dt>
                      <dd className="font-semibold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="no-print mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/contact-us#request" className="btn btn-dark" data-event="cta_click" data-cta="profile_top">Request a consultation</Link>
                <a href={`tel:${contact.phoneE164}`} className="btn btn-outline" data-event="contact_click" data-channel="phone"><UiIcon name="phone" className="size-5" />Call {contact.phoneDisplay}</a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Biography with a facts panel */}
      <div className="bg-paper">
        <div className={`mx-auto grid max-w-site gap-10 px-4 py-12 md:gap-16 md:px-5 md:py-20 ${hasAside ? "md:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
          <section aria-labelledby="about-h" className={`min-w-0 ${hasAside ? "max-w-3xl" : "max-w-4xl"}`}>
            <h2 id="about-h" className="text-3xl md:text-4xl">About {person.name}</h2>
            <div className="mt-6"><ProfileBio blocks={bio} /></div>
          </section>

          {hasAside && (
            <aside className="md:sticky md:top-28 md:self-start">
              <div className="rounded-2xl border border-line bg-white p-6">
                {quals.length > 0 && (
                  <section aria-labelledby="qual-h">
                    <h2 id="qual-h" className="text-2xl">Qualifications</h2>
                    <ul className="mt-4 space-y-3">
                      {quals.map((q) => (
                        <li key={q} className="border-l-2 border-forest pl-3 text-pretty">{q}</li>
                      ))}
                    </ul>
                  </section>
                )}
                {person.sameAs.length > 0 && (
                  <section aria-labelledby="connect-h" className={quals.length > 0 ? "mt-8 border-t border-line pt-6" : ""}>
                    <h2 id="connect-h" className="text-2xl">Connect with {person.name}</h2>
                    <ul className="mt-4 flex flex-wrap gap-2">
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
              </div>
            </aside>
          )}
        </div>
      </div>

      <div className="bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-5 md:py-16">
          <VideoShelf videos={vids.videos} heading={vids.own ? `Videos with ${person.name}` : "Videos from the clinic"} headingId="profile-videos" />
        </div>
      </div>

      {/* One closing call to action, then related reading */}
      <div className="no-print on-dark bg-charcoal text-white">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between md:px-5 md:py-16">
          <div className="max-w-xl">
            <h2 className="text-balance text-3xl md:text-4xl">{canSee ? `Would you like to see ${person.name}?` : "Talk to the clinic"}</h2>
            <p className="mt-3 text-pretty text-white/85">Send a request and the clinic will call you to agree a time. A request is not a booking.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:shrink-0">
            <Link href="/contact-us#request" className="btn btn-primary" data-event="cta_click" data-cta="profile">Request a consultation</Link>
            <a href={wa} className="btn btn-outline" rel="noopener noreferrer" target="_blank" data-event="contact_click" data-channel="whatsapp"><UiIcon name="whatsapp" className="size-5" />WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
      </div>

      <nav aria-labelledby="rel" className="no-print bg-white">
        <div className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
          <h2 id="rel" className="text-2xl">Related</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...RELATED_BY_ROLE[person.roleType], { href: "/the-team", label: "Meet the whole team" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 font-semibold text-forest hover:border-forest">
                  {l.label}
                  <UiIcon name="arrow" className="size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </article>
  );
}
