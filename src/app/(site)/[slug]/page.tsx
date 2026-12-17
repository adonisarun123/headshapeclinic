import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { ProfilePage } from "@/components/ProfilePage";
import { getPerson, getPublishedPage, listPeople, listPublishedPages } from "@/lib/content";
import { RESERVED_SEGMENTS } from "@/lib/legacy-routes";
import { CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

/** Root-level slug resolver that preserves legacy paths (PRD routing boundary). */
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const [pages, people] = await Promise.all([listPublishedPages(), listPeople()]);
    return [
      ...pages.filter((p) => p.path.split("/").length === 2).map((p) => ({ slug: p.path.slice(1) })),
      ...people.map((p) => ({ slug: p.slug })),
    ];
  } catch {
    return [];
  }
}

async function resolve(slug: string) {
  if (RESERVED_SEGMENTS.has(slug) || !/^[a-z0-9-]+$/.test(slug)) return null;
  const page = await getPublishedPage(`/${slug}`);
  if (page) {
    const parent = page.parentPath ? await getPublishedPage(page.parentPath) : null;
    return { kind: "page" as const, page, parentLabel: parent?.navLabel ?? undefined };
  }
  const person = await getPerson(slug);
  if (person) return { kind: "person" as const, person };
  return null;
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolve(slug);
  if (!r) return {};
  if (r.kind === "person") {
    const p = r.person;
    const title = `${p.name}, ${p.designation} | ${CLINIC_NAME}`;
    // Lower-case only the role ("Orthotist and Prosthetist"), never a place after it ("Kochi in-charge").
    const [role, ...where] = p.designation.split(", ");
    const designation = [role.toLowerCase(), ...where].join(", ");
    const description = p.seoDescription ?? `${p.name} is ${/^[aeiou]/i.test(role) ? "an" : "a"} ${designation} with The Head Shape Clinic. Read about their qualifications and request a consultation.`;
    return {
      title, description, alternates: { canonical: `/${slug}` },
      openGraph: { title, description, url: `/${slug}`, type: "profile", images: p.portraitUrl ? [{ url: p.portraitUrl, alt: p.portraitAlt ?? p.name }] : DEFAULT_OG_IMAGES },
    };
  }
  const rev = r.page.revision;
  const title = rev.seoTitle ?? `${rev.title} | ${CLINIC_NAME}`;
  const description = rev.seoDescription ?? rev.summary;
  return {
    title,
    description,
    alternates: { canonical: r.page.path },
    robots: r.page.status === "held" ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: r.page.path, type: r.page.template === "article" ? "article" : "website", images: DEFAULT_OG_IMAGES },
  };
}

export default async function SlugPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const r = await resolve(slug);
  if (!r) notFound();
  if (r.kind === "person") return <ProfilePage person={r.person} />;
  return <ContentPage page={r.page} parentLabel={r.parentLabel} />;
}
