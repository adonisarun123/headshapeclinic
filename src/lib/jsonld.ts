import { absoluteUrl, CANONICAL_ORIGIN, CLINIC_ID, CLINIC_NAME, LOCALE, WEBSITE_ID } from "./site";
import type { SiteSettings } from "./content";
import type { Crumb } from "@/components/Breadcrumbs";
import type { FaqItem } from "./blocks";

type Node = Record<string, unknown>;

/** Serialise JSON-LD safely: escape <, >, & and line separators so it cannot break out of the script tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function graph(...nodes: (Node | null | undefined | false)[]) {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

export function websiteNode(): Node {
  return { "@type": "WebSite", "@id": WEBSITE_ID, url: `${CANONICAL_ORIGIN}/`, name: CLINIC_NAME, inLanguage: LOCALE, publisher: { "@id": CLINIC_ID } };
}

type Venue = { name: string; streetAddress: string | null; locality: string; region: string | null; postalCode: string | null; country: string; hours: { days: string[]; opens: string; closes: string }[] | null; lat: number | null; lng: number | null; mapUrl: string | null };

/** Full clinic entity: emitted on Home and Contact only; other pages reference it by @id. */
export function clinicNode(settings: SiteSettings, venue: Venue | null, opts: { availableService?: Node[] } = {}): Node {
  const node: Node = {
    "@type": "MedicalClinic",
    "@id": CLINIC_ID,
    name: CLINIC_NAME,
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/brand/logo.jpg`,
    image: `${CANONICAL_ORIGIN}/brand/logo.jpg`,
    telephone: settings.contact.phoneE164,
  };
  if (venue?.streetAddress) {
    node.address = {
      "@type": "PostalAddress",
      streetAddress: venue.streetAddress,
      addressLocality: venue.locality,
      addressRegion: venue.region ?? undefined,
      postalCode: venue.postalCode ?? undefined,
      addressCountry: venue.country,
    };
  }
  if (venue?.lat != null && venue?.lng != null) node.geo = { "@type": "GeoCoordinates", latitude: venue.lat, longitude: venue.lng };
  if (venue?.mapUrl) node.hasMap = venue.mapUrl;
  if (venue?.hours?.length) {
    node.openingHoursSpecification = venue.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes }));
  }
  if (settings.social.length) node.sameAs = settings.social.map((s) => s.url);
  if (opts.availableService?.length) node.availableService = opts.availableService;
  return node;
}

export function webPageNode(path: string, name: string, description: string, type = "WebPage", extra: Node = {}): Node {
  return {
    "@type": type,
    "@id": `${absoluteUrl(path)}#page`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: LOCALE,
    isPartOf: { "@id": WEBSITE_ID },
    ...extra,
  };
}

export function breadcrumbNode(path: string, crumbs: Crumb[]): Node | null {
  if (crumbs.length < 2) return null;
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: absoluteUrl(c.href) })),
  };
}

export function faqNode(path: string, items: FaqItem[]): Node | null {
  if (!items.length) return null;
  const text = (it: FaqItem) => it.a.map((a) => (a.type === "paragraph" ? a.text : a.items.join("; "))).join(" ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: text(it) } })),
  };
}

export function personId(slug: string) {
  return `${absoluteUrl(`/${slug}`)}#person`;
}
