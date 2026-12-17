import type { MetadataRoute } from "next";
import { listPeople, listPublishedPages } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

/** SEO-04: only published, indexable, canonical URLs with meaningful lastmod dates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, people] = await Promise.all([listPublishedPages(), listPeople()]);
  const latest = pages.reduce((d, p) => (p.updatedAt > d ? p.updatedAt : d), new Date(0));
  const staticRoutes = ["/", "/the-team", "/contact-us", "/blog", "/costs", "/international-families"].map((path) => ({ url: absoluteUrl(path), lastModified: latest }));
  return [
    ...staticRoutes,
    ...pages.map((p) => ({ url: absoluteUrl(p.path), lastModified: p.updatedAt })),
    ...people.map((p) => ({ url: absoluteUrl(`/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
