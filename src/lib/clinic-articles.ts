import type { Block } from "./blocks";

/**
 * Dr Vybhav Deraje's own patient guides on drvybhavderaje.com (Dec 2026, his ask: "integrate our
 * articles into the references area where you have mentioned other articles, wherever possible").
 *
 * Only head shape and craniosynostosis guides that exist on https://drvybhavderaje.com/blog are listed;
 * each URL and title was opened and checked on 19 Dec 2026. Keep titles exactly as on his site.
 * They are shown under a page's Sources (never on pages without one), so they are added at render time
 * and the stored page revisions stay untouched.
 */
export type ClinicArticle = { title: string; url: string };

const BLOG = "https://drvybhavderaje.com/blog";

export const CLINIC_ARTICLES = {
  types: { title: "Sagittal, Metopic, Coronal, Lambdoid: The 4 Types of Craniosynostosis Explained", url: `${BLOG}/types-of-craniosynostosis` },
  keyholeOrOpen: { title: "Keyhole or Open Surgery for Craniosynostosis: What Decides", url: `${BLOG}/keyhole-vs-open-craniosynostosis-surgery` },
  over6Months: { title: "My Child Is Over 6 Months. Is It Too Late for Craniosynostosis Treatment?", url: `${BLOG}/craniosynostosis-diagnosed-after-6-months` },
  flatHeadOrSynostosis: { title: "Flat Head or Craniosynostosis? How the Two Are Told Apart", url: `${BLOG}/flat-head-or-craniosynostosis` },
  roundOut: { title: "\u201CIt Will Round Out on Its Own\u201D: When That Is True and When It Is Not", url: `${BLOG}/will-flat-head-round-out-on-its-own` },
  helmetOrNot: { title: "Helmet or No Helmet? How the Decision Is Made", url: `${BLOG}/baby-helmet-or-no-helmet` },
  preparing: { title: "Preparing for a Craniofacial Consultation: What to Send, Bring and Ask", url: `${BLOG}/preparing-for-craniofacial-consultation` },
} satisfies Record<string, ClinicArticle>;

type Key = keyof typeof CLINIC_ARTICLES;

const SYNOSTOSIS: Key[] = ["types", "keyholeOrOpen", "over6Months", "preparing"];
const FLAT_HEAD: Key[] = ["flatHeadOrSynostosis", "roundOut", "helmetOrNot"];

/** Which guides go with which page, most relevant first. Ear Well has no matching guide yet. */
const BY_PATH: Record<string, Key[]> = {
  "/sagittal-synostosis": SYNOSTOSIS,
  "/metopic-synostosis": SYNOSTOSIS,
  "/unicoronal-synostosis": SYNOSTOSIS,
  "/bicoronal-synostosis": SYNOSTOSIS,
  "/lambdoid-synostosis": ["types", "flatHeadOrSynostosis", "keyholeOrOpen", "over6Months", "preparing"],
  "/syndromes": ["types", "keyholeOrOpen", "over6Months", "preparing"],
  "/surgeries": ["keyholeOrOpen", "over6Months", "types", "preparing"],
  "/overview": ["types", "flatHeadOrSynostosis", "keyholeOrOpen", "preparing"],
  "/positional-plagiocephaly": FLAT_HEAD,
  "/positional-brachycephaly-1": FLAT_HEAD,
  "/helmet-therapy": ["helmetOrNot", "roundOut", "flatHeadOrSynostosis"],
};

export function clinicArticlesFor(path: string): ClinicArticle[] {
  return (BY_PATH[path] ?? []).map((k) => CLINIC_ARTICLES[k]);
}

/**
 * Adds the clinic's own guides to the page's Sources block, if the page has one.
 * Returns the blocks unchanged when there is no Sources block or no matching guide.
 */
export function withClinicArticles(blocks: Block[], path: string): Block[] {
  const articles = clinicArticlesFor(path);
  if (!articles.length) return blocks;
  const i = blocks.findIndex((b) => b.type === "citations");
  if (i < 0) return blocks;
  const cites = blocks[i] as Extract<Block, { type: "citations" }>;
  const cited = new Set(cites.items.map((c) => c.url));
  const clinic = articles.filter((a) => !cited.has(a.url));
  if (!clinic.length) return blocks;
  return [...blocks.slice(0, i), { ...cites, clinic }, ...blocks.slice(i + 1)];
}
