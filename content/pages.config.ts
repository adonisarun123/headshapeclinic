/**
 * Page register for the migration (PRD pages 22-23). Titles and descriptions
 * follow the PRD editorial examples; body content comes from content/migrated.json
 * and is marked as awaiting clinical review until a reviewer approves it.
 */
export type PageConfig = {
  path: string;
  legacyKey: string;
  template:
    | "condition" | "overview" | "therapy" | "procedures" | "service" | "generic" | "safety_hold"
    | "foundation" | "policies";
  navLabel: string;
  parentPath?: string;
  h1: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  status?: "published" | "held";
  sortOrder: number;
  topics?: string[];
};

export const PAGE_CONFIG: PageConfig[] = [
  {
    path: "/positional-plagiocephaly",
    legacyKey: "positional-plagiocephaly",
    template: "condition",
    navLabel: "Positional plagiocephaly",
    h1: "Positional plagiocephaly",
    summary: "A flat spot on one side of the back of a baby's head, often from lying in the same position. It usually becomes visible 2 to 3 months after birth.",
    seoTitle: "Positional Plagiocephaly (Flat Spot on Baby's Head) | The Head Shape Clinic",
    seoDescription: "What positional plagiocephaly is, how it differs from craniosynostosis, what parents can try at home and when helmet therapy is considered.",
    sortOrder: 10,
  },
  {
    path: "/positional-brachycephaly-1",
    legacyKey: "positional-brachycephaly-1",
    template: "condition",
    navLabel: "Positional brachycephaly",
    h1: "Positional brachycephaly",
    summary: "A wide, flat area across the whole back of a baby's head, often from lying on the back for long periods.",
    seoTitle: "Positional Brachycephaly (Flat Back of the Head) | The Head Shape Clinic",
    seoDescription: "Learn about positional brachycephaly, how a clinician assesses a flat back of the head and the care options available. Request a consultation.",
    sortOrder: 11,
  },
  {
    path: "/overview",
    legacyKey: "overview",
    template: "overview",
    navLabel: "Craniosynostosis overview",
    h1: "Craniosynostosis: an overview for parents",
    summary: "Craniosynostosis is a condition present from birth where one or more growth plates (sutures) in a baby's skull close too early. It changes the head shape and can raise pressure on the brain.",
    seoTitle: "Craniosynostosis Overview for Parents | The Head Shape Clinic",
    seoDescription: "Causes, effects, types, diagnosis and treatment of craniosynostosis explained for parents, with links to each suture type and our surgical team.",
    sortOrder: 20,
  },
  {
    path: "/metopic-synostosis", legacyKey: "metopic-synostosis", template: "condition", navLabel: "Metopic synostosis", parentPath: "/overview",
    h1: "Metopic synostosis",
    summary: "The growth plate down the middle of the forehead closes early, which can give the forehead a triangular shape (trigonocephaly).",
    seoTitle: "Metopic Synostosis (Trigonocephaly) | The Head Shape Clinic",
    seoDescription: "What metopic synostosis is, how it differs from a metopic ridge and how it is treated at different ages. Meet the craniofacial team.",
    sortOrder: 21,
  },
  {
    path: "/unicoronal-synostosis", legacyKey: "unicoronal-synostosis", template: "condition", navLabel: "Unicoronal synostosis", parentPath: "/overview",
    h1: "Unicoronal synostosis",
    summary: "The growth plate on one side, running from ear to the top of the head, closes early. One side of the forehead can look flat.",
    seoTitle: "Unicoronal Synostosis | The Head Shape Clinic",
    seoDescription: "Unicoronal synostosis explained for parents: signs, effects and surgical options, with links to the craniosynostosis guide and team.",
    sortOrder: 22,
  },
  {
    path: "/sagittal-synostosis", legacyKey: "sagittal-synostosis", template: "condition", navLabel: "Sagittal synostosis", parentPath: "/overview",
    h1: "Sagittal synostosis",
    summary: "The growth plate along the top of the head closes early, which makes the head long and narrow (scaphocephaly).",
    seoTitle: "Sagittal Synostosis (Scaphocephaly) | The Head Shape Clinic",
    seoDescription: "What sagittal synostosis is, what families may notice and how endoscopic or open surgery is chosen. Meet the surgical team.",
    sortOrder: 23,
  },
  {
    path: "/bicoronal-synostosis", legacyKey: "bicoronal-synostosis", template: "condition", navLabel: "Bicoronal synostosis", parentPath: "/overview",
    h1: "Bicoronal synostosis",
    summary: "The growth plates on both sides, running from ear to ear over the top of the head, close early. The head can look short and wide.",
    seoTitle: "Bicoronal Synostosis | The Head Shape Clinic",
    seoDescription: "Bicoronal synostosis explained for parents, including how it is assessed and treated, with links to related craniosynostosis topics.",
    sortOrder: 24,
  },
  {
    path: "/lambdoid-synostosis", legacyKey: "lambdoid-synostosis", template: "condition", navLabel: "Lambdoid synostosis", parentPath: "/overview",
    h1: "Lambdoid synostosis",
    summary: "A rare type of craniosynostosis where a growth plate at the back of the head closes early. It can look similar to a positional flat spot.",
    seoTitle: "Lambdoid Synostosis | The Head Shape Clinic",
    seoDescription: "Lambdoid synostosis and how it differs from positional plagiocephaly. Common questions answered, with links to treatment options.",
    sortOrder: 25,
  },
  {
    path: "/syndromes", legacyKey: "syndromes", template: "overview", navLabel: "Syndromic craniosynostosis", parentPath: "/overview",
    h1: "Syndromic craniosynostosis",
    summary: "In some children, craniosynostosis is part of a wider genetic condition such as Apert, Crouzon or Pfeiffer syndrome. Care is planned over several stages.",
    seoTitle: "Syndromic Craniosynostosis (Apert, Crouzon, Pfeiffer) | The Head Shape Clinic",
    seoDescription: "An overview of syndromic craniosynostosis for parents, including common syndromes and how staged treatment is planned.",
    sortOrder: 26,
  },
  {
    path: "/helmet-therapy", legacyKey: "helmet-therapy", template: "therapy", navLabel: "Helmet therapy",
    h1: "Helmet therapy for babies",
    summary: "A custom cranial helmet gently guides head growth over several months. It is used for moderate to severe positional flat head and after endoscopic craniosynostosis surgery.",
    seoTitle: "Helmet Therapy for Babies | The Head Shape Clinic",
    seoDescription: "Learn what to expect at a helmet therapy assessment, meet the team and check where appointments are available. Request a consultation with the clinic.",
    sortOrder: 30,
    topics: ["helmet-therapy"],
  },
  {
    path: "/surgeries", legacyKey: "surgeries", template: "procedures", navLabel: "Surgery",
    h1: "Surgery for craniosynostosis",
    summary: "Open surgery, endoscopic surgery with helmet therapy and spring-assisted expansion are the main surgical options. The right choice depends on the child's age and condition.",
    seoTitle: "Craniosynostosis Surgery: Open, Endoscopic and Springs | The Head Shape Clinic",
    seoDescription: "How open, endoscopic and spring-assisted craniosynostosis surgery differ, where they are performed and what recovery involves.",
    sortOrder: 31,
  },
  {
    path: "/ear-well-system", legacyKey: "ear-well-system", template: "service", navLabel: "Ear Well System",
    h1: "Ear Well System",
    summary: "A non-surgical moulding device can reshape a newborn's ear when treatment starts in the first weeks of life.",
    seoTitle: "EarWell Ear Moulding for Newborns | The Head Shape Clinic",
    seoDescription: "Non-surgical ear moulding for newborn ear shape differences: who it suits, timing and what treatment involves.",
    sortOrder: 32,
  },
  {
    path: "/head-shaping-pillow", legacyKey: "head-shaping-pillow", template: "generic", navLabel: "Head Shaping Pillow",
    h1: "BUMI Head Shaping Pillow",
    summary: "An ergonomic baby pillow designed to support the baby's head and help prevent and correct flat head shapes in the first months of life.",
    seoTitle: "BUMI Head Shaping Pillow | The Head Shape Clinic",
    seoDescription: "The BUMI head shaping pillow: features, benefits, technical specifications and instructions for use and cleaning. Ask the clinic about availability.",
    sortOrder: 90,
  },
  {
    path: "/contribute", legacyKey: "contribute", template: "foundation", navLabel: "Contribute",
    h1: "Contribute to Shishu Alamban Foundation",
    summary: "The Head Shape Clinic supports Shishu Alamban Foundation, which helps children with structural birth defects get treatment.",
    seoTitle: "Contribute to Shishu Alamban Foundation | The Head Shape Clinic",
    seoDescription: "How The Head Shape Clinic supports Shishu Alamban Foundation and how you can contribute to care for children with structural birth defects.",
    sortOrder: 95,
  },
  {
    path: "/policies", legacyKey: "policies", template: "policies", navLabel: "Policies",
    h1: "Policies",
    summary: "Terms, privacy, refund, cancellation, return and shipping policies for The Head Shape Clinic website.",
    seoTitle: "Policies | The Head Shape Clinic",
    seoDescription: "Terms and conditions, privacy policy, refund and cancellation policies for The Head Shape Clinic.",
    sortOrder: 99,
  },
];

