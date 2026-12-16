"use client";

import { useActionState, useState } from "react";
import type { Block } from "@/lib/blocks";
import { saveDraft, type SaveState } from "../../../actions";

type Draft = {
  revisionId: string;
  loadedVersion: string;
  title: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  authorPersonSlug: string;
  reviewerPersonSlug: string;
  blocks: Block[];
};

const TEMPLATES: Record<string, Block> = {
  heading: { type: "heading", level: 2, text: "" },
  paragraph: { type: "paragraph", text: "" },
  list: { type: "list", items: [""], ordered: false },
  callout: { type: "callout", text: "" },
  cta: { type: "cta", text: "Request a consultation", href: "/contact-us#request" },
  image: { type: "image", src: "", alt: "", caption: "" },
  videos: { type: "videos", title: null, items: [{ youtubeId: "", start: null, title: "" }] },
  faq: { type: "faq", title: "Frequently asked questions", items: [{ q: "", a: [{ type: "paragraph", text: "" }] }] },
  coverage: { type: "coverage", service: "helmet-therapy" },
  citations: { type: "citations", items: [{ label: "", url: "https://" }] },
  video: { type: "video", src: "/media/", poster: "", title: "" },
  gallery: { type: "gallery", title: null, images: [{ src: "", alt: "" }] },
  logos: { type: "logos", title: "Our partners", items: [{ src: "", alt: "" }] },
  download: { type: "download", title: "Brochure", label: "Download the brochure (PDF)", href: "/docs/" },
  features: { type: "features", items: [{ title: "", text: "" }] },
};

type Item = { key: number; block: Block; json?: string; jsonError?: string };

let seq = 0;
const wrap = (b: Block): Item => ({ key: ++seq, block: b });

