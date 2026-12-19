import Image from "next/image";
import Link from "next/link";
import { Blocks, headingsOf, midpointHeadingIndex } from "./Blocks";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { PageCta } from "./PageCta";
import { PageToc } from "./PageToc";
import { HeadShapeIcon, type HeadShape } from "./icons/HeadShapeIcon";
import { PrintButton } from "./PrintButton";
import { UiIcon } from "./icons/UiIcon";
import { getPerson, getSettings, type PublishedPage } from "@/lib/content";
import { ctaFor } from "@/lib/cta";
import { artFor, type PageArt } from "@/lib/page-art";
import { breadcrumbNode, faqNode, graph, personId, webPageNode } from "@/lib/jsonld";
import { absoluteUrl, CLINIC_ID, CLINIC_NAME } from "@/lib/site";
import { RELATED } from "../../content/pages.config";
import type { Block, FaqItem } from "@/lib/blocks";
import { normalizeBlocks } from "@/lib/normalize-blocks";
import { withClinicArticles } from "@/lib/clinic-articles";
import { VideoShelf } from "@/components/VideoShelf";
import { videosForPage } from "@/lib/videos";

/**
 * The page's lead photo: the first image that appears before the first section heading.
 * It is shown beside the title, as on the previous site, instead of further down the text.
 */
export function splitLeadImage(blocks: Block[]): { lead: Extract<Block, { type: "image" }> | null; rest: Block[] } {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    // A sensitive (surgical) photo never leads the page: it stays folded in the text (website review, Dec 2026).
    if (b.type === "image" && !b.sensitive) return { lead: b, rest: [...blocks.slice(0, i), ...blocks.slice(i + 1)] };
    if ((b.type === "heading" && b.level === 2) || b.type === "faq" || b.type === "videos") break;
  }
  return { lead: null, rest: blocks };
}

/** Diagrams drawn over a dashed typical head for comparison (see HeadShapeIcon). */
const REFERENCE_SHAPES = new Set<HeadShape>(["plagiocephaly", "brachycephaly", "sagittal", "metopic", "unicoronal", "bicoronal", "lambdoid"]);

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export function crumbsFor(page: PublishedPage, parentLabel?: string): Crumb[] {
  const c: Crumb[] = [{ href: "/", label: "Home" }];
  if (page.template === "article") c.push({ href: "/blog", label: "Parent resources" });
  if (page.parentPath) c.push({ href: page.parentPath, label: parentLabel ?? "Craniosynostosis" });
  c.push({ href: page.path, label: page.navLabel ?? page.revision.title });
  return c;
}

function schemaFor(page: PublishedPage, author: { slug: string; name: string } | null) {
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
        // Named inline: the Person and clinic nodes are not on this page, and Google reads author.name.
        author: author
          ? { "@type": "Person", "@id": personId(author.slug), name: author.name, url: absoluteUrl(`/${author.slug}`) }
          : { "@type": "MedicalClinic", "@id": CLINIC_ID, name: CLINIC_NAME, url: absoluteUrl("/") },
        publisher: { "@type": "MedicalClinic", "@id": CLINIC_ID, name: CLINIC_NAME, logo: { "@type": "ImageObject", url: absoluteUrl("/brand/logo.jpg") } },
        inLanguage: "en-IN",
      };
    default:
      return webPageNode(page.path, r.title, desc);
  }
}

