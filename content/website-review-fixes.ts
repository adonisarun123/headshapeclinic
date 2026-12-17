/**
 * Content corrections from the Monk Mantra website review (17 Dec 2026), applied by
 * scripts/website-review-content.ts. Every change is an exact text edit on the live revision,
 * so the script refuses to touch a page whose text has changed since this file was written.
 *
 * Not changed here (Arun, 17 Dec 2026): the BUMI pillow page and its Buy button.
 */

/** Replace `find` (a substring) with `replace`. It must appear exactly once in the page. */
export type TextFix = { find: string; replace: string; why: string };
/** Remove a list item whose whole text equals `item`. It must appear `count` times (default 1) in the page. */
export type RemoveItem = { item: string; why: string; count?: number };

export type PageFix = {
  path: string;
  edits?: TextFix[];
  removeItems?: RemoveItem[];
  /** New summary (visible intro) and meta description, both complete sentences. */
  summary?: string;
  seoDescription?: string;
  /** Mark the image with this exact src as sensitive and move it to just after the block whose text starts with `after`. */
  sensitiveImage?: { src: string; after: string };
};

const SAFE_SLEEP =
  "Always put your baby to sleep on their back, on a firm, flat surface with no pillows, positioners or soft bedding. Position changes and tummy time are for when your baby is awake and someone is watching.";

