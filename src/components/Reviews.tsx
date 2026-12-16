import { ReviewText } from "@/components/ReviewText";
import { GOOGLE_PROFILE_URL, REVIEWS, type Review } from "@/lib/reviews";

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
      {/* Phones: swipe sideways through the first reviews instead of scrolling past three long cards. */}
      <ul className="review-rail mt-8 md:mt-10" aria-label="Reviews, swipe for more">
        {REVIEWS.slice(0, 3).map((r) => <Card key={r.url} r={r} tone={tone} />)}
      </ul>
      {REVIEWS.length > 3 && (
        <details className="reviews-more mt-5">
          <summary className="btn btn-outline cursor-pointer list-none">Read {REVIEWS.length - 3} more reviews</summary>
          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {REVIEWS.slice(3).map((r) => <Card key={r.url} r={r} tone={tone} />)}
          </ul>
        </details>
      )}
      <p className="mt-8 text-sm text-muted">
        Reviews are copied word for word from Google.{" "}
        <a href={GOOGLE_PROFILE_URL} className="py-3 font-semibold text-forest underline underline-offset-4" rel="noopener noreferrer" target="_blank">
          See all reviews on Google<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  );
}

function Card({ r, tone }: { r: Review; tone: "light" | "paper" }) {
  return (
    <li>
      <figure className={`review-card ${tone === "paper" ? "bg-white" : "bg-paper"}`}>
        <div className="flex items-center justify-between gap-3">
          <Stars rating={r.rating} />
          <span className="text-[0.8125rem] font-semibold uppercase tracking-wide text-muted">{r.topic}</span>
        </div>
        <div className="mb-6 flex flex-col"><ReviewText body={r.body} /></div>
        <figcaption className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4 text-sm">
          <span>
            <span className="block font-semibold text-ink">{r.name}</span>
            <span className="text-muted">Google review, {r.year}</span>
          </span>
          <a href={r.url} className="tap shrink-0 font-semibold text-forest underline underline-offset-4" rel="noopener noreferrer" target="_blank">
            Read on Google<span className="sr-only"> (review by {r.name}, opens in a new tab)</span>
          </a>
        </figcaption>
      </figure>
    </li>
  );
}
