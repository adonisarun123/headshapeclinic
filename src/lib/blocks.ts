/** Structured content blocks (PRD CMS-01). No raw HTML is ever stored or rendered. */
export type Inline = string; // plain text; [label](/path) links are the only markup allowed

export type FaqItem = { q: string; a: AnswerBlock[] };
export type AnswerBlock =
  | { type: "paragraph"; text: Inline }
  | { type: "list"; items: Inline[]; ordered?: boolean };

export type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: Inline }
  | { type: "list"; items: Inline[]; ordered?: boolean }
  /** `sensitive`: an operating-room or other graphic photo, shown only after the parent chooses to see it. */
  | { type: "image"; src: string; alt: string; caption?: string; credit?: string; sensitive?: boolean }
  | { type: "videos"; title: string | null; items: { youtubeId: string; start: number | null; title: string }[] }
  /** `intro` is only set at render time (see normalize-blocks.ts), never stored. */
  | { type: "faq"; title: string | null; intro?: Inline[]; items: FaqItem[] }
  | { type: "callout"; text: Inline }
  | { type: "cta"; text: string; href: string }
  | { type: "coverage"; service: string }
  /** clinic: the clinic's own guides, added at render time (src/lib/clinic-articles.ts); never stored. */
  | { type: "citations"; items: { label: string; url: string }[]; clinic?: { title: string; url: string }[] }
  /** A clinic-hosted video file (not YouTube), played with native controls. */
  | { type: "video"; src: string; poster?: string; title: string; caption?: string }
  /** A grid of photos, such as campaign posters or treatment photos. */
  | { type: "gallery"; title: string | null; images: { src: string; alt: string }[] }
  /** Partner or supplier logos, optionally linked. */
  | { type: "logos"; title: string; items: { src: string; alt: string; href?: string }[]; note?: string }
  /** A downloadable document hosted on the site (PDF brochure, leaflet). */
  | { type: "download"; title: string; label: string; href: string; meta?: string }
  /** Short highlight cards (a title and one line each), e.g. "Non surgical", "4-6 weeks". */
  | { type: "features"; items: { title: string; text: string }[] };

export const BLOCK_TYPES = [
  "heading", "paragraph", "list", "image", "videos", "faq", "callout", "cta", "coverage", "citations",
  "video", "gallery", "logos", "download", "features",
] as const;

/** Media must come from the site itself or the legacy clinic CDN (approved media storage). */
const MEDIA_SRC = /^(https:\/\/img1\.wsimg\.com\/|\/(?!\/))/;
const LOCAL_SRC = /^\/(?!\/)[A-Za-z0-9._\-/]+$/;

const LINK_RE = /\[([^\]]{1,200})\]\(((?:\/(?!\/)|https:\/\/)[^)\s]{0,500})\)/g;

