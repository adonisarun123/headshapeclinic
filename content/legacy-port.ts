/**
 * Content restored from the previous website (theheadshapeclinic.com, crawled 2026-12-16).
 *
 * The first migration left out some sections, photos, videos and one whole page. This file
 * describes each correction once; scripts/sync-legacy-content.ts applies it to the database as a
 * new revision of each page, so the previous revision stays in the history and can be restored.
 *
 * Text is the previous site's own wording. Photos and files were downloaded into /public so the
 * site no longer depends on the old GoDaddy CDN; the six Getty article photos are still served
 * from that CDN (see README "Before launch" on stock and Getty licences).
 */
import type { Block, FaqItem } from "@/lib/blocks";

type Blocks = Block[];

/** A page change. `blocks` receives the page's current (migrated) blocks and returns the new list. */
export type PageEdit = {
  path: string;
  reason: string;
  status?: "published";
  template?: "condition" | "service" | "generic" | "therapy" | "procedures" | "foundation" | "article";
  navLabel?: string;
  title?: string;
  summary?: string;
  seoTitle?: string;
  seoDescription?: string;
  blocks: (current: Blocks, migrated: Blocks) => Blocks;
};

export type PersonEdit = {
  slug: string;
  reason: string;
  set: Partial<{
    organisation: string;
    qualifications: string[];
    sameAs: string[];
    bio: Blocks;
  }>;
};

const p = (text: string): Block => ({ type: "paragraph", text });
const h2 = (text: string): Block => ({ type: "heading", level: 2, text });
const ul = (items: string[]): Block => ({ type: "list", items });
const faqItem = (q: string, ...a: (string | string[])[]): FaqItem => ({
  q,
  a: a.map((x) => (Array.isArray(x) ? { type: "list" as const, items: x } : { type: "paragraph" as const, text: x })),
});

/** Insert `add` just before the first block matching `where` (or at the end if none matches). */
function insertBefore(blocks: Blocks, where: (b: Block) => boolean, add: Blocks): Blocks {
  const i = blocks.findIndex(where);
  return i < 0 ? [...blocks, ...add] : [...blocks.slice(0, i), ...add, ...blocks.slice(i)];
}
/** Insert `add` just after the last block of the run that starts at the first match of `where`. */
function insertAfterSection(blocks: Blocks, heading: string, add: Blocks): Blocks {
  const i = blocks.findIndex((b) => b.type === "heading" && b.text === heading);
  if (i < 0) return [...blocks, ...add];
  let j = i + 1;
  while (j < blocks.length && blocks[j].type === "paragraph") j++;
  return [...blocks.slice(0, j), ...add, ...blocks.slice(j)];
}
const has = (blocks: Blocks, pred: (b: Block) => boolean) => blocks.some(pred);
/** Swap old CDN images for the local copies downloaded from the same source. */
function localise(blocks: Blocks, map: Record<string, string>): Blocks {
  return blocks.map((b) => {
    if (b.type !== "image") return b;
    const key = Object.keys(map).find((k) => b.src.includes(k));
    return key ? { ...b, src: map[key] } : b;
  });
}

const EAR_FAQ_TITLE = "Frequently Asked Questions";

