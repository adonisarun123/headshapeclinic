/** A clinic-hosted video. No autoplay (PRD); nothing downloads until the parent presses play. */
export function SiteVideo({ src, poster, title, caption, tone = "light" }: { src: string; poster?: string; title: string; caption?: string; tone?: "light" | "dark" }) {
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-lg bg-ink shadow-[0_20px_50px_-25px_rgb(0_0_0/0.6)]">
        <video controls preload="none" playsInline poster={poster} className="block aspect-video w-full" aria-label={title}>
          <source src={src} type={src.endsWith(".webm") ? "video/webm" : "video/mp4"} />
          Your browser cannot play this video. <a href={src}>Download it</a>.
        </video>
      </div>
      <figcaption className={`mt-3 ${tone === "dark" ? "text-white/85" : ""}`}>
        <span className="block font-semibold">{title}</span>
        {caption && <span className={`block text-sm ${tone === "dark" ? "text-white/70" : "text-muted"}`}>{caption}</span>}
      </figcaption>
    </figure>
  );
}