/** Article topic assignment for the /blog filters. */
export const ARTICLE_TOPIC_MAP: Record<string, string[]> = {
  "understanding-and-addressing-infant-head-shape-deformities": ["flat-head"],
  "understanding-pediatric-head-shape-concerns": ["flat-head"],
  "open-vs-endoscopic-craniosynostosis-surgery": ["craniosynostosis"],
  "understanding-ear-deformities-and-the-earwell-system": ["ear-shape"],
  "understanding-craniosynostosis-in-infants": ["craniosynostosis"],
  "understanding-the-head-shape-clinic": ["about-the-clinic"],
  "guide-to-orthotic-helmet-therapy": ["helmet-therapy", "flat-head"],
};

/** Related links rendered at the foot of each page (SEO-05: link condition, treatment and team both ways). */
export const RELATED: Record<string, { href: string; label: string }[]> = {
  "/positional-plagiocephaly": [
    { href: "/positional-brachycephaly-1", label: "Positional brachycephaly" },
    { href: "/lambdoid-synostosis", label: "Lambdoid synostosis: a look-alike to rule out" },
    { href: "/helmet-therapy", label: "Helmet therapy for babies" },
    { href: "/the-team", label: "Meet the orthotic team" },
  ],
  "/positional-brachycephaly-1": [
    { href: "/positional-plagiocephaly", label: "Positional plagiocephaly" },
    { href: "/bicoronal-synostosis", label: "Bicoronal synostosis" },
    { href: "/helmet-therapy", label: "Helmet therapy for babies" },
  ],
  "/overview": [
    { href: "/surgeries", label: "Surgery for craniosynostosis" },
    { href: "/helmet-therapy", label: "Helmet therapy after endoscopic surgery" },
    { href: "/the-team", label: "Meet the craniofacial team" },
  ],
  "/metopic-synostosis": [
    { href: "/overview", label: "Back to the craniosynostosis guide" },
    { href: "/unicoronal-synostosis", label: "Unicoronal synostosis" },
    { href: "/surgeries", label: "Surgery for craniosynostosis" },
    { href: "/the-team", label: "Meet the craniofacial team" },
  ],
  "/unicoronal-synostosis": [
    { href: "/overview", label: "Back to the craniosynostosis guide" },
    { href: "/bicoronal-synostosis", label: "Bicoronal synostosis" },
    { href: "/surgeries", label: "Surgery for craniosynostosis" },
  ],
  "/sagittal-synostosis": [
    { href: "/overview", label: "Back to the craniosynostosis guide" },
    { href: "/surgeries", label: "Surgery for craniosynostosis" },
    { href: "/the-team", label: "Meet the surgical team" },
  ],
  "/bicoronal-synostosis": [
    { href: "/overview", label: "Back to the craniosynostosis guide" },
    { href: "/unicoronal-synostosis", label: "Unicoronal synostosis" },
    { href: "/syndromes", label: "Syndromic craniosynostosis" },
  ],
  "/lambdoid-synostosis": [
    { href: "/overview", label: "Back to the craniosynostosis guide" },
    { href: "/positional-plagiocephaly", label: "Positional plagiocephaly" },
    { href: "/surgeries", label: "Surgery for craniosynostosis" },
  ],
  "/syndromes": [
    { href: "/overview", label: "Back to the craniosynostosis guide" },
    { href: "/surgeries", label: "Spring-assisted cranial expansion and other surgery" },
    { href: "/the-team", label: "Meet the craniofacial team" },
  ],
  "/helmet-therapy": [
    { href: "/positional-plagiocephaly", label: "Positional plagiocephaly" },
    { href: "/surgeries", label: "Endoscopic surgery with helmet therapy" },
    { href: "/the-team", label: "Meet the orthotic team" },
    { href: "/f/guide-to-orthotic-helmet-therapy", label: "Parent guide to orthotic helmet therapy" },
  ],
  "/surgeries": [
    { href: "/overview", label: "Craniosynostosis overview" },
    { href: "/helmet-therapy", label: "Helmet therapy after surgery" },
    { href: "/the-team", label: "Meet the surgical team" },
    { href: "/f/open-vs-endoscopic-craniosynostosis-surgery", label: "Open vs endoscopic surgery explained" },
  ],
  "/ear-well-system": [
    { href: "/f/understanding-ear-deformities-and-the-earwell-system", label: "Understanding ear shape differences in newborns" },
  ],
};
