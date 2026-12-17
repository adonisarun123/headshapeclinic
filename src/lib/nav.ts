export type NavLink = { href: string; label: string; description?: string; /** Desktop label below 1280px, where the bar is tight. */ shortLabel?: string };
export type NavGroup = { label: string; href?: string; children: NavLink[] };
export type NavItem = NavLink | NavGroup;

export const isGroup = (i: NavItem): i is NavGroup => "children" in i;

/** PRD navigation: clinical vocabulary kept, each term paired with a short description. */
export const NAV_LEFT: NavItem[] = [
  { href: "/the-team", label: "The team" },
  {
    label: "Flat head syndrome",
    children: [
      { href: "/positional-plagiocephaly", label: "Positional plagiocephaly", description: "A flat spot on one side of the back of the head" },
      { href: "/positional-brachycephaly-1", label: "Positional brachycephaly", description: "A wide, flat back of the head" },
    ],
  },
  {
    label: "Craniosynostosis",
    href: "/overview",
    children: [
      { href: "/overview", label: "Overview", description: "Start here: skull growth plates that close early" },
      { href: "/metopic-synostosis", label: "Metopic synostosis", description: "Triangular forehead" },
      { href: "/unicoronal-synostosis", label: "Unicoronal synostosis", description: "One side of the forehead flattened" },
      { href: "/sagittal-synostosis", label: "Sagittal synostosis", description: "Long, narrow head" },
      { href: "/bicoronal-synostosis", label: "Bicoronal synostosis", description: "Short, wide head" },
      { href: "/lambdoid-synostosis", label: "Lambdoid synostosis", description: "Rare flattening at the back" },
      { href: "/syndromes", label: "Syndromic craniosynostosis", description: "Part of a wider genetic condition" },
    ],
  },
];

export const NAV_RIGHT: NavItem[] = [
  {
    label: "Treatments",
    children: [
      { href: "/helmet-therapy", label: "Helmet therapy", description: "A custom helmet that guides head growth" },
      { href: "/surgeries", label: "Surgery", description: "Open, endoscopic and spring-assisted options" },
      { href: "/head-shaping-pillow", label: "Head shaping pillow", description: "The BUMI pillow and how it is used" },
      { href: "/ear-well-system", label: "Ear Well System", description: "Non-surgical ear correction for newborns" },
      { href: "/costs", label: "Costs and payments", description: "Consultation and treatment fees, and paying online" },
    ],
  },
  { href: "/blog", label: "Parent resources" },
  { href: "/international-families", label: "International families", shortLabel: "International" },
  { href: "/contact-us", label: "Contact" },
];

export const FOOTER_LINKS: NavLink[] = [
  { href: "/the-team", label: "Meet the team" },
  { href: "/helmet-therapy", label: "Helmet therapy" },
  { href: "/surgeries", label: "Craniosynostosis surgery" },
  { href: "/head-shaping-pillow", label: "Head shaping pillow" },
  { href: "/ear-well-system", label: "Ear Well System" },
  { href: "/blog", label: "Parent resources" },
  { href: "/contact-us", label: "Request a consultation" },
  { href: "/international-families", label: "Families outside India" },
  { href: "/costs", label: "Costs and payments" },
  { href: "/contribute", label: "Contribute" },
  { href: "/policies", label: "Policies" },
];
