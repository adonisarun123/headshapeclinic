import Link from "next/link";
import { UiIcon } from "./icons/UiIcon";

type Props = {
  cities: string[];
  /** Lead-in shown before the list. */
  label?: string;
  variant?: "dark" | "light";
  className?: string;
};

/**
 * Strip of the cities where the clinic sees families (Dr Vybhav, Dec 2026: show the cities
 * prominently and on more pages). Cities come from approved coverage records, never hard-coded.
 * Static since the Dec 2026 website review: a moving strip is hard to read and to tap, so the
 * cities now simply wrap, followed by a plain link.
 */
export function CityTicker({ cities, label = "Helmet therapy available in", variant = "dark", className = "" }: Props) {
  if (!cities.length) return null;
  return (
    <section aria-label="Cities" className={`city-ticker no-print ${variant === "dark" ? "on-dark bg-ink text-white" : "bg-white text-ink"} ${className}`}>
      <div className="city-ticker-inner">
        <p className="city-ticker-label">{label}</p>
        <ul className="city-ticker-list">
          {cities.map((c) => (
            <li key={c}><UiIcon name="pin" className="size-4 shrink-0 opacity-70" />{c}</li>
          ))}
        </ul>
        <Link href="/contact-us#request" className="city-ticker-link tap">Ask about your city</Link>
      </div>
    </section>
  );
}
