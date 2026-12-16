import Image from "next/image";
import Link from "next/link";
import { Blocks, midpointHeadingIndex, TableOfContents } from "./Blocks";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { PageCta } from "./PageCta";
import { PrintButton } from "./PrintButton";
import { getPerson, getSettings, type PublishedPage } from "@/lib/content";
import { ctaFor } from "@/lib/cta";
import { breadcrumbNode, faqNode, graph, personId, webPageNode } from "@/lib/jsonld";
import { absoluteUrl, CLINIC_ID } from "@/lib/site";
import { RELATED } from "../../content/pages.config";
import type { Block, FaqItem } from "@/lib/blocks";

/**
 * The page's lead photo: the first image that appears before the first section heading.
 * It is shown beside the title, as on the previous site, instead of further down the text.
 */
export function splitLeadImage(blocks: Block[]): { lead: Extract<Block, { type: "image" }> | null; rest: Block[] } {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "image") return { lead: b, rest: [...blocks.slice(0, i), ...blocks.slice(i + 1)] };
    if ((b.type === "heading" && b.level === 2) || b.type === "faq" || b.type === "videos") break;
  }
  return { lead: null, rest: blocks };
}

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export function crumbsFor(page: PublishedPage, parentLabel?: string): Crumb[] {
  const c: Crumb[] = [{ href: "/", label: "Home" }];
  if (page.template === "article") c.push({ href: "/blog", label: "Parent resources" });
  if (page.parentPath) c.push({ href: page.parentPath, label: parentLabel ?? "Craniosynostosis" });
  c.push({ href: page.path, label: page.navLabel ?? page.revision.title });
  return c;
}

function schemaFor(page: PublishedPage) {
  const r = page.revision;
  const desc = r.seoDescription ?? r.summary;
  switch (page.template) {
    case "condition":
    case "overview":
      return webPageNode(page.path, r.title, desc, "MedicalWebPage", {
        mainEntity: { "@type": "MedicalCondition", name: page.navLabel ?? r.title, description: r.summary },
        ...(r.reviewedAt && r.reviewerPersonSlug ? { lastReviewed: r.reviewedAt.toISOString().slice(0, 10), reviewedBy: { "@id": personId(r.reviewerPersonSlug) } } : {}),
      });
    case "therapy":
      return webPageNode(page.path, r.title, desc, "MedicalWebPage", {
        mainEntity: { "@type": "MedicalTherapy", name: page.navLabel ?? r.title, description: r.summary },
        ...(r.reviewedAt && r.reviewerPersonSlug ? { lastReviewed: r.reviewedAt.toISOString().slice(0, 10), reviewedBy: { "@id": personId(r.reviewerPersonSlug) } } : {}),
      });
    case "procedures":
      return webPageNode(page.path, r.title, desc, "MedicalWebPage", {
        about: [
          { "@type": "SurgicalProcedure", name: "Fronto-orbital advancement and remodelling" },
          { "@type": "SurgicalProcedure", name: "Cranial vault remodelling" },
          { "@type": "SurgicalProcedure", name: "Endoscopic strip craniectomy" },
          { "@type": "SurgicalProcedure", name: "Spring-assisted cranial expansion" },
        ],
      });
    case "service":
      return webPageNode(page.path, r.title, desc, "MedicalWebPage", {
        mainEntity: { "@type": "Service", name: page.navLabel ?? r.title, provider: { "@id": CLINIC_ID }, serviceType: "Infant ear moulding" },
      });
    case "article":
      return {
        "@type": "BlogPosting",
        "@id": `${absoluteUrl(page.path)}#article`,
        headline: r.title,
        description: desc,
        mainEntityOfPage: absoluteUrl(page.path),
        datePublished: (page.originalPublishedAt ?? page.publishedAt ?? r.createdAt).toISOString(),
        dateModified: page.updatedAt.toISOString(),
        image: `${absoluteUrl("/brand/logo.jpg")}`,
        author: r.authorPersonSlug ? { "@id": personId(r.authorPersonSlug) } : { "@id": CLINIC_ID },
        publisher: { "@id": CLINIC_ID },
        inLanguage: "en-IN",
      };
    default:
      return webPageNode(page.path, r.title, desc);
  }
}

