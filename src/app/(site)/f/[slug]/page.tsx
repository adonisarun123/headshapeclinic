import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { getPublishedPage, listPublishedPages } from "@/lib/content";
import { CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const pages = await listPublishedPages();
    return pages.filter((p) => p.template === "article").map((p) => ({ slug: p.path.replace(/^\/f\//, "") }));
  } catch {
    return [];
  }
}

async function load(slug: string) {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const page = await getPublishedPage(`/f/${slug}`);
  return page?.template === "article" ? page : null;
}

export async function generateMetadata({ params }: PageProps<"/f/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await load(slug);
  if (!page) return {};
  const r = page.revision;
  const title = r.seoTitle ?? `${r.title} | ${CLINIC_NAME}`;
  const description = r.seoDescription ?? r.summary;
  return {
    title, description, alternates: { canonical: page.path },
    openGraph: { title, description, url: page.path, type: "article", publishedTime: page.originalPublishedAt?.toISOString(), modifiedTime: page.updatedAt.toISOString(), images: DEFAULT_OG_IMAGES },
  };
}

export default async function ArticlePage({ params }: PageProps<"/f/[slug]">) {
  const { slug } = await params;
  const page = await load(slug);
  if (!page) notFound();
  return <ContentPage page={page} />;
}
