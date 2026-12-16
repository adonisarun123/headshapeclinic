"use client";

import { useEffect, useState } from "react";

type Item = { id: string; text: string };

/**
 * "On this page" list. On wide screens it sits in the left rail and marks the section being read;
 * on phones it is a closed disclosure under the page heading so it never pushes the text down.
 */
export function PageToc({ items, variant }: { items: Item[]; variant: "rail" | "inline" }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    if (variant !== "rail") return;
    const els = items.map((it) => document.getElementById(it.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    // The current section is the last one whose heading has scrolled above the upper third of the screen.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      let id: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      setCurrent(id);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items, variant]);

  const list = (
    <ul className="toc-list">
      {items.map((it) => (
        <li key={it.id}>
          <a href={`#${it.id}`} aria-current={current === it.id ? "true" : undefined}>{it.text}</a>
        </li>
      ))}
    </ul>
  );

  if (variant === "inline") {
    return (
      <details className="toc-inline no-print">
        <summary>On this page <span className="text-muted">({items.length} sections)</span></summary>
        {list}
      </details>
    );
  }

  return (
    <nav aria-labelledby="toc-h" className="toc-rail no-print">
      <h2 id="toc-h" className="toc-title">On this page</h2>
      {list}
    </nav>
  );
}
