import Link from "next/link";
import { UiIcon } from "./icons/UiIcon";

type Props = {
  cities: string[];
  /** Lead-in shown before the scrolling list. */
  label?: string;
  variant?: "dark" | "light";
  className?: string;
};

/**
 * Scrolling strip of the cities where the clinic sees families (Dr Vybhav, Dec 2026: show the cities
 * prominently and on more pages). Cities come from approved coverage records, never hard-coded.
 * The list is printed twice so the scroll loops; the copy is hidden from screen readers.
 * With reduced motion the strip stops and the cities wrap instead.
 */
export function CityTicker({ cities, label = "Helmet therapy available in", variant = "dark", className = "" }: Props) {
  if (!cities.length) return null;
  const items = (hidden: boolean) => (
    <ul className="city-ticker-list" aria-hidden={hidden || undefined}>
      {cities.map((c) => (
        <li key={c}><UiIcon name="pin" className="size-4 shrink-0 opacity-70" />{c}</li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Cities" className={`city-ticker no-print ${variant === "dark" ? "on-dark bg-ink text-white" : "bg-white text-ink"} ${className}`}>
      <div className="city-ticker-inner">
        <p className="city-ticker-label">{label}</p>
        <div className="city-ticker-track">
          <div className="city-ticker-move">
            {items(false)}
            {items(true)}
          </div>
        </div>
        <Link href="/contact-us#request" className="city-ticker-link tap">Ask about your city</Link>
      </div>
    </section>
  );
}
