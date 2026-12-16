import type { AnswerBlock, Block, FaqItem } from "./blocks";

/**
 * Render-time tidy-up for content that came over from the old site. It never changes the stored
 * revision or the wording; it only gives existing text the structure it was written with:
 *
 * - An "FAQ" / "Questions" section written as paragraphs ("Q1: Is it safe?\nYes, ...") becomes a
 *   real FAQ block, so it gets the accordion and FAQPage structured data.
 * - Runs of "1. ...", "2. ..." paragraphs become an ordered list.
 * - Stray typography from the old CMS is fixed: a space before "?" or ",", and a missing space after a comma.
 */

const FAQ_HEADING = /\b(faqs?|frequently asked|questions|answers you can trust)\b/i;
/** "Q1: Question?\nAnswer" or "Question?\nAnswer". */
const QA = /^(?:Q\d+\s*[:.]\s*)?([^\n]{3,300}\?)\s*\n\s*([\s\S]+)$/;
const NUMBERED = /^(\d{1,2})[.)]\s+([\s\S]+)$/;

export function tidyText(text: string): string {
  return text
    .replace(/[ \t]+([?,;])(?=\s|$)/g, "$1")
    .replace(/,(?=[A-Z][a-z])/g, ", ")
    .replace(/[ \t]{2,}\n/g, "\n")
    .trim();
}

function tidyAnswer(blocks: AnswerBlock[]): AnswerBlock[] {
  const out: AnswerBlock[] = [];
  for (const b of blocks) {
    if (b.type === "paragraph") {
      const m = tidyText(b.text).match(NUMBERED);
      const prev = out[out.length - 1];
      if (m && prev?.type === "list" && prev.ordered) { prev.items.push(m[2]); continue; }
      if (m && m[1] === "1") { out.push({ type: "list", ordered: true, items: [m[2]] }); continue; }
      out.push({ type: "paragraph", text: tidyText(b.text) });
    } else {
      out.push({ ...b, items: b.items.map(tidyText) });
    }
  }
  return out;
}

function answerFrom(text: string): AnswerBlock[] {
  return text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean).map((t) => ({ type: "paragraph" as const, text: t }));
}

export function normalizeBlocks(blocks: Block[], opts: { numberedLists?: boolean } = {}): Block[] {
  const numbered = opts.numberedLists ?? true;
  const out: Block[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];

    // A heading that introduces questions written as paragraphs.
    if (b.type === "heading" && b.level === 2 && FAQ_HEADING.test(b.text)) {
      const intro: string[] = [];
      const items: FaqItem[] = [];
      let j = i + 1;
      for (; j < blocks.length; j++) {
        const n = blocks[j];
        if (n.type !== "paragraph") break;
        const m = tidyText(n.text).match(QA);
        if (m) items.push({ q: m[1].trim(), a: answerFrom(m[2]) });
        else if (!items.length) intro.push(tidyText(n.text));
        else break;
      }
      if (items.length >= 2) {
        out.push({ type: "faq", title: b.text, intro: intro.length ? intro : undefined, items });
        i = j - 1;
        continue;
      }
    }

    switch (b.type) {
      case "paragraph": {
        const text = tidyText(b.text);
        const m = numbered ? text.match(NUMBERED) : null;
        const prev = out[out.length - 1];
        if (m && prev?.type === "list" && prev.ordered && prev.items.length === Number(m[1]) - 1) { prev.items.push(m[2]); break; }
        const next = blocks[i + 1];
        if (m && m[1] === "1" && next?.type === "paragraph" && /^2[.)]\s/.test(next.text.trim())) {
          out.push({ type: "list", ordered: true, items: [m[2]] });
          break;
        }
        out.push({ type: "paragraph", text });
        break;
      }
      case "callout":
        out.push({ ...b, text: tidyText(b.text) });
        break;
      case "list":
        out.push({ ...b, items: b.items.map(tidyText) });
        break;
      case "faq":
        out.push({ ...b, items: b.items.map((it) => ({ q: tidyText(it.q), a: tidyAnswer(it.a) })) });
        break;
      default:
        out.push(b);
    }
  }
  return out;
}
