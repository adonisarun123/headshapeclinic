"use client";

import { useId, useState } from "react";

/** Long reviews start clamped; the full text is one tap away. */
export function ReviewText({ body }: { body: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const long = body.length > 320;
  return (
    <>
      <blockquote id={id} className={`mt-4 whitespace-pre-line text-pretty text-lg leading-relaxed text-ink ${long && !open ? "line-clamp-7" : ""}`}>
        <p>&ldquo;{body}&rdquo;</p>
      </blockquote>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={id} className="tap mt-1 self-start text-sm font-semibold text-forest underline underline-offset-4">
          {open ? "Show less" : "Read the full review"}
        </button>
      )}
    </>
  );
}