export const PAGE_EDITS: PageEdit[] = [
  {
    path: "/positional-brachycephaly-1",
    reason: "Page was a draft (404) because the old site did not respond during the first migration. Restored in full.",
    status: "published",
    blocks: () => [
      p("Positional brachycephaly is also called Deformational brachycephaly. It is the most common type of [Flat Head syndrome](/positional-plagiocephaly)."),
      p("This condition occurs when a baby's head is positioned in a single position (over the back) for a long time. Due to this, the back of the head becomes flat. This resulted mainly from the 'Back to Sleep' campaign that was initiated by the USA and imitated by the world with the intention to prevent Sudden Infant Death Syndrome. The head appears flat and sometimes there is peaking at the vertex area of the skull. In this condition the cranial index or ratio is abnormally high (more than 90)."),
      p("This usually starts being visible 2-3 months after birth."),
      { type: "image", src: "/images/legacy/brachycephaly.jpeg", alt: "Side view of a baby's head with a flat back of the head (positional brachycephaly)" },
      {
        type: "faq",
        title: "Frequently Asked Questions on Positional brachycephaly",
        items: [
          faqItem(
            "The back of the head of my baby is flat. Should I be concerned?",
            "This can be due to 2 primary reasons: Positional brachycephaly, and Bicoronal or Bilambdoid Craniosynostosis. It is important to differentiate the 2 conditions because both conditions need a totally different approach. A thorough assessment by a Craniofacial surgeon is necessary.",
          ),
          faqItem(
            "Is flat head more common in preterm babies?",
            "This is more common in preterm babies and babies who are sick and are placed in NICU for a long period. This is usually because preterm and sick babies are weak, with very low muscle tone, and are not able to move their head often enough.",
          ),
          faqItem(
            "What are the differences between Deformational brachycephaly and bicoronal synostosis?",
            "In Deformational brachycephaly, the head is flat but there are no major forehead or eye deformities. The brain is not affected because the sutures are open.",
            "In [Bicoronal synostosis](/bicoronal-synostosis), the head shape is flat and is associated with other deformities like towering (tall head), eye deformities (Harlequin deformity and Exophthalmos) and facial deformities (Midface hypoplasia - Dish face).",
          ),
          faqItem(
            "What can I do to improve this?",
            "Once Craniosynostosis has been ruled out, you can try many techniques to improve the shape of the head.",
            [
              "Changing the position of the head of the child often. Ask your doctor for a detailed explanation.",
              "Increasing tummy time can greatly improve the shape of the head as the head is no longer in contact with the bed for long hours.",
              "Using special pillows like Mustard pillow or Doughnut pillow also can help.",
              "The traditional Indian saree Jhula also has been shown to decrease the incidence of positional problems.",
            ],
          ),
          faqItem(
            "Does this need treatment?",
            "The requirement of treatment depends on the severity of the condition.",
            "Mild to moderate positional brachycephaly can be managed expectantly using the measures mentioned previously. Mild cases almost always get better. Moderate cases might need further treatment if there is no response. In comparison to plagiocephaly, we are very conservative in advising any treatment for brachycephaly.",
            "In severe positional brachycephaly, especially when the condition affects the facial appearance also, we usually recommend [Orthotic Helmet Therapy](/helmet-therapy) for a period of 3-4 months for complete correction.",
          ),
        ],
      },
      {
        type: "videos",
        title: "Video",
        items: [
          { youtubeId: "1_c2vHCyooM", start: 43, title: "Flat Head Syndrome" },
          { youtubeId: "m_xrsoc2d1k", start: null, title: "Small Head size" },
        ],
      },
    ],
  },
  {
    path: "/ear-well-system",
    reason: "Restore the Ear Well banner photo, the three highlights, the brochure download and the Ear Well video.",
    navLabel: "Ear Well System",
    title: "Ear Well System",
    blocks: (current, migrated) => {
      const intro = migrated.filter((b) => b.type === "paragraph").slice(0, 2);
      const faq = current.find((b) => b.type === "faq") ?? migrated.find((b) => b.type === "faq");
      return [
        { type: "image", src: "/images/legacy/earwell-banner.jpg", alt: "The EarWell transformation in five steps: before treatment, three treatment stages, and the ear after treatment" },
        ...intro,
        {
          type: "features",
          items: [
            { title: "Non surgical", text: "Uses a moulding device. No cuts. No surgery. Avoids future surgery." },
            { title: "4-6 weeks treatment", text: "Quick results: 93-95% results when the treatment is started within the first 14 days of birth." },
            { title: "Real Results", text: "Proven outcomes: over 600,000 babies have already benefited from Ear Well." },
          ],
        },
        {
          type: "video",
          src: "/media/earwell-intro.mp4",
          poster: "/media/earwell-intro.jpg",
          title: "Ear Well - Infant Ear Correction System",
          caption: "Short video depicting the process of Ear Well (about 1 minute).",
        },
        ...(faq ? [{ ...faq, title: faq.type === "faq" ? (faq.title ?? EAR_FAQ_TITLE) : EAR_FAQ_TITLE } as Block] : []),
        { type: "download", title: "Brochure", label: "Download the Ear Well brochure (PDF)", href: "/docs/earwell-brochure.pdf", meta: "PDF, 6.6 MB. Full details of the ear shapes Ear Well can treat." },
      ];
    },
  },
  {
    path: "/helmet-therapy",
    reason: "Restore the section heading and photo for positional flat head, the helmet photo after endoscopic surgery, and the orthotic partner logos.",
    blocks: (current) => {
      let b = localise(current, { "blob-38339f1": "/images/legacy/helmet-positional.jpg" });
      const firstHeading = "Helmet Therapy for Positional Plagiocephaly & Positional Brachycephaly";
      if (!has(b, (x) => x.type === "heading" && x.text === firstHeading)) b = [h2(firstHeading), ...b];
      if (!has(b, (x) => x.type === "image" && x.src.includes("helmet-after-endoscopic"))) {
        b = insertAfterSection(b, "Helmet Therapy for Craniosynostosis - After Endoscopic Strip Craniectomy", [
          { type: "image", src: "/images/legacy/helmet-after-endoscopic.webp", alt: "Baby wearing a cranial helmet after endoscopic strip craniectomy, eyes covered for privacy" },
        ]);
      }
      if (!has(b, (x) => x.type === "logos")) {
        b = insertBefore(b, (x) => x.type === "coverage" || x.type === "faq", [
          {
            type: "logos",
            title: "Our Orthotic Partners",
            items: [
              { src: "/images/legacy/partner-orthomerica.jpg", alt: "Orthomerica" },
              { src: "/images/legacy/partner-starband.jpg", alt: "STARband" },
            ],
            note: "Available at Bengaluru, Delhi, Mumbai, Chennai, Kochi, Hyderabad, Pune, Ahmedabad, Lucknow & Kolkata.",
          },
        ]);
      }
      return b;
    },
  },
  {
    path: "/surgeries",
    reason: "Restore the surgical facility partner logos and the 'available at Bengaluru & Mumbai' line.",
    blocks: (current) => {
      if (has(current, (x) => x.type === "logos")) return current;
      return insertBefore(current, (x) => x.type === "faq", [
        {
          type: "logos",
          title: "Our Surgical Facility Partners",
          items: [
            { src: "/images/legacy/partner-aster.jpg", alt: "Aster Whitefield Hospital" },
            { src: "/images/legacy/partner-surya.jpg", alt: "Surya Hospitals" },
            { src: "/images/legacy/partner-aesthetica-veda.webp", alt: "Aesthetica Veda" },
          ],
          note: "Surgical services available at Bengaluru & Mumbai.",
        },
      ]);
    },
  },
  {
    path: "/contribute",
    reason: "Restore the six campaign posters, the Shishu Alamban website link and its logo.",
    blocks: (current) => {
      let b = localise(current, { "PHOTO-2026-02-28-15-04-19": "/images/legacy/contribute-15-04-19.jpg" });
      if (!has(b, (x) => x.type === "gallery")) {
        b = insertAfterSection(b, "Why we do this? And why should you?", [
          {
            type: "gallery",
            title: null,
            images: [
              { src: "/images/legacy/contribute-14-09-07.jpg", alt: "Poster: Your child's treatment can change another child's life" },
              { src: "/images/legacy/contribute-14-09-13.jpg", alt: "Poster: At The Head Shape Clinic, every treatment you choose goes beyond just your child" },
              { src: "/images/legacy/contribute-14-09-18.jpg", alt: "Poster: Your child's journey supports another child born with defects" },
              { src: "/images/legacy/contribute-14-09-24.jpg", alt: "Poster: In collaboration with Shishu Alamban Foundation, we ensure care reaches those who truly need it" },
              { src: "/images/legacy/contribute-14-09-29.jpg", alt: "Poster: One decision, two lives. Your child gets care, another child gets hope" },
              { src: "/images/legacy/contribute-14-09-34.jpg", alt: "Poster: Not just treatment. A purpose, a mission, a movement" },
            ],
          },
          h2("Visit Shishu Alamban website"),
          p("[Visit the Shishu Alamban Foundation website](https://www.shishualamban.org/) to learn more, volunteer or donate."),
          { type: "image", src: "/images/legacy/contribute-website.jpg", alt: "Shishu Alamban Foundation logo" },
        ]);
      }
      return b;
    },
  },
  {
    path: "/head-shaping-pillow",
    reason: "Arun chose (2026-12-16) to restore the BUMI pillow page's information and photos without the Buy Now link; enquiries go to WhatsApp or phone.",
    status: "published",
    template: "generic",
    navLabel: "Head Shaping Pillow",
    title: "BUMI Head Shaping Pillow",
    summary: "An ergonomic baby pillow designed to support the baby's head and help prevent and correct flat head shapes in the first months of life.",
    seoTitle: "BUMI Head Shaping Pillow | The Head Shape Clinic",
    seoDescription: "The BUMI head shaping pillow: features, benefits, technical specifications and instructions for use and cleaning. Ask the clinic about availability.",
    blocks: (_current, migrated) => {
      const body = localise(
        migrated.filter((b) => !(b.type === "paragraph" && /buy now/i.test(b.text)) && !(b.type === "cta")),
        { "10.04.18": "/images/legacy/pillow-1.jpg" },
      );
      // Photos from the previous page, placed with the sections they illustrated.
      let b = insertBefore(body, (x) => x.type === "heading" && /^Technical specifications$/i.test(x.text), [
        { type: "image", src: "/images/legacy/pillow-2.jpg", alt: "Baby lying on the BUMI head shaping pillow" },
      ]);
      b = insertBefore(b, (x) => x.type === "heading" && /^Instructions/i.test(x.text), [
        { type: "gallery", title: null, images: [
          { src: "/images/legacy/pillow-3.jpg", alt: "The BUMI head shaping pillow" },
          { src: "/images/legacy/pillow-4.jpg", alt: "Diagram of the BUMI pillow: headrest cavity, removable and washable cover, cervical zone support and pressure-relieving foam" },
        ] },
      ]);
      return [
        ...b,
        { type: "callout", text: "To ask about the BUMI pillow, [request a call back](/contact-us#request), call +91 95355 81616 or message the clinic on WhatsApp." },
        { type: "callout", text: "For safe sleep, place your baby on their back on a firm, flat surface, and ask your paediatrician or the clinic before using any pillow." },
      ];
    },
  },
];

