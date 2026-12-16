"use client";

import { useState } from "react";

/** PRD: no autoplay or third-party player on load. The iframe loads only after the user chooses to play. */
export function LiteYouTube({ id, title, start }: { id: string; title: string; start?: number | null }) {
  const [play, setPlay] = useState(false);
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start ? `&start=${start}` : ""}`;
  return (
    <figure className="m-0">
      <div className="relative aspect-video overflow-hidden rounded-md bg-ink">
        {play ? (
          <iframe
            src={src}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlay(true)}
            className="group absolute inset-0 flex h-full w-full items-center justify-center"
            aria-label={`Play video: ${title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} className="absolute inset-0 h-full w-full object-cover opacity-80 grayscale" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-mint text-ink shadow-lg group-hover:scale-105 group-focus-visible:scale-105">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 font-semibold">{title}</figcaption>
      <p className="text-sm text-muted">Opens a YouTube player when you press play. Captions are available in the player where provided.</p>
    </figure>
  );
}