/** Split inline text into text and safe links. Only site-relative and https links are allowed. */
export function parseInline(text: string): ({ kind: "text"; value: string } | { kind: "link"; label: string; href: string })[] {
  const out: ({ kind: "text"; value: string } | { kind: "link"; label: string; href: string })[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    if (m.index! > last) out.push({ kind: "text", value: text.slice(last, m.index) });
    out.push({ kind: "link", label: m[1], href: m[2] });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", value: text.slice(last) });
  return out;
}

export function slugifyHeading(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
}

/** Validate a blocks array coming from the editor. Returns error messages (empty = valid). */
export function validateBlocks(input: unknown): { blocks: Block[]; errors: string[] } {
  const errors: string[] = [];
  if (!Array.isArray(input)) return { blocks: [], errors: ["Content must be a list of blocks."] };
  const blocks: Block[] = [];
  const str = (v: unknown, max = 10000) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
  input.forEach((b, i) => {
    const n = i + 1;
    if (!b || typeof b !== "object" || !("type" in b)) { errors.push(`Block ${n}: unknown block.`); return; }
    const blk = b as Record<string, unknown>;
    if (typeof blk.text === "string" && /<\s*\/?\s*(script|iframe|style|object|embed)/i.test(blk.text)) {
      errors.push(`Block ${n}: HTML and scripts are not allowed.`); return;
    }
    switch (blk.type) {
      case "heading":
        if (!str(blk.text, 200)) errors.push(`Block ${n}: heading needs text.`);
        else blocks.push({ type: "heading", level: blk.level === 3 ? 3 : 2, text: String(blk.text).trim() });
        break;
      case "paragraph":
      case "callout":
        if (!str(blk.text)) errors.push(`Block ${n}: ${blk.type} needs text.`);
        else blocks.push({ type: blk.type, text: String(blk.text).trim() });
        break;
      case "list": {
        const items = Array.isArray(blk.items) ? blk.items.filter((x) => str(x, 2000)).map(String) : [];
        if (!items.length) errors.push(`Block ${n}: list needs at least one item.`);
        else blocks.push({ type: "list", items, ordered: !!blk.ordered });
        break;
      }
      case "image":
        if (!str(blk.src, 1000) || !MEDIA_SRC.test(String(blk.src))) errors.push(`Block ${n}: image must come from approved media storage.`);
        else if (!str(blk.alt, 300)) errors.push(`Block ${n}: image needs alternative text.`);
        else blocks.push({ type: "image", src: String(blk.src), alt: String(blk.alt), caption: blk.caption ? String(blk.caption) : undefined, credit: blk.credit ? String(blk.credit) : undefined, ...(blk.sensitive === true ? { sensitive: true } : {}) });
        break;
      case "videos": {
        const items = Array.isArray(blk.items) ? blk.items : [];
        const ok = items.every((v) => v && /^[A-Za-z0-9_-]{11}$/.test(String((v as { youtubeId?: string }).youtubeId)));
        if (!ok) errors.push(`Block ${n}: video IDs must be 11-character YouTube IDs.`);
        else blocks.push({ type: "videos", title: blk.title ? String(blk.title) : null, items: items as never });
        break;
      }
      case "faq": {
        const items = Array.isArray(blk.items) ? blk.items : [];
        const ok = items.length > 0 && items.every((it) => it && str((it as FaqItem).q, 300) && Array.isArray((it as FaqItem).a) && (it as FaqItem).a.length > 0);
        if (!ok) errors.push(`Block ${n}: every FAQ needs a question and an answer.`);
        else blocks.push({ type: "faq", title: blk.title ? String(blk.title) : null, items: items as FaqItem[] });
        break;
      }
      case "cta":
        if (!str(blk.text, 120) || !/^\/(?!\/)[a-z0-9\-/#?=&]*$/.test(String(blk.href))) errors.push(`Block ${n}: call to action needs text and an internal link.`);
        else blocks.push({ type: "cta", text: String(blk.text), href: String(blk.href) });
        break;
      case "coverage":
        blocks.push({ type: "coverage", service: str(blk.service, 60) ? String(blk.service) : "helmet-therapy" });
        break;
      case "citations": {
        const items = Array.isArray(blk.items) ? blk.items : [];
        const ok = items.every((c) => c && str((c as { label: string }).label, 300) && /^https:\/\//.test(String((c as { url: string }).url)));
        if (!ok) errors.push(`Block ${n}: citations need a label and an https link.`);
        else blocks.push({ type: "citations", items: items as never });
        break;
      }
      case "video":
        if (!str(blk.src, 300) || !LOCAL_SRC.test(String(blk.src)) || !/\.(mp4|webm)$/i.test(String(blk.src))) errors.push(`Block ${n}: video must be an .mp4 or .webm file hosted on this site.`);
        else if (blk.poster && !LOCAL_SRC.test(String(blk.poster))) errors.push(`Block ${n}: video poster must be hosted on this site.`);
        else if (!str(blk.title, 200)) errors.push(`Block ${n}: video needs a title.`);
        else blocks.push({ type: "video", src: String(blk.src), poster: blk.poster ? String(blk.poster) : undefined, title: String(blk.title), caption: blk.caption ? String(blk.caption) : undefined });
        break;
      case "gallery": {
        const images = Array.isArray(blk.images) ? blk.images : [];
        const ok = images.length > 0 && images.every((im) => im && str((im as { src: string }).src, 1000) && MEDIA_SRC.test(String((im as { src: string }).src)) && str((im as { alt: string }).alt, 300));
        if (!ok) errors.push(`Block ${n}: every gallery image needs approved storage and alternative text.`);
        else blocks.push({ type: "gallery", title: blk.title ? String(blk.title) : null, images: images as never });
        break;
      }
      case "logos": {
        const items = Array.isArray(blk.items) ? blk.items : [];
        const ok = str(blk.title, 200) && items.length > 0 && items.every((it) => {
          const l = it as { src?: string; alt?: string; href?: string };
          return l && str(l.src, 1000) && MEDIA_SRC.test(String(l.src)) && str(l.alt, 200) && (!l.href || /^https:\/\//.test(l.href));
        });
        if (!ok) errors.push(`Block ${n}: logos need a title, and each logo an image, a name and an optional https link.`);
        else blocks.push({ type: "logos", title: String(blk.title), items: items as never, note: blk.note ? String(blk.note) : undefined });
        break;
      }
      case "download":
        if (!str(blk.title, 200) || !str(blk.label, 120) || !LOCAL_SRC.test(String(blk.href))) errors.push(`Block ${n}: download needs a title, a label and a file hosted on this site.`);
        else blocks.push({ type: "download", title: String(blk.title), label: String(blk.label), href: String(blk.href), meta: blk.meta ? String(blk.meta) : undefined });
        break;
      case "features": {
        const items = Array.isArray(blk.items) ? blk.items : [];
        const ok = items.length > 0 && items.every((it) => it && str((it as { title: string }).title, 120) && str((it as { text: string }).text, 600));
        if (!ok) errors.push(`Block ${n}: each highlight needs a title and a line of text.`);
        else blocks.push({ type: "features", items: items as never });
        break;
      }
      default:
        errors.push(`Block ${n}: unsupported block type.`);
    }
  });
  return { blocks, errors };
}