/** Featured photos shown at the top of each article on the previous site. */
export const ARTICLE_COVERS: Record<string, { src: string; alt: string }> = {
  "guide-to-orthotic-helmet-therapy": { src: "https://img1.wsimg.com/isteam/getty/2099526459/:/rs=w:1200,m", alt: "Toddler playing with building blocks" },
  "open-vs-endoscopic-craniosynostosis-surgery": { src: "https://img1.wsimg.com/isteam/getty/503400301/:/rs=w:1200,m", alt: "Doctor gently examining a baby's head" },
  "understanding-and-addressing-infant-head-shape-deformities": { src: "https://img1.wsimg.com/isteam/getty/1342152699/:/rs=w:1200,m", alt: "Baby with abnormal head shape, seen from the front and the side" },
  "understanding-craniosynostosis-in-infants": { src: "https://img1.wsimg.com/isteam/getty/2204037910/:/rs=w:1200,m", alt: "Doctor holding an awareness ribbon" },
  "understanding-ear-deformities-and-the-earwell-system": { src: "https://img1.wsimg.com/isteam/getty/1503361445/:/rs=w:1200,m", alt: "Close-up of an ear" },
  "understanding-pediatric-head-shape-concerns": { src: "/images/legacy/article-flat-head.jpg", alt: "Baby with flat head, seen from above" },
  "understanding-the-head-shape-clinic": { src: "https://img1.wsimg.com/isteam/getty/2232114024/:/rs=w:1200,m", alt: "Child in a scanner" },
};