export const WEBSITE_REVIEW_FIXES: PageFix[] = [
  // ---- Infant sleep (review: highest priority) ----
  {
    path: "/positional-plagiocephaly",
    edits: [
      { find: "Using special pillows like Mustard pillow or Doughnut pillow also can help.", replace: SAFE_SLEEP, why: "Pillows in a baby's sleep space go against safe sleep advice (AAP, NIH)." },
      { find: "The head appears twisted and wonky and sometimes", replace: "Seen from above, the head can look uneven, and sometimes", why: "Respectful wording for a baby's head shape." },
    ],
    removeItems: [
      { item: "The traditional Indian saree Jhula also has been shown to decrease the incidence of positional problems.", why: "Hammock sleeping is not safe sleep advice, and no source was given." },
    ],
  },
  {
    path: "/positional-brachycephaly-1",
    edits: [
      { find: "Using special pillows like Mustard pillow or Doughnut pillow also can help.", replace: SAFE_SLEEP, why: "Pillows in a baby's sleep space go against safe sleep advice (AAP, NIH)." },
      { find: "with the intention to prevent Sudden Infant Death Syndrome.", replace: "with the intention to prevent Sudden Infant Death Syndrome. Sleeping on the back is still the safest way for babies to sleep.", why: "Make clear that back sleeping remains the advice." },
    ],
    removeItems: [
      { item: "The traditional Indian saree Jhula also has been shown to decrease the incidence of positional problems.", why: "Hammock sleeping is not safe sleep advice, and no source was given." },
    ],
  },
  {
    path: "/f/understanding-pediatric-head-shape-concerns",
    edits: [
      { find: "Create a Flexible Environment: Use soft surfaces and safe sleep practices to reduce external pressure on the head.", replace: "Keep Sleep Safe: Put your baby to sleep on their back on a firm, flat surface, with no pillows or soft bedding. Vary their position and give tummy time while they are awake and watched.", why: "Soft sleep surfaces are unsafe for babies." },
      { find: "Observe Sleep Positions: Vary infant sleep positions to prevent positional plagiocephaly. Rotate their head orientation while ensuring they sleep safely.", replace: "Alternate Head Direction: Always put your baby to sleep on their back. You can alternate which way their head faces from night to night, for example by changing where they lie in the cot.", why: "\"Vary sleep positions\" could be read as side or tummy sleeping." },
    ],
    summary: "Noticing an unusual head shape early lets you get advice sooner. This guide covers common causes of head shape differences in children, the challenges they can bring and practical steps parents can take.",
    seoDescription: "Common causes of head shape differences in children, the challenges they can bring and practical steps parents can take.",
  },
  {
    path: "/f/understanding-and-addressing-infant-head-shape-deformities",
    edits: [
      { find: "Adjust sleeping positions under professional guidance.", replace: "Always place your baby on their back to sleep, and ask your clinician how to vary head position safely.", why: "Keep back sleeping explicit." },
      { find: "Maintaining varied sleeping positions can also aid in reducing pressure points.", replace: "Alternating which way your baby's head faces while they sleep on their back can also reduce pressure on one spot.", why: "\"Varied sleeping positions\" could be read as side or tummy sleeping." },
    ],
    summary: "A baby's skull is soft in the first months, so steady pressure on one spot can cause flattening or an uneven shape. This guide covers the early signs, the common causes and the treatment options, from repositioning to helmet therapy.",
    seoDescription: "Early signs, common causes and treatment options for flat spots and uneven head shapes in babies.",
  },

  // ---- Surgery: graphic photo and conflicting ICU advice ----
  {
    path: "/surgeries",
    sensitiveImage: {
      src: "https://img1.wsimg.com/isteam/ip/810d5675-8575-48ce-87c6-ab2bbe60a0c5/C126C1D5-E4E7-43D3-855C-B4C183988107.jpeg/:/rs=w:1200,cg:true,m",
      after: "This a major surgery requiring 4-5 days of admission",
    },
    edits: [
      { find: "lesser need for blood transfusion, no need for ICU stay, shorter hospital stay,", replace: "lesser need for blood transfusion, no planned ICU admission (usually only a few hours of monitoring in the ICU after the operation), shorter hospital stay,", why: "The FAQ describes a few hours in the ICU after endoscopic surgery." },
    ],
  },
  {
    path: "/f/open-vs-endoscopic-craniosynostosis-surgery",
    edits: [
      { find: "custom molding helmets are typically required for 6–12 months", replace: "custom moulding helmets are usually needed for several months (at The Head Shape Clinic, typically 6 to 15 months, depending on the head shape and how it responds)", why: "Match the clinic's helmet therapy page (6 to 15 months)." },
    ],
    summary: "Craniosynostosis happens when one or more of the sutures in a baby's skull close too early, limiting normal skull growth. This guide compares open and endoscopic surgery: how each works, the usual age for each and what recovery involves.",
    seoDescription: "Open and endoscopic craniosynostosis surgery compared: how each works, the usual age for each and what recovery involves.",
  },
  {
    path: "/f/understanding-craniosynostosis-in-infants",
    edits: [
      { find: "most infants require helmet therapy to guide skull growth over the next 6–12 months.", replace: "most infants need helmet therapy to guide skull growth over the following months (at The Head Shape Clinic, typically 6 to 15 months).", why: "Match the clinic's helmet therapy page (6 to 15 months)." },
    ],
    summary: "Craniosynostosis happens when one or more of the sutures in a baby's skull close too early, which can limit skull and brain growth. This guide explains the signs to look for, how it is diagnosed and the treatment options.",
    seoDescription: "What craniosynostosis is, the signs to look for, how it is diagnosed and the treatment options.",
  },

  // ---- Prognosis and respectful language ----
  {
    path: "/syndromes",
    edits: [
      { find: "Babies also can have developmental delay, obstructive sleep apnoea & mental retardation.", replace: "Babies can also have developmental delay, learning difficulties and obstructive sleep apnoea.", why: "Outdated, disrespectful term." },
      { find: "In Crouzon syndrome, there is usually only Craniofacial anomalies. No hand anomalies occur. Babies have high chances of raised intracranial pressure, vision loss, mental retardation and developmental delay.", replace: "In Crouzon syndrome, the differences are usually in the skull and face only; the hands are not affected. Babies can develop raised pressure inside the head and eye problems, so regular checks are important. Most children with Crouzon syndrome have normal intelligence, though some have developmental delay.", why: "MedlinePlus Genetics: people with Crouzon syndrome usually have normal intelligence. Removes an outdated term." },
    ],
  },
  {
    path: "/metopic-synostosis",
    edits: [
      { find: "Some babies can have speech and learning difficulties or developmental delay. This can range from a mild delay to full blown autism.", replace: "Some babies can have speech and learning difficulties or developmental delay, so the team follows each child's development over time.", why: "No source supports the autism wording (see clinical-review.md item 4)." },
    ],
  },

  // ---- One city list across the site ----
  {
    path: "/helmet-therapy",
    edits: [
      { find: "We are available at Bengaluru, Delhi, Mumbai, Kochi, Chennai, Hyderabad & Kolkata.", replace: "Helmet therapy is available in Bengaluru, Delhi, Kochi, Mumbai, Chennai, Hyderabad, Pune, Ahmedabad, Lucknow and Kolkata.", why: "The FAQ listed 7 cities; the approved list has 10." },
    ],
  },

  // ---- Policies: retail boilerplate and services outside India ----
  {
    path: "/policies",
    removeItems: [
      { item: "Cranioalign LLP does not accept cancellation requests for perishable items like flowers, eatables, etc. However, the refund / replacement can be made if the user establishes that the quality of the product delivered is not good.", why: "Retail boilerplate: the clinic does not sell flowers or food.", count: 2 },
    ],
    edits: [
      { find: "We do not offer any product /service under this Platform outside India and your personal data will primarily be stored and processed in India.", replace: "We provide consultations and treatment in India. Families who live outside India can contact us through this Platform about care in India, and your personal data will primarily be stored and processed in India.", why: "The site now invites enquiries from families abroad." },
    ],
  },

  // ---- Article introductions that stopped mid-word at 280 characters ----
  {
    path: "/f/guide-to-orthotic-helmet-therapy",
    summary: "Orthotic helmet therapy gently guides a baby's head growth towards a more even shape. This guide explains how it works, which babies it can help and what to expect during treatment.",
    seoDescription: "How orthotic helmet therapy gently guides a baby's head growth, which babies it can help and what to expect during treatment.",
  },
  {
    path: "/f/understanding-ear-deformities-and-the-earwell-system",
    summary: "Ear shape differences are common in newborns, and most do not affect hearing. This guide explains the common types and how the EarWell system can reshape the ear without surgery when treatment starts in the first weeks of life.",
    seoDescription: "Common newborn ear shape differences, and how the EarWell system can reshape the ear without surgery when started early.",
  },
  {
    path: "/f/understanding-the-head-shape-clinic",
    summary: "Head shape differences range from mild unevenness to conditions that need specialist care. This guide explains when to ask for an assessment and how The Head Shape Clinic's team assesses and treats babies.",
    seoDescription: "When to ask for an assessment of your baby's head shape, and how The Head Shape Clinic's team assesses and treats babies.",
  },
];
