import Link from "next/link";

export type Crumb = { href: string; label: string };

/** NAV-02: every linked level points to a real destination. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm">
      <ol className="flex flex-wrap items-center gap-1 text-muted">
        {items.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-ink">{c.label}</span>
            ) : (
              <Link href={c.href} className="py-3 text-forest underline">{c.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