export const PERSON_EDITS: PersonEdit[] = [
  { slug: "dr-sonal-jain-atluri", reason: "Second hospital from the previous profile.", set: { organisation: "Surya Hospitals, Mumbai; Sir H.N. Reliance Hospital, Mumbai" } },
  { slug: "dr-dipesh-rao", reason: "Full affiliation from the previous profile.", set: { organisation: "Smile Train Leadership Centre, Bhagwan Mahaveer Jain Hospital, Bengaluru" } },
  { slug: "dr-dheeraj-masapu", reason: "Full affiliation from the previous profile.", set: { organisation: "Aster International Institute of Neurosciences & Spine Care, Aster Whitefield Hospital, Bengaluru" } },
  {
    slug: "mini-krishnan",
    reason: "RCI registration number from the previous profile.",
    set: { qualifications: ["Certified Orthotist and Prosthetist", "RCI registration number: A02001", "MSc Prosthetics and Orthotics, University of Strathclyde"] },
  },
  {
    slug: "dr-vybhav-deraje",
    reason: "'Connect with Dr Vybhav Deraje' links from the previous profile.",
    set: { sameAs: ["https://drvybhavderaje.com/", "https://www.facebook.com/theheadshapeclinic", "https://www.instagram.com/theheadshapeclinic", "https://www.youtube.com/@drvybhavderaje"] },
  },
  {
    slug: "pradeep-kumar",
    reason: "The previous profile's headings and bullet lists had been flattened into run-on paragraphs.",
    set: {
      qualifications: ["C.P.O", "Cranial Remolding Specialist | Rehabilitation Consultant", "Certified in Cranial Remolding (Orthomerica, USA)"],
      bio: [
        p("(Over 20 Years of Experience in Advance Prosthetics, Pediatric & Neuro-Orthotic Rehabilitation)"),
        p("Pradeep is renowned Clinical Prosthetist and orthotist with over 20 years of experience in advanced Assistive Technologies and Rehabilitation, including a decade-long specialization in Cranial Remolding therapy for infants with head shape deformities such as plagiocephaly, brachycephaly, scaphocephaly, and trigonocephaly."),
        p("As one of the first certified cranial remolding orthotists in India (Orthomerica, USA), he has treated and corrected hundreds of cranial deformation cases across India and neighbouring countries through evidence-based, non-invasive cranial remolding therapy."),
        h2("Why Parents Trust Him"),
        ul([
          "10+ years of hands-on experience in treating cranial deformities in infants",
          "Certified cranial remolding specialist by Orthomerica (USA) for cranial remolding orthosis",
          "Successfully fitted several custom cranial helmets for infants aged 3 to 18 months",
          "Known for accurate assessment, compassionate counseling, and precise follow-ups",
          "One of the few experts in India offering internationally accepted cranial orthoses",
        ]),
        h2("Professional Expertise"),
        ul([
          "Custom Cranial Remolding Therapy (Cranial Band, Cranial Remolding Orthosis, STARband, Orthomerica)",
          "Pediatric head shape assessments using anthropometric protocols and digital scanning",
          "Parental guidance on repositioning techniques and home exercises",
          "Collaboration with pediatricians, neurologists, and physiotherapists for holistic care",
          "Transparent prognosis discussions, follow-ups and progress tracking throughout therapy",
        ]),
        h2("Clinical Journey"),
        p("Pradeep has held senior roles at leading rehabilitation organizations, where he managed large-scale clinical operations and trained several clinicians. He has successfully established multiple rehabilitation centers and brought cutting-edge prosthetic and orthotic solutions—including cranial remolding- to urban and underserved areas alike."),
        h2("Certifications"),
        ul([
          "Certified in Cranial Remolding – Orthomerica, USA",
          "Certified for Paediatric Orthotics – Surestep, USA",
          "Certified for Neuro Orthotics – Becker Orthopedic, USA",
          "Certified in Advanced Prosthetics management from Ottobock, Ossur, Blatchford (UK), Steeper (UK), Proteor (USA), and College Park (USA).",
        ]),
        { type: "callout", text: "“Each baby is unique — and so is their journey. My goal is to make that journey smoother, safer, and more confident for parents.” — Pradeep Kumar" },
      ],
    },
  },
];

/** Settings restored from the previous site's footer and homepage. */
export const SOCIAL_LINKS = [
  { label: "Facebook", url: "https://www.facebook.com/theheadshapeclinic" },
  { label: "Instagram", url: "https://www.instagram.com/theheadshapeclinic" },
  { label: "YouTube", url: "https://www.youtube.com/@drvybhavderaje" },
];

const PAYMENT_LINK = "https://pages.razorpay.com/pl_QZCucjAc7Z6iQN/view";

/**
 * Settings changes. `set` is merged into the stored value (fields not named are kept).
 * Payment link and go-ahead to show it: Arun, 2026-12-16.
 */
export const SETTING_EDITS: { key: string; reason: string; set: Record<string, unknown> | unknown[] }[] = [
  { key: "social", reason: "Facebook and Instagram links from the previous site's footer.", set: SOCIAL_LINKS },
  { key: "videoConsultation", reason: "Payment link confirmed by Arun (2026-12-16); fee INR 1,200 as on the previous site.", set: { paymentUrl: PAYMENT_LINK, verified: true } },
  { key: "generalPayment", reason: "Payment link confirmed by Arun (2026-12-16).", set: { url: PAYMENT_LINK, verified: true } },
];
