import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { parseInline, slugifyHeading, type AnswerBlock, type Block } from "@/lib/blocks";
import { LiteYouTube } from "./LiteYouTube";
import { CoverageList } from "./CoverageList";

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
    const text = b.type === "heading" ? b.text : b.type === "faq" ? (b.title ?? "Frequently asked questions") : b.type === "videos" ? (b.title ?? "Videos") : null;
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
              <figure key={i} className="my-8">
                <Image src={b.src} alt={b.alt} width={800} height={600} sizes="(min-width: 768px) 640px, 100vw" className="h-auto w-full max-w-xl rounded-md bg-line object-contain grayscale" />
                {(b.caption || b.credit) && (
                  <figcaption className="mt-2 text-sm text-muted">
                    {b.caption}{b.credit && <span> Credit: {b.credit}</span>}
                  </figcaption>
                )}
              </figure>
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
