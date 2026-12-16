import { LiteYouTube } from "@/components/LiteYouTube";
import { CHANNELS, type ChannelVideo } from "@/lib/videos";

/** A row of videos from the clinic's and Dr Vybhav's YouTube channels, with links to both channels. */
export function VideoShelf({
  videos,
  heading = "Videos",
  intro,
  headingId,
  className = "",
  as: H = "h2",
}: {
  videos: ChannelVideo[];
  heading?: string;
  intro?: string;
  headingId?: string;
  className?: string;
  as?: "h2" | "h3";
}) {
  if (!videos.length) return null;
  const cols = videos.length >= 3 ? "md:grid-cols-2 lg:grid-cols-3" : videos.length === 2 ? "md:grid-cols-2" : "max-w-xl";
  return (
    <section aria-labelledby={headingId} className={`video-shelf not-prose no-print ${className}`}>
      <H id={headingId} className={H === "h2" ? "text-3xl md:text-4xl" : "text-2xl"}>{heading}</H>
      {intro && <p className="mt-3 max-w-[60ch] text-pretty text-muted">{intro}</p>}
      <div className={`mt-6 grid gap-8 ${cols}`}>
        {videos.map((v) => (
          <div key={v.id}>
            <LiteYouTube id={v.id} title={v.title} />
            <p className="mt-1 text-sm text-muted">From {CHANNELS[v.channel].name} on YouTube</p>
          </div>
        ))}
      </div>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
        {Object.values(CHANNELS).map((c) => (
          <a key={c.url} href={c.url} rel="noopener noreferrer" target="_blank" className="tap font-semibold text-forest underline underline-offset-4">
            {c.name} on YouTube<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </p>
    </section>
  );
}
