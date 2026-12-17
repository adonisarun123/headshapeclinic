import { LiteYouTube } from "@/components/LiteYouTube";
import { VIDEO_PLAYER_NOTE as PLAYER_NOTE, type ChannelVideo } from "@/lib/videos";

function gridCols(n: number) {
  return n >= 3 ? "md:grid-cols-2 lg:grid-cols-3" : n === 2 ? "md:grid-cols-2" : "max-w-xl";
}

function VideoGrid({ videos }: { videos: ChannelVideo[] }) {
  return (
    <div className={`grid gap-8 ${gridCols(videos.length)}`}>
      {videos.map((v) => (
        <LiteYouTube key={v.id} id={v.id} title={v.title} />
      ))}
    </div>
  );
}

/**
 * A row of the clinic's videos. Dr Vybhav (17 Dec 2026): embed videos, but do not link to or name
 * the YouTube channels, so there are no channel links or "From ... on YouTube" lines.
 */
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
  return (
    <section aria-labelledby={headingId} className={`video-shelf not-prose no-print ${className}`}>
      <H id={headingId} className={H === "h2" ? "text-3xl md:text-4xl" : "text-2xl"}>{heading}</H>
      {intro && <p className="mt-3 max-w-[60ch] text-pretty text-muted">{intro}</p>}
      <div className="mt-6"><VideoGrid videos={videos} /></div>
      <p className="mt-6 text-sm text-muted">{PLAYER_NOTE}</p>
    </section>
  );
}

/** Parent resources: every topic the clinic covers, with a jump list to each group. */
export function VideoLibrary({
  groups,
  heading,
  intro,
  headingId,
  className = "",
}: {
  groups: { slug: string; heading: string; videos: ChannelVideo[] }[];
  heading: string;
  intro?: string;
  headingId: string;
  className?: string;
}) {
  const shown = groups.filter((g) => g.videos.length);
  if (!shown.length) return null;
  return (
    <section aria-labelledby={headingId} className={`video-shelf not-prose no-print ${className}`}>
      <h2 id={headingId} className="text-3xl md:text-4xl">{heading}</h2>
      {intro && <p className="mt-3 max-w-[60ch] text-pretty text-muted">{intro}</p>}
      <nav aria-label="Video topics" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {shown.map((g) => (
            <li key={g.slug}>
              <a href={`#videos-${g.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 hover:border-ink">{g.heading}</a>
            </li>
          ))}
        </ul>
      </nav>
      {shown.map((g) => (
        <section key={g.slug} aria-labelledby={`videos-${g.slug}`} className="mt-12">
          <h3 id={`videos-${g.slug}`} className="text-2xl">{g.heading}</h3>
          <div className="mt-5"><VideoGrid videos={g.videos} /></div>
        </section>
      ))}
      <p className="mt-8 text-sm text-muted">{PLAYER_NOTE}</p>
    </section>
  );
}
