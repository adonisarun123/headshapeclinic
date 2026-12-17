import Image from "next/image";
import Link from "next/link";
import { UiIcon } from "@/components/icons/UiIcon";

type Card = { title: string; href: string; fallback: string; image: string; alt: string };

/** The cards from the previous homepage, with the clinic's own photos, plus Ear Well (clinic team, Dec 2026). Photos are stored in black and white. */
const CARDS: Card[] = [
  { title: "Flat head", href: "/positional-brachycephaly-1", fallback: "/positional-plagiocephaly", image: "/images/topics/flat-head.webp", alt: "Side view of a baby's head" },
  { title: "Positional plagiocephaly", href: "/positional-plagiocephaly", fallback: "/overview", image: "/images/topics/positional-plagiocephaly.webp", alt: "Baby's head seen from above, flatter on one side" },
  { title: "Metopic synostosis", href: "/metopic-synostosis", fallback: "/overview", image: "/images/topics/metopic-synostosis.webp", alt: "Baby's forehead seen from above" },
  { title: "Unicoronal synostosis", href: "/unicoronal-synostosis", fallback: "/overview", image: "/images/topics/unicoronal-synostosis.webp", alt: "Baby's forehead seen from above, one side flatter" },
  { title: "Sagittal synostosis", href: "/sagittal-synostosis", fallback: "/overview", image: "/images/topics/sagittal-synostosis.webp", alt: "Long, narrow baby's head seen from above" },
  { title: "Helmet therapy", href: "/helmet-therapy", fallback: "/overview", image: "/images/topics/helmet-therapy.webp", alt: "Baby wearing a cranial helmet, eyes covered for privacy" },
  { title: "Endoscopic surgery", href: "/surgeries", fallback: "/overview", image: "/images/topics/endoscopic-surgery.webp", alt: "Surgeons operating" },
  { title: "Baby head shaping pillow", href: "/head-shaping-pillow", fallback: "/positional-plagiocephaly", image: "/images/topics/head-shaping-pillow.webp", alt: "Baby lying on a head shaping pillow" },
  { title: "Ear Well System", href: "/ear-well-system", fallback: "/overview", image: "/images/topics/ear-well-system.jpg", alt: "A newborn's ear in the Ear Well moulding device" },
];

/** `published` lets a card fall back to a live page while its own page is unpublished, so no card leads to a 404. */
export function CommonTopics({ published }: { published: Set<string> }) {
  return (
    <ul className="common-topics">
      {CARDS.map((c) => {
        const href = published.has(c.href) ? c.href : c.fallback;
        return (
          <li key={c.title}>
            <Link href={href} className="common-card group">
              <span className="common-card-img">
                <Image src={c.image} alt={c.alt} width={560} height={560} sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 50vw" className="h-full w-full object-cover" />
              </span>
              <span className="mt-3 flex items-start justify-between gap-2">
                <span className="text-lg font-semibold leading-snug text-ink md:text-xl">{c.title}</span>
                <UiIcon name="arrow" className="topic-arrow mt-1 size-5 shrink-0" />
              </span>
              <span className="mt-1 text-sm font-semibold uppercase tracking-wide text-forest">Learn more</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
