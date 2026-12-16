import Link from "next/link";
import { getCoverage } from "@/lib/content";

/** Single source for service coverage: banners, FAQs and markup all read the same records (PRD LOC-01, AT-05). */
export async function CoverageList({ service, compact = false }: { service: string; compact?: boolean }) {
  const rows = await getCoverage(service);
  const cities = rows.filter((r) => r.mode === "in_person");
  if (!cities.length) {
    return (
      <p className="my-6">Call the clinic to check where this service is available.</p>
    );
  }
  const list = cities.map((c) => c.city);
  if (compact) return <>{list.join(", ")}</>;
  return (
    <section aria-labelledby={`cov-${service}`} className="not-prose my-8 rounded-md bg-charcoal p-6 text-white on-dark">
      <h2 id={`cov-${service}`} className="!m-0 text-2xl">Where this is available</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {cities.map((c) => (
          <li key={c.city} className="rounded-full border border-white/30 px-3 py-1 text-sm">
            {c.city}{c.venueName ? ` · ${c.venueName}` : ""}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-white/80">
        Availability can change. <Link href="/contact-us" className="underline">Contact the clinic</Link> to confirm a venue and date before you travel.
      </p>
    </section>
  );
}
