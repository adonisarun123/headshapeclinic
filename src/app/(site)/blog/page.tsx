import Link from "next/link";
import type { Metadata } from "next";
import { VideoLibrary } from "@/components/VideoShelf";
import { videoLibrary } from "@/lib/videos";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PageCta } from "@/components/PageCta";
import { ARTICLE_TOPICS, getSettings, listArticles } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/jsonld";
import { CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

const TITLE = `Parent Resources on Baby Head Shape | ${CLINIC_NAME}`;
const DESCRIPTION = "Plain-language articles for parents about flat head syndrome, craniosynostosis, helmet therapy and newborn ear shape.";

export async function generateMetadata({ searchParams }: PageProps<"/blog">): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Boolean(sp.topic) || (sp.page && sp.page !== "1");
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/blog" },
    // Thin filter and pagination views stay out of the index (PRD legacy URL behaviours).
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: { title: TITLE, description: DESCRIPTION, url: "/blog", images: DEFAULT_OG_IMAGES },
  };
}

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function BlogIndex({ searchParams }: PageProps<"/blog">) {
  const sp = await searchParams;
  const topic = typeof sp.topic === "string" && ARTICLE_TOPICS[sp.topic] ? sp.topic : undefined;
  const pageNum = Math.max(1, Number.parseInt(String(sp.page ?? "1"), 10) || 1);
  const [{ items, hasNext, page }, { contact }] = await Promise.all([listArticles({ topic, page: pageNum }), getSettings()]);
  const crumbs = [{ href: "/", label: "Home" }, { href: "/blog", label: "Parent resources" }];
  const qs = (p: number) => `/blog?${new URLSearchParams({ ...(topic ? { topic } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`.replace(/\?$/, "");

  return (
    <div className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
      <JsonLd data={graph(webPageNode("/blog", "Parent resources", DESCRIPTION, "CollectionPage"), breadcrumbNode("/blog", crumbs))} />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-[2.25rem] md:text-[3.25rem]">Parent resources</h1>
      <p className="mt-4 max-w-[60ch] text-xl">Short articles that answer common questions from parents. They do not replace a consultation.</p>

      <nav aria-label="Filter by topic" className="mt-8">
        <ul className="flex flex-wrap gap-2">
          <li><Link href="/blog" aria-current={!topic ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white">All topics</Link></li>
          {Object.entries(ARTICLE_TOPICS).map(([k, label]) => (
            <li key={k}><Link href={`/blog?topic=${k}`} aria-current={topic === k ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white">{label}</Link></li>
          ))}
        </ul>
      </nav>

      {items.length === 0 ? (
        <div className="mt-10 rounded-md border border-line bg-white p-8">
          <h2 className="text-2xl">No articles on this topic yet</h2>
          <p className="mt-2">Try <Link href="/blog" className="text-forest underline">all topics</Link>, or read the condition guides from the menu.</p>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <li key={a.path} className="flex flex-col rounded-md border border-line bg-white p-6">
              <h2 className="text-2xl"><Link href={a.path} className="hover:underline">{a.title}</Link></h2>
              {a.publishedAt && <p className="mt-1 text-sm text-muted">{fmt(a.publishedAt)}</p>}
              <p className="mt-3 flex-1 line-clamp-4">{a.summary}</p>
              <Link href={a.path} className="tap mt-2 self-start font-semibold text-forest underline" aria-label={`Read: ${a.title}`}>Read the article</Link>
            </li>
          ))}
        </ul>
      )}

      {(page > 1 || hasNext) && (
        <nav aria-label="Pagination" className="mt-10 flex justify-between">
          {page > 1 ? <Link href={qs(page - 1)} className="btn btn-outline">Newer articles</Link> : <span />}
          {hasNext ? <Link href={qs(page + 1)} className="btn btn-outline">Older articles</Link> : <span />}
        </nav>
      )}

      <VideoLibrary
        groups={videoLibrary()}
        heading="Videos for parents"
        intro="Short videos from our team on every part of our care, from checking your baby's head shape to helmet therapy, the head shaping pillow, newborn ears and craniosynostosis."
        headingId="blog-videos"
        className="mt-16 border-t border-line pt-12"
      />

      <PageCta
        variant="band"
        className="mt-16"
        contact={contact}
        copy={{
          heading: "Have a question these articles do not answer?",
          body: "Articles cannot assess your baby. A clinician can look at your baby's head shape and explain the options.",
          request: "Request a consultation",
          whatsapp: "Hello, I have a question about my baby's head shape.",
        }}
      />
    </div>
  );
}