export function BlockEditor({ draft, people }: { draft: Draft; people: { slug: string; name: string }[] }) {
  const [items, setItems] = useState<Item[]>(() => draft.blocks.map(wrap));
  const [addType, setAddType] = useState("paragraph");
  const [state, action, pending] = useActionState<SaveState, FormData>(saveDraft, { error: "", errors: [] });
  const [force, setForce] = useState(false);

  const update = (i: number, b: Block) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, block: b } : x)));
  const move = (i: number, d: -1 | 1) =>
    setItems((xs) => {
      const ys = [...xs];
      const t = i + d;
      if (t < 0 || t >= ys.length) return xs;
      [ys[i], ys[t]] = [ys[t], ys[i]];
      return ys;
    });
  const remove = (i: number) => setItems((xs) => xs.filter((_, j) => j !== i));
  const hasJsonError = items.some((x) => x.jsonError);

  return (
    <form
      action={(fd) => {
        fd.set("blocks", JSON.stringify(items.map((x) => x.block)));
        if (force) fd.set("force", "1");
        action(fd);
        setForce(false);
      }}
      className="space-y-6"
    >
      <input type="hidden" name="revisionId" value={draft.revisionId} />
      <input type="hidden" name="loadedVersion" value={state.savedAt ?? draft.loadedVersion} />

      {state.error && (
        <div role="alert" tabIndex={-1} className="rounded border border-red-300 bg-red-50 p-3">
          <p className="font-semibold">{state.error}</p>
          {state.errors.length > 0 && <ul className="mt-2 list-disc pl-5">{state.errors.map((e) => <li key={e}>{e}</li>)}</ul>}
          {state.error.startsWith("Another editor") && (
            <label className="mt-2 block"><input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} /> Overwrite their changes</label>
          )}
        </div>
      )}
      {state.savedAt && !state.error && <p role="status" className="text-forest">Draft saved.</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="title" className="field-label">Page heading (H1)</label>
          <input id="title" name="title" defaultValue={draft.title} required className="field-input" />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="summary" className="field-label">Summary: the direct answer shown under the heading</label>
          <textarea id="summary" name="summary" defaultValue={draft.summary} rows={3} required className="field-input" />
        </div>
        <div>
          <label htmlFor="seoTitle" className="field-label">Search title</label>
          <input id="seoTitle" name="seoTitle" defaultValue={draft.seoTitle} maxLength={70} className="field-input" />
        </div>
        <div>
          <label htmlFor="seoDescription" className="field-label">Search description</label>
          <input id="seoDescription" name="seoDescription" defaultValue={draft.seoDescription} maxLength={170} className="field-input" />
        </div>
        <div>
          <label htmlFor="authorPersonSlug" className="field-label">Author</label>
          <select id="authorPersonSlug" name="authorPersonSlug" defaultValue={draft.authorPersonSlug} className="field-input">
            <option value="">None shown</option>
            {people.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="reviewerPersonSlug" className="field-label">Clinical reviewer named on the page</label>
          <select id="reviewerPersonSlug" name="reviewerPersonSlug" defaultValue={draft.reviewerPersonSlug} className="field-input">
            <option value="">None shown</option>
            {people.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <section aria-labelledby="blocks-h" className="space-y-3">
        <h2 id="blocks-h" className="text-xl">Content blocks</h2>
        <p className="text-sm text-muted">Links use [label](/path) or [label](https://…). HTML is not allowed.</p>
        <ol className="space-y-3">
          {items.map((it, i) => (
            <li key={it.key} className="rounded border border-black/10 bg-white p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                <strong className="mr-auto">{i + 1}. {it.block.type}</strong>
                <button type="button" onClick={() => move(i, -1)} aria-label={`Move block ${i + 1} up`} className="underline">Up</button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Move block ${i + 1} down`} className="underline">Down</button>
                <button type="button" onClick={() => remove(i)} aria-label={`Remove block ${i + 1}`} className="underline text-red-800">Remove</button>
              </div>
              <BlockFields
                id={`b${it.key}`}
                item={it}
                onChange={(b) => update(i, b)}
                onJson={(json, err, b) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, json, jsonError: err, block: b ?? x.block } : x)))}
              />
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label htmlFor="addType" className="field-label">Add block</label>
            <select id="addType" value={addType} onChange={(e) => setAddType(e.target.value)} className="field-input">
              {Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <button type="button" className="btn btn-outline" onClick={() => setItems((xs) => [...xs, wrap(structuredClone(TEMPLATES[addType]))])}>Add</button>
        </div>
      </section>

      <button disabled={pending || hasJsonError} className="btn btn-dark">{pending ? "Saving…" : "Save draft"}</button>
      {hasJsonError && <p className="field-error">Fix the block marked with an error before saving.</p>}
    </form>
  );
}

function BlockFields({ id, item, onChange, onJson }: {
  id: string;
  item: Item;
  onChange: (b: Block) => void;
  onJson: (json: string, err: string | undefined, b?: Block) => void;
}) {
  const b = item.block;
  switch (b.type) {
    case "heading":
      return (
        <div className="flex gap-2">
          <label className="sr-only" htmlFor={`${id}-lvl`}>Level</label>
          <select id={`${id}-lvl`} value={b.level} onChange={(e) => onChange({ ...b, level: Number(e.target.value) as 2 | 3 })} className="field-input w-24">
            <option value={2}>H2</option><option value={3}>H3</option>
          </select>
          <label className="sr-only" htmlFor={id}>Heading text</label>
          <input id={id} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} className="field-input" />
        </div>
      );
    case "paragraph":
    case "callout":
      return (
        <>
          <label className="sr-only" htmlFor={id}>{b.type} text</label>
          <textarea id={id} rows={4} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} className="field-input" />
        </>
      );
    case "list":
      return (
        <>
          <label className="block text-sm"><input type="checkbox" checked={!!b.ordered} onChange={(e) => onChange({ ...b, ordered: e.target.checked })} /> Numbered</label>
          <label className="sr-only" htmlFor={id}>List items, one per line</label>
          <textarea id={id} rows={Math.max(3, b.items.length + 1)} value={b.items.join("\n")} onChange={(e) => onChange({ ...b, items: e.target.value.split("\n") })} className="field-input" />
          <p className="text-sm text-muted">One item per line.</p>
        </>
      );
    case "cta":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <div><label className="field-label" htmlFor={`${id}-t`}>Button text</label><input id={`${id}-t`} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} className="field-input" /></div>
          <div><label className="field-label" htmlFor={`${id}-h`}>Link</label><input id={`${id}-h`} value={b.href} onChange={(e) => onChange({ ...b, href: e.target.value })} className="field-input" /></div>
        </div>
      );
    default: {
      const text = item.json ?? JSON.stringify(b, null, 2);
      return (
        <>
          <label className="sr-only" htmlFor={id}>{b.type} block data</label>
          <textarea
            id={id}
            rows={Math.min(18, text.split("\n").length + 1)}
            value={text}
            aria-invalid={!!item.jsonError}
            aria-describedby={item.jsonError ? `${id}-err` : undefined}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value) as Block;
                if (parsed.type !== b.type) throw new Error("type");
                onJson(e.target.value, undefined, parsed);
              } catch {
                onJson(e.target.value, "This block is not valid data.");
              }
            }}
            className="field-input font-mono text-sm"
          />
          {item.jsonError && <p id={`${id}-err`} className="field-error">{item.jsonError}</p>}
        </>
      );
    }
  }
}
