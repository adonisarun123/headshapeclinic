import { REVIEWS } from "@/lib/reviews";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5 text-[#b7791f]" role="img" aria-label={`Rated ${rating} out of 5 on Google`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill={i < rating ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2">
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8Z" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

const fmt = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** Real Google reviews, quoted in full with a link to each original. */
export function Reviews({ headingId, heading = "Real stories from real families", tone = "light" }: { headingId: string; heading?: string; tone?: "light" | "paper" }) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id={headingId} className="text-balance text-4xl md:text-5xl">{heading}</h2>
          <p className="mt-4 text-pretty text-muted">What parents wrote about the clinic on Google, in their own words.</p>
        </div>
      </div>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {REVIEWS.map((r) => (
          <li key={r.url}>
            <figure className={`review-card ${tone === "paper" ? "bg-white" : "bg-paper"}`}>
              <div className="flex items-center justify-between gap-3">
                <Stars rating={r.rating} />
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">{r.topic}</span>
              </div>
              <blockquote className="mt-4 flex-1 text-pretty text-lg leading-relaxed text-ink">
                <p>&ldquo;{r.body}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-6 flex items-end justify-between gap-3 border-t border-line pt-4 text-sm">
                <span>
                  <span className="block font-semibold text-ink">{r.name}</span>
                  <span className="text-muted">{fmt(r.date)}</span>
                </span>
                <a href={r.url} className="font-semibold text-forest underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                  Read on Google<span className="sr-only"> (review by {r.name}, opens in a new tab)</span>
                </a>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
