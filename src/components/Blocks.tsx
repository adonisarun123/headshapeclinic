import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { parseInline, slugifyHeading, type AnswerBlock, type Block } from "@/lib/blocks";
import { LiteYouTube } from "./LiteYouTube";
import { CoverageList } from "./CoverageList";
import { SiteVideo } from "./SiteVideo";
import { UiIcon } from "./icons/UiIcon";

export function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) =>
        part.kind === "text" ? (
          <Fragment key={i}>{part.value}</Fragment>
        ) : part.href.startsWith("/") ? (
          <Link key={i} href={part.href}>{part.label}</Link>
        ) : (
          <a key={i} href={part.href} rel="noopener noreferrer">{part.label}</a>
        ),
      )}
    </>
  );
}

function Answer({ blocks }: { blocks: AnswerBlock[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.type === "paragraph" ? (
          <p key={i}><Inline text={b.text} /></p>
        ) : b.ordered ? (
          <ol key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ol>
        ) : (
          <ul key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>
        ),
      )}
    </>
  );
}

export function headingsOf(blocks: Block[]) {
  const seen = new Set<string>();
  const out: { id: string; text: string }[] = [];
  for (const b of blocks) {
    const text = b.type === "heading" ? b.text
      : b.type === "faq" ? (b.title ?? "Frequently asked questions")
      : b.type === "videos" ? (b.title ?? "Videos")
      : b.type === "logos" || b.type === "download" ? b.title
      : b.type === "gallery" ? b.title
      : null;
    if (!text || (b.type === "heading" && b.level === 3)) continue;
    let id = slugifyHeading(text) || "section";
    while (seen.has(id)) id += "-2";
    seen.add(id);
    out.push({ id, text });
  }
  return out;
}

/** Index of the main heading where a mid-page call to action fits, or -1 for short pages. */
export function midpointHeadingIndex(blocks: Block[]) {
  const h2 = blocks.flatMap((b, i) => (b.type === "heading" && b.level === 2) || b.type === "faq" ? [i] : []);
  return h2.length >= 3 ? h2[Math.floor(h2.length / 2)] : -1;
}

