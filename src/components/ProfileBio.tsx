import { Fragment } from "react";
import { Blocks, Inline } from "./Blocks";
import type { Block } from "@/lib/blocks";
import { splitDated } from "@/lib/profile";

/**
 * A designed biography for team profiles. It reads the same content blocks as
 * any page, but presents them for a person: the opening paragraph as a lead,
 * highlight cards as large figures, lists whose items end in "| years" as a
 * dated timeline, other lists as tidy cards, and a callout as a quote.
 */
export function ProfileBio({ blocks }: { blocks: Block[] }) {
  const leadIndex = blocks.findIndex((b) => b.type === "paragraph");
  return (
    <div className="text-ink">
      {blocks.map((b, i) => (
        <Fragment key={i}>{render(b, i)}</Fragment>
      ))}
    </div>
  );

  function render(b: Block, i: number) {
    const first = i === 0 ? "" : "mt-6";
    switch (b.type) {
      case "heading":
        return b.level === 3 ? (
          <h4 className="mt-8 font-display text-2xl">{b.text}</h4>
        ) : (
          <h3 className="mt-12 flex items-center gap-3 text-[1.75rem] leading-tight md:mt-14 md:text-3xl">
            <span aria-hidden="true" className="h-[3px] w-6 shrink-0 rounded-full bg-forest" />
            {b.text}
          </h3>
        );
      case "paragraph":
        return i === leadIndex ? (
          <p className={`${first} text-pretty font-display text-[1.3rem] leading-snug md:text-[1.7rem]`}>
            <Inline text={b.text} />
          </p>
        ) : (
          <p className={`${first} text-pretty text-lg leading-relaxed text-ink/85`}>
            <Inline text={b.text} />
          </p>
        );
      case "features":
        return (
          <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {b.items.map((f) => (
              <li key={f.title} className="rounded-2xl bg-white p-4 ring-1 ring-line last:odd:col-span-2 md:p-5 lg:last:odd:col-span-1">
                <p className="font-display text-[1.5rem] font-semibold leading-none text-forest md:text-[1.9rem]">{f.title}</p>
                <p className="mt-2 text-pretty text-[0.95rem] leading-snug text-muted md:text-base">{f.text}</p>
              </li>
            ))}
          </ul>
        );
      case "list": {
        const dated = b.items.map(splitDated);
        if (dated.every((d) => d.when)) {
          return (
            <ol className="mt-6 divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
              {dated.map((d, j) => (
                <li key={j} className="grid gap-1 px-5 py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-5 sm:py-5">
                  <p className="font-display text-xl font-semibold leading-tight text-forest">{d.when}</p>
                  <p className="text-pretty text-lg leading-snug"><Inline text={d.what} /></p>
                </li>
              ))}
            </ol>
          );
        }
        return (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {b.items.map((it, j) => (
              <li key={j} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-forest"><path fill="currentColor" d="M8.2 13.6 4.6 10l-1.2 1.2 4.8 4.8 9-9-1.2-1.2z" /></svg>
                <span className="text-pretty leading-snug"><Inline text={it} /></span>
              </li>
            ))}
          </ul>
        );
      }
      case "callout":
        return (
          <blockquote className="mt-10 rounded-2xl bg-mint/45 px-6 py-6 md:px-8">
            <p className="text-pretty font-display text-[1.45rem] italic leading-snug md:text-2xl"><Inline text={b.text} /></p>
          </blockquote>
        );
      default:
        return <div className="mt-6"><Blocks blocks={[b]} /></div>;
    }
  }
}