export async function ContentPage({ page, parentLabel }: { page: PublishedPage; parentLabel?: string }) {
  const r = page.revision;
  const crumbs = crumbsFor(page, parentLabel);
  const reviewer = r.reviewerPersonSlug && r.reviewedAt ? await getPerson(r.reviewerPersonSlug) : null;
  const author = r.authorPersonSlug ? await getPerson(r.authorPersonSlug) : null;
  const faqs: FaqItem[] = r.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
  const related = RELATED[page.path] ?? [];
  const isArticle = page.template === "article";
  const showToc = page.template !== "policies";
  // Policies pages stay free of sales prompts; every other page gets a topic-matched next step.
  const showCta = page.template !== "policies";
  const cta = ctaFor(page.path);
  const { contact } = await getSettings();
  const { lead, rest: body } = splitLeadImage(r.blocks);
  const mid = showCta ? midpointHeadingIndex(body) : -1;

  return (
    <article className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
      <JsonLd data={graph(schemaFor(page), breadcrumbNode(page.path, crumbs), faqNode(page.path, faqs))} />
      <Breadcrumbs items={crumbs} />
      <header className={lead ? "grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:gap-12" : "max-w-[65ch]"}>
        <div className={lead ? "max-w-[65ch]" : undefined}>
        <h1 className="text-[2.25rem] md:text-[3.25rem]">{r.title}</h1>
        {r.summary && <p className="mt-4 text-xl leading-relaxed text-ink/90">{r.summary}</p>}
        <div className="mt-4 space-y-1 text-sm text-muted">
          {isArticle && (
            <p>
              {author ? <>By <Link href={`/${author.slug}`} className="text-forest underline">{author.name}</Link>. </> : <>By The Head Shape Clinic. </>}
              {page.originalPublishedAt && <>Published {fmt(page.originalPublishedAt)}. </>}
              Updated {fmt(page.updatedAt)}.
            </p>
          )}
          {reviewer && r.reviewedAt ? (
            <p>Clinically reviewed by <Link href={`/${reviewer.slug}`} className="text-forest underline">{reviewer.name}</Link>, {reviewer.designation}, on {fmt(r.reviewedAt)}.</p>
          ) : null}
        </div>
        {showCta && <PageCta variant="buttons" copy={cta} contact={contact} className="mt-6" />}
        </div>
        {lead && (
          <figure className="m-0 md:order-none">
            <Image
              src={lead.src}
              alt={lead.alt}
              width={960}
              height={960}
              priority
              sizes="(min-width: 768px) 384px, 100vw"
              className="h-auto max-h-[26rem] w-full rounded-xl bg-line object-cover shadow-[0_24px_50px_-30px_rgb(0_0_0/0.6)]"
            />
            {lead.caption && <figcaption className="mt-2 text-sm text-muted">{lead.caption}</figcaption>}
          </figure>
        )}
      </header>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {showToc && <TableOfContents blocks={body} />}
          <Blocks blocks={body} insertBefore={mid > 0 ? { index: mid, node: <PageCta variant="band" copy={cta} contact={contact} /> } : undefined} />
        </div>
        <aside className="no-print space-y-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start" aria-label="Next steps">
          {showCta && <PageCta variant="panel" copy={cta} contact={contact} />}
          {related.length > 0 && (
            <nav aria-labelledby="related-h" className="rounded-md border border-line bg-white p-6">
              <h2 id="related-h" className="font-sans text-base font-bold">Related topics</h2>
              <ul className="mt-2 space-y-2">
                {related.map((l) => <li key={l.href}><Link href={l.href} className="text-forest underline">{l.label}</Link></li>)}
              </ul>
            </nav>
          )}
        </aside>
      </div>

      <p className="mt-12 max-w-[65ch] border-t border-line pt-6 text-sm text-muted">
        This page gives general information and does not replace a consultation. If your child is unwell, contact your doctor or the nearest hospital.
        {page.template === "policies" && <> <PrintButton /></>}
      </p>
    </article>
  );
}