/** `insertBefore` renders extra content (such as a call to action) just before the block at that index. */
export function Blocks({ blocks, insertBefore }: { blocks: Block[]; insertBefore?: { index: number; node: React.ReactNode } }) {
  const ids = headingsOf(blocks);
  let h = 0;
  const nextId = () => ids[h++]?.id;
  return (
    <div className="prose-hsc">
      {blocks.map((b, i) => (
        <Fragment key={i}>
          {insertBefore && insertBefore.index === i && insertBefore.node}
          {renderBlock(b, i)}
        </Fragment>
      ))}
    </div>
  );

  function renderBlock(b: Block, i: number) {
        switch (b.type) {
          case "heading":
            return b.level === 3 ? <h3 key={i}>{b.text}</h3> : <h2 key={i} id={nextId()}>{b.text}</h2>;
          case "paragraph":
            return <p key={i}><Inline text={b.text} /></p>;
          case "list":
            return b.ordered ? (
              <ol key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ol>
            ) : (
              <ul key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>
            );
          case "callout":
            return (
              <div key={i} className="my-6 border-l-4 border-forest bg-white px-5 py-4">
                <p className="!m-0"><Inline text={b.text} /></p>
              </div>
            );
          case "image":
            return (
              <figure key={i} className="not-prose my-8">
                <Image src={b.src} alt={b.alt} width={1200} height={900} sizes="(min-width: 768px) 720px, 100vw" className="h-auto max-h-[34rem] w-auto max-w-full rounded-lg bg-line object-contain shadow-[0_18px_40px_-28px_rgb(0_0_0/0.55)]" />
                {(b.caption || b.credit) && (
                  <figcaption className="mt-2 text-sm text-muted">
                    {b.caption}{b.credit && <span> Credit: {b.credit}</span>}
                  </figcaption>
                )}
              </figure>
            );
          case "video":
            return (
              <div key={i} className="not-prose my-10 max-w-3xl">
                <SiteVideo src={b.src} poster={b.poster} title={b.title} caption={b.caption} />
              </div>
            );
          case "gallery":
            return (
              <section key={i} className="not-prose my-10">
                {b.title && <h2 id={nextId()} className="mb-4 text-[1.75rem]">{b.title}</h2>}
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {b.images.map((im) => (
                    <li key={im.src}>
                      <Image src={im.src} alt={im.alt} width={540} height={540} sizes="(min-width: 640px) 240px, 45vw" className="aspect-square w-full rounded-lg object-cover" />
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "logos":
            return (
              <section key={i} className="not-prose my-10">
                <h2 id={nextId()} className="mb-4 text-[1.75rem]">{b.title}</h2>
                <ul className="logo-strip">
                  {b.items.map((l) => {
                    const img = <Image src={l.src} alt={l.alt} width={240} height={120} sizes="12rem" className="h-14 w-auto max-w-full object-contain md:h-16" />;
                    return (
                      <li key={l.src}>
                        {l.href ? <a href={l.href} rel="noopener noreferrer" className="logo-tile">{img}</a> : <span className="logo-tile">{img}</span>}
                      </li>
                    );
                  })}
                </ul>
                {b.note && <p className="mt-3 text-muted">{b.note}</p>}
              </section>
            );
          case "download":
            return (
              <section key={i} className="not-prose my-10">
                <h2 id={nextId()} className="mb-4 text-[1.75rem]">{b.title}</h2>
                <a href={b.href} className="download-card" download>
                  <span className="grid size-12 shrink-0 place-items-center rounded-md bg-mint text-ink"><UiIcon name="clipboard" className="size-6" /></span>
                  <span>
                    <span className="block font-semibold text-ink">{b.label}</span>
                    {b.meta && <span className="block text-sm text-muted">{b.meta}</span>}
                  </span>
                </a>
              </section>
            );
          case "features":
            return (
              <ul key={i} className="not-prose my-8 grid gap-4 sm:grid-cols-3">
                {b.items.map((f) => (
                  <li key={f.title} className="rounded-lg border border-line bg-white p-5">
                    <p className="font-display text-2xl font-semibold leading-tight text-ink">{f.title}</p>
                    <p className="mt-2 text-[0.98rem] text-muted">{f.text}</p>
                  </li>
                ))}
              </ul>
            );
          case "videos":
            return (
              <section key={i} aria-labelledby={`v-${i}`} className="not-prose my-10">
                <h2 id={nextId()} className="mb-4 text-[1.75rem]"><span id={`v-${i}`}>{b.title ?? "Videos"}</span></h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  {b.items.map((v) => (
                    <LiteYouTube key={v.youtubeId} id={v.youtubeId} start={v.start} title={v.title || "Video from The Head Shape Clinic"} />
                  ))}
                </div>
              </section>
            );
          case "faq":
            return (
              <section key={i} className="my-10">
                <h2 id={nextId()}>{b.title ?? "Frequently asked questions"}</h2>
                <div className="divide-y divide-line border-y border-line">
                  {b.items.map((it, j) => (
                    <details key={j} className="group py-1">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 font-semibold marker:hidden">
                        <span>{it.q}</span>
                        <span aria-hidden="true" className="text-xl text-forest group-open:rotate-45 transition-transform">+</span>
                      </summary>
                      <div className="pb-4"><Answer blocks={it.a} /></div>
                    </details>
                  ))}
                </div>
              </section>
            );
          case "cta":
            return <p key={i}><Link href={b.href} className="btn btn-dark !no-underline !text-white">{b.text}</Link></p>;
          case "coverage":
            return <CoverageList key={i} service={b.service} />;
          case "citations":
            return (
              <section key={i} className="mt-10 border-t border-line pt-6">
                <h2 className="!mt-0 !text-xl">Sources</h2>
                <ol>{b.items.map((c, j) => <li key={j}><a href={c.url} rel="noopener noreferrer">{c.label}</a></li>)}</ol>
              </section>
            );
        }
  }
}

export function TableOfContents({ blocks }: { blocks: Block[] }) {
  const items = headingsOf(blocks);
  if (items.length < 3) return null;
  return (
    <nav aria-labelledby="toc-h" className="mb-8 rounded-md border border-line bg-white p-5">
      <h2 id="toc-h" className="mb-2 font-sans text-base font-bold">On this page</h2>
      <ul className="space-y-1">
        {items.map((it) => (
          <li key={it.id}><a href={`#${it.id}`} className="text-forest underline">{it.text}</a></li>
        ))}
      </ul>
    </nav>
  );
}
