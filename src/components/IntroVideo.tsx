/** The clinic's own 41-second intro, self-hosted. No autoplay (PRD); nothing loads until the parent presses play. */
export function IntroVideo() {
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-lg bg-ink shadow-[0_20px_50px_-25px_rgb(0_0_0/0.6)]">
        <video
          controls
          preload="none"
          playsInline
          poster="/media/head-shape-clinic-intro.jpg"
          className="block aspect-video w-full"
          aria-describedby="intro-video-summary"
        >
          <source src="/media/head-shape-clinic-intro.mp4" type="video/mp4" />
          Your browser cannot play this video. <a href="/media/head-shape-clinic-intro.mp4">Download it (MP4, 2.5 MB)</a>.
        </video>
      </div>
      <figcaption id="intro-video-summary" className="mt-4 text-sm text-white/75">
        <details>
          <summary className="tap cursor-pointer font-semibold text-white/90">What the video shows (41 seconds, music only)</summary>
          <p className="mt-2 max-w-[65ch]">
            Seen from above, an uneven head shape such as plagiocephaly or brachycephaly is common and treatable in infancy. A custom cranial
            helmet gently guides head growth towards a more balanced shape, with each helmet made from a 3D scan of the baby&apos;s head. Assessment,
            scanning and fitting are available in cities across India. To talk to the clinic, call or WhatsApp +91 95355 81616.
          </p>
        </details>
      </figcaption>
    </figure>
  );
}
