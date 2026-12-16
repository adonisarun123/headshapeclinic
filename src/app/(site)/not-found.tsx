import Link from "next/link";
import { PageCta } from "@/components/PageCta";
import { DEFAULT_CTA } from "@/lib/cta";
import { getSettings } from "@/lib/content";

export default async function NotFound() {
  const { contact } = await getSettings();
  return (
    <div className="mx-auto max-w-site px-4 py-20 md:px-5">
      <h1 className="text-[2.25rem] md:text-[3.25rem]">We could not find that page</h1>
      <p className="mt-4 max-w-[60ch] text-xl">The page may have moved. These links may help:</p>
      <ul className="mt-6 space-y-2 text-lg">
        <li><Link className="text-forest underline" href="/">Home</Link></li>
        <li><Link className="text-forest underline" href="/positional-plagiocephaly">Flat head syndrome</Link></li>
        <li><Link className="text-forest underline" href="/overview">Craniosynostosis overview</Link></li>
        <li><Link className="text-forest underline" href="/helmet-therapy">Helmet therapy</Link></li>
        <li><Link className="text-forest underline" href="/the-team">The team</Link></li>
        <li><Link className="text-forest underline" href="/contact-us">Request a consultation</Link></li>
      </ul>
      <PageCta
        variant="band"
        className="mt-12 max-w-3xl"
        contact={contact}
        copy={{ ...DEFAULT_CTA, heading: "Looking for help with your baby's head shape?" }}
      />
    </div>
  );
}
