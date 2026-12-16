/** Google Maps embed for the clinic. Lazy so it loads only when the parent scrolls to it. */
export function ClinicMap({ name, lat, lng, query }: { name: string; lat: number | null; lng: number | null; query: string }) {
  const q = lat != null && lng != null ? `${lat},${lng}` : query;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&hl=en&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-md border border-line bg-paper">
        <iframe
          src={src}
          title={`Map showing ${name}`}
          className="block aspect-[4/3] w-full md:aspect-[16/9]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <figcaption className="mt-3">
        <a href={directions} className="tap inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4" rel="noopener noreferrer" target="_blank">
          Get directions in Google Maps<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