/** The head or ear drawing for a topic, with a legend that says how to read it. */
function ShapePlate({ art }: { art: PageArt }) {
  const legend = art.noticed || art.legend;
  const compares = REFERENCE_SHAPES.has(art.shape);
  return (
    <figure className="shape-plate">
      <div className="shape-plate-art">
        <HeadShapeIcon
          shape={art.shape}
          className="shape-svg"
          title={legend ? `Drawing of a baby's head seen from above${art.noticed ? `: ${art.noticed.toLowerCase()}` : ""}` : undefined}
        />
      </div>
      {legend && (
        <figcaption className="shape-caption">
          {art.noticed && <span className="shape-noticed">{art.noticed}</span>}
          <span className="shape-legend">
            Seen from above, face at the top.
            {compares && " The dashed line is a typical head shape; the thick line marks the difference."}
            {art.legend && ` ${art.legend}`}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

export async function ContentPage({ page, parentLabel }: { page: PublishedPage; parentLabel?: string }) {
  // Give text from the old site its intended structure (FAQ sections, numbered lists, line breaks).
  // The clinic's own guides join the Sources list on pages that have one.
  const r = { ...page.revision, blocks: withClinicArticles(normalizeBlocks(page.revision.blocks, { numberedLists: page.template !== "policies" }), page.path) };
  const crumbs = crumbsFor(page, parentLabel);
  const reviewer = r.reviewerPersonSlug && r.reviewedAt ? await getPerson(r.reviewerPersonSlug) : null;
  const author = r.authorPersonSlug ? await getPerson(r.authorPersonSlug) : null;
  const faqs: FaqItem[] = r.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
  const related = RELATED[page.path] ?? [];
  const isArticle = page.template === "article";
  // Policies pages stay free of sales prompts; every other page gets a topic-matched next step.
  const showCta = page.template !== "policies";
  const cta = ctaFor(page.path);
  const requestHref = cta.requestHref ?? "/contact-us#request";
  const { contact } = await getSettings();

  // Topic pages open with their head diagram. The lead photo then starts the text, shown whole.
  // Pages without a diagram (articles, policies) keep the lead photo beside the title.
  const art = isArticle ? null : artFor(page.path);
  const split = splitLeadImage(r.blocks);
  const body = art && split.lead ? r.blocks : split.rest;
  const heroImage = art ? null : split.lead;
  const toc = page.template !== "policies" ? headingsOf(body) : [];
  const hasToc = toc.length >= 3;
  // The rail holds the section list (long pages) and a quiet way to reach the clinic (all pages but policies).
  const hasRail = hasToc || showCta;
  const mid = showCta ? midpointHeadingIndex(body) : -1;
  const embedded = r.blocks.flatMap((b) => (b.type === "videos" ? b.items.map((v) => v.youtubeId) : []));
  const moreVideos = videosForPage(page.path, embedded);

  return (
    <article>
      <JsonLd data={graph(schemaFor(page, author), breadcrumbNode(page.path, crumbs), faqNode(page.path, faqs))} />

      <header className="topic-hero">
        <div className="mx-auto max-w-site px-4 md:px-5">
          <Breadcrumbs items={crumbs} />
          <div className={art || heroImage ? "topic-hero-grid has-art" : "topic-hero-grid"}>
            <div className="topic-intro">
              <h1 className="topic-title">{r.title}</h1>
              {r.summary && <p className="topic-summary">{r.summary}</p>}
              {(isArticle || reviewer) && (
                <div className="topic-meta">
                  {isArticle && (
                    <p>
                      {author ? <>By <Link href={`/${author.slug}`}>{author.name}</Link>. </> : <>By The Head Shape Clinic. </>}
                      {page.originalPublishedAt && <>Published {fmt(page.originalPublishedAt)}. </>}
                      Updated {fmt(page.updatedAt)}.
                    </p>
                  )}
                  {reviewer && r.reviewedAt && (
                    <p>Clinically reviewed by <Link href={`/${reviewer.slug}`}>{reviewer.name}</Link>, {reviewer.designation}, on {fmt(r.reviewedAt)}.</p>
                  )}
                </div>
              )}
              {showCta && <PageCta variant="buttons" copy={cta} contact={contact} className="mt-7" />}
            </div>
            {art && <ShapePlate art={art} />}
            {heroImage && (
              <figure className="topic-photo">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  width={960}
                  height={960}
                  priority
                  sizes="(min-width: 768px) 400px, 100vw"
                  className="h-auto max-h-[28rem] w-full object-contain"
                />
                {heroImage.caption && <figcaption>{heroImage.caption}</figcaption>}
              </figure>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-site px-4 md:px-5">
        <div className={hasRail ? "topic-body has-rail" : "topic-body"}>
          {hasRail && (
            <div className="topic-rail">
              {hasToc && <PageToc items={toc} variant="rail" />}
              {showCta && (
                <div className="rail-help no-print">
                  <p className="rail-help-title">{cta.heading}</p>
                  {cta.buy && <a href={cta.buy.href} className="tap" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="rail">{cta.buy.label}<span className="sr-only"> (opens Razorpay in a new tab)</span></a>}
                  <Link href={requestHref} className="tap" data-event="cta_click" data-cta="rail">{cta.request}</Link>
                  <a href={`tel:${contact.phoneE164}`} className="tap" data-event="contact_click" data-channel="phone">Call {contact.phoneDisplay}</a>
                </div>
              )}
            </div>
          )}
          <div className="min-w-0">
            {hasToc && <div className="lg:hidden"><PageToc items={toc} variant="inline" /></div>}
            <Blocks blocks={body} insertBefore={mid > 0 ? { index: mid, node: <PageCta variant="band" copy={cta} contact={contact} /> } : undefined} />
            <VideoShelf videos={moreVideos} heading={embedded.length ? "More videos" : "Videos"} headingId="channel-videos" className="mt-12 border-t border-line pt-10" />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <nav aria-labelledby="related-h" className="keep-reading no-print">
          <div className="mx-auto max-w-site px-4 md:px-5">
            <h2 id="related-h">Related topics</h2>
            <ul>
              {related.map((l) => {
                const a = artFor(l.href);
                return (
                  <li key={l.href}>
                    <Link href={l.href} className="related-link">
                      {a ? <HeadShapeIcon shape={a.shape} className="related-art" />
                        : l.href === "/the-team" ? <UiIcon name="team" className="related-art p-1.5" />
                        : <span aria-hidden="true" className="related-art" />}
                      <span>{l.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      )}

      <div className="mx-auto max-w-site px-4 pb-12 md:px-5 md:pb-16">
        {showCta && <PageCta variant="band" copy={cta} contact={contact} className="topic-close" />}
        <aside className="topic-disclaimer" aria-label="About this information">
          <UiIcon name="info" className="topic-disclaimer-icon" />
          <p>
            This page gives general information and does not replace a consultation. If your child is unwell, contact your doctor or the nearest hospital.
          </p>
          {page.template === "policies" && <PrintButton />}
        </aside>
      </div>
    </article>
  );
}
