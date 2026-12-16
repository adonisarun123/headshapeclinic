/**
 * Expanded parent-facing content for the five single-suture craniosynostosis
 * pages and the Ear Well System page (Dec 2026).
 *
 * Every new clinical statement carries a numbered reference to a PubMed
 * record that was opened and read (abstract) when this was written. The
 * clinic's own treatment protocol is quoted from the page's existing
 * "What is the treatment?" answer, which moves into the new "Treatment by
 * age" section. Nothing here is live until a clinician approves the
 * revision in /admin: scripts/expand-conditions.ts saves it "in review".
 */
import type { Block, FaqItem } from "../src/lib/blocks";

/* ---------- Sources (all checked on PubMed, Dec 2026) ---------- */

type Source = { label: string; pmid: string };
const S = {
  cohen: { pmid: "9603551", label: "Cohen SR, Persing JA. Intracranial pressure in single-suture craniosynostosis. Cleft Palate Craniofac J. 1998" },
  massimi: { pmid: "31289853", label: "Massimi L, et al. Imaging in craniosynostosis: when and what? Childs Nerv Syst. 2019" },
  rozovsky: { pmid: "26772661", label: "Rozovsky K, et al. Cranial ultrasound as a first-line imaging examination for craniosynostosis. Pediatrics. 2016" },
  huang98: { pmid: "9603553", label: "Huang MH, et al. The differential diagnosis of abnormal head shapes: separating craniosynostosis from positional deformities and normal variants. Cleft Palate Craniofac J. 1998" },
  dempsey: { pmid: "30851746", label: "Dempsey RF, et al. Nonsyndromic craniosynostosis. Clin Plast Surg. 2019" },
  holste: { pmid: "40608109", label: "Holste K, et al. Endoscopic strip craniectomy for the treatment of single suture craniosynostosis. Adv Tech Stand Neurosurg. 2025" },
  yan1: { pmid: "29979135", label: "Yan H, et al. A systematic review and meta-analysis of endoscopic versus open treatment of craniosynostosis. Part 1: the sagittal suture. J Neurosurg Pediatr. 2018" },
  yan2: { pmid: "29979132", label: "Yan H, et al. A systematic review of endoscopic versus open treatment of craniosynostosis. Part 2: the nonsagittal single sutures. J Neurosurg Pediatr. 2018" },
  goyal: { pmid: "29961085", label: "Goyal A, et al. Endoscopic versus open approach in craniosynostosis repair: a systematic review and meta-analysis of perioperative outcomes. Childs Nerv Syst. 2018" },
  iyer: { pmid: "30168732", label: "Iyer RR, et al. Optimal duration of postoperative helmet therapy following endoscopic strip craniectomy for sagittal craniosynostosis. J Neurosurg Pediatr. 2018" },
  nguyen: { pmid: "37973053", label: "Nguyen HT, et al. Evaluation of helmeting therapy duration after endoscopic strip craniectomy for metopic and sagittal craniosynostosis. J Craniofac Surg. 2024" },
  starr: { pmid: "18459881", label: "Starr JR, et al. Presurgical and postsurgical assessment of the neurodevelopment of infants with single-suture craniosynostosis: comparison with controls. J Neurosurg. 2007" },
  chowdhury: { pmid: "36461830", label: "Chowdhury AM, et al. Sagittal synostosis: does choice of intervention and its timing affect the long-term aesthetic and neurodevelopmental outcome? J Neurosurg Pediatr. 2023" },
  birgfeld: { pmid: "23348281", label: "Birgfeld CB, et al. Making the diagnosis: metopic ridge versus metopic craniosynostosis. J Craniofac Surg. 2013" },
  weinzweig: { pmid: "14504503", label: "Weinzweig J, et al. Metopic synostosis: defining the temporal sequence of normal suture fusion and differentiating it from synostosis on the basis of computed tomography images. Plast Reconstr Surg. 2003" },
  huang96: { pmid: "8823012", label: "Huang MH, et al. The differential diagnosis of posterior plagiocephaly: true lambdoid synostosis versus positional molding. Plast Reconstr Surg. 1996" },
  linz: { pmid: "25275089", label: "Linz C, et al. Occipital plagiocephaly: unilateral lambdoid synostosis versus positional plagiocephaly. Arch Dis Child. 2015" },
  aljabri: { pmid: "24978452", label: "Al-Jabri T, Eccles S. Surgical correction for unilateral lambdoid synostosis: a systematic review. J Craniofac Surg. 2014" },
  huynh: { pmid: "37382098", label: "Huynh EM, et al. Ophthalmic manifestations of unilateral coronal synostosis. Curr Eye Res. 2023" },
  elhusseiny: { pmid: "33716150", label: "Elhusseiny AM, et al. Long-term ophthalmic outcomes in 120 children with unilateral coronal synostosis: a 20-year retrospective analysis. J AAPOS. 2021" },
  alford: { pmid: "29570518", label: "Alford J, et al. Surgical treatment of nonsyndromic unicoronal craniosynostosis. J Craniofac Surg. 2018" },
  sawh: { pmid: "30851747", label: "Sawh-Martinez R, Steinbacher DM. Syndromic craniosynostosis. Clin Plast Surg. 2019" },
  hollier: { pmid: "43135434", label: "Hollier P, et al. Bicoronal and multisuture craniosynostosis. Semin Plast Surg. 2026" },
  murali: { pmid: "31111620", label: "Murali CN, et al. Muenke syndrome: medical and surgical comorbidities and long-term management. Am J Med Genet A. 2019" },
  williams: { pmid: "30640858", label: "Williams CT, et al. Evaluation of endoscopic strip craniectomy and orthotic therapy for bilateral coronal craniosynostosis. J Craniofac Surg. 2019" },
  breakey: { pmid: "34554301", label: "Breakey RWF, et al. Spring-assisted posterior vault expansion: a single-centre experience of 200 cases. Childs Nerv Syst. 2021" },
  byrd: { pmid: "20453717", label: "Byrd HS, et al. Ear molding in newborn infants with auricular deformities. Plast Reconstr Surg. 2010" },
  doft: { pmid: "25719722", label: "Doft MA, et al. The newborn butterfly project: a shortened treatment protocol for ear molding. Plast Reconstr Surg. 2015" },
  sulibhavi: { pmid: "38963392", label: "Sulibhavi A, et al. Ear molding in children: timing, technique, and follow-up. A systematic review. Facial Plast Surg Aesthet Med. 2024" },
  schultz: { pmid: "28798548", label: "Schultz K, et al. Newborn ear deformities: early recognition and novel nonoperative techniques. Semin Plast Surg. 2017" },
} satisfies Record<string, Source>;
type Key = keyof typeof S;

export const SOURCES = S;

/* ---------- Builders ---------- */

/** Text may hold source markers like {yan1} or {yan1,goyal}; they become [1] or [1, 2]. */
type Draft =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "callout"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean };

const h2 = (text: string): Draft => ({ type: "heading", level: 2, text });
const h3 = (text: string): Draft => ({ type: "heading", level: 3, text });
const p = (text: string): Draft => ({ type: "paragraph", text });
const ul = (...items: string[]): Draft => ({ type: "list", items });
const ol = (...items: string[]): Draft => ({ type: "list", items, ordered: true });

const MARK = /\{([a-z0-9]+(?:,[a-z0-9]+)*)\}/g;

/** Number the sources in order of first use and return the blocks plus a Sources block. */
export function resolve(drafts: Draft[]): { blocks: Block[]; sources: Block } {
  const order: Key[] = [];
  const num = (k: string) => {
    if (!(k in S)) throw new Error(`unknown source ${k}`);
    if (!order.includes(k as Key)) order.push(k as Key);
    return order.indexOf(k as Key) + 1;
  };
  const fix = (t: string) => {
    const out = t.replace(MARK, (_, keys: string) => `[${keys.split(",").map(num).join(", ")}]`);
    if (/\[\d+(, \d+)*\]\(/.test(out)) throw new Error(`a source marker is followed by "(" and would parse as a link: ${t}`);
    return out;
  };
  const blocks: Block[] = drafts.map((d) =>
    d.type === "list" ? { type: "list", items: d.items.map(fix), ordered: !!d.ordered } : ({ ...d, text: fix(d.text) } as Block),
  );
  const sources: Block = {
    type: "citations",
    items: order.map((k) => ({ label: `${S[k].label}. PubMed ${S[k].pmid}`, url: `https://pubmed.ncbi.nlm.nih.gov/${S[k].pmid}/` })),
  };
  return { blocks, sources };
}

const text = (b: Block | undefined) => (b && "text" in b && typeof b.text === "string" ? b.text : "");

/** All answer text of an FAQ item, joined, for checks. */
const answerText = (it: FaqItem) => it.a.map((a) => (a.type === "paragraph" ? a.text : a.items.join(" "))).join(" ");

/**
 * Insert the new sections before the FAQ, drop the FAQ's "What is the treatment?"
 * item (its protocol now sits in "Treatment by age"), and add the sources at the end.
 * Refuses to run if the page no longer holds the text the new copy restates.
 */
function expandCondition(blocks: Block[], drafts: Draft[], protocol: string[]): Block[] {
  const first = drafts[0];
  if (blocks.some((b) => b.type === "heading" && b.text === text(first as Block))) throw new Error("already expanded");
  if (blocks.some((b) => b.type === "citations")) throw new Error("page already has a sources block");
  const fi = blocks.findIndex((b) => b.type === "faq");
  if (fi < 0) throw new Error("no FAQ block found");
  const faq = blocks[fi] as Extract<Block, { type: "faq" }>;
  const treat = faq.items.find((it) => it.q.trim() === "What is the treatment?");
  if (!treat) throw new Error('FAQ item "What is the treatment?" not found');
  const t = answerText(treat);
  for (const line of protocol) if (!t.includes(line)) throw new Error(`treatment answer no longer says "${line}"`);
  const { blocks: added, sources } = resolve(drafts);
  const kept = { ...faq, items: faq.items.filter((it) => it !== treat) };
  return [...blocks.slice(0, fi), ...added, kept, ...blocks.slice(fi + 1), sources];
}

/* ---------- Shared sections ---------- */

const diagnosis = (extra: Draft[] = []): Draft[] => [
  h2("How it is diagnosed"),
  p("Diagnosis starts with a careful examination. The doctor looks closely at the shape of your baby's head and face and takes measurements {massimi}."),
  p("A scan or X-ray then confirms whether a suture has closed and helps plan any surgery {massimi}. Because X-rays and CT scans use radiation, and a CT scan can need sedation, doctors try to keep imaging to the minimum your child needs {massimi}. In some centres an ultrasound of the sutures is used as a first test in babies under a year; in one study it matched skull X-rays closely, although the suture in the middle of the forehead was harder to judge {rozovsky}. Your doctor will explain which test, if any, your child needs."),
  ...extra,
];

const helmetRecovery = (extra: Draft[] = []): Draft[] => [
  h3("After endoscopic surgery"),
  p("A moulding helmet is a key part of this treatment: after the suture is released, the helmet guides the head into a better shape as the brain grows {holste}. Wearing it as advised matters {dempsey,nguyen}, and some babies need more than one helmet as they grow {nguyen}."),
  p("How long the helmet is needed varies. In one centre, babies treated for sagittal synostosis wore it for a median of about 10 months, and the measured head shape was at its best 7 to 9 months after surgery {iyer}. In another centre, helmet treatment lasted about 4 months after sagittal and about 6 months after metopic surgery {nguyen}. Your team will tell you what to expect for your child."),
  ...extra,
];

const openRecovery: Draft[] = [
  h3("After open surgery"),
  p("Compared with endoscopic surgery, open surgery usually means a longer operation, a longer hospital stay and a higher chance of needing a blood transfusion {goyal}."),
];

const longTerm = (extra: Draft[] = []): Draft[] => [
  h3("Follow-up as your child grows"),
  p("Children with craniosynostosis should be followed up for signs of raised pressure inside the head and for their development, whether or not they have surgery {huang98,cohen}. Most babies with a single fused suture score in the normal range on development tests, but on average they are a little more likely to score in the delayed range than other babies, so regular development checks are recommended {starr}."),
  ...extra,
];

const seeEarly =
  "If you notice these signs, ask for a specialist assessment early. Endoscopic surgery is only possible in the first months of life {huynh,dempsey}, so an early visit keeps every option open. [Request a consultation](/contact-us).";

const endoscopicItem =
  "Under 6 months: endoscopic strip craniectomy followed by helmet therapy. Through small cuts, the surgeon removes a strip of the fused suture. The baby's growing brain, guided by a moulding helmet, then reshapes the head {holste}.";
const nonSagittalEvidence = p(
  "For metopic, unicoronal and lambdoid synostosis, research comparing the two approaches is limited. It suggests endoscopic surgery means less blood loss, fewer transfusions, shorter operations and shorter hospital stays, but there is not yet enough evidence to compare the final appearance {yan2}.",
);
const PROTOCOL_UNDER_6 = "Age below 6 months - Endoscopic strip craniectomy & Orthotic Helmet Therapy";

/* ---------- Pages ---------- */

const unicoronal: Draft[] = [
  h2("Signs to look for"),
  p("Unicoronal synostosis can be mistaken for a positional flat spot, but the face usually tells them apart {huynh}. Signs include:"),
  ul(
    "One side of the forehead is flat and the other side looks prominent.",
    "The eye socket on the flat side looks higher and taller than the other. Doctors call this a harlequin deformity {huynh}.",
    "The face and nose can look slightly twisted, and the head may tilt to one side.",
    "A squint, where the eyes do not line up {huynh}.",
  ),
  p(seeEarly),
  ...diagnosis([
    h3("Eye checks"),
    p("Babies with unicoronal synostosis can develop eye problems, including squint, astigmatism (blurred focus) and lazy eye (amblyopia) {huynh}. Early recognition by an eye specialist helps protect your child's sight {huynh}."),
  ]),
  h2("Treatment by age"),
  p("Unicoronal synostosis needs surgery for full correction. Without treatment, the skull asymmetry and the eye problems tend to get worse with time {huynh}. Our usual plan is:"),
  ul(
    endoscopicItem,
    "Over 6 months: fronto-orbital advancement and remodelling, an open operation that reshapes the forehead and brow.",
    "Some children also need squint surgery later in childhood.",
  ),
  nonSagittalEvidence,
  p("A review of 24 studies found early signs that endoscopic surgery gives better facial symmetry and less squint after surgery, but results into adulthood are not yet known {alford}. In one centre that followed 120 children to about 5 years of age, those treated with early endoscopic surgery had less astigmatism and lazy eye, and fewer needed squint surgery, than those treated with fronto-orbital advancement {elhusseiny}. It is not yet known whether the earlier timing or the type of operation explains the difference {huynh}."),
  h2("Recovery and follow-up"),
  ...helmetRecovery(),
  ...openRecovery,
  ...longTerm([p("Regular eye checks continue after surgery {huynh,elhusseiny}.")]),
];

const lambdoid: Draft[] = [
  h2("Signs to look for"),
  p("Lambdoid synostosis is rare. Most babies with a flat area at the back of the head have a positional flat spot, not a fused suture {huang96,huang98}. Signs that point to lambdoid synostosis include {huang96}:"),
  ul(
    "A flat area on one side of the back of the head, with a thick ridge over the fused suture.",
    "A bulge behind the ear on the flat side.",
    "The ear on the flat side sits lower and further back.",
    "The forehead and the side of the head bulge on the opposite side.",
  ),
  p("In a positional flat spot these features are the other way round and the suture is open {huang96}. Read about [positional flat head](/positional-plagiocephaly)."),
  p(seeEarly),
  ...diagnosis([
    h3("Telling it apart from a positional flat spot"),
    p("An experienced examiner can usually tell the two apart. In one study of 269 babies, all 8 babies with lambdoid synostosis and 258 of 261 babies with a positional flat spot were diagnosed by examination alone. An ultrasound confirmed the diagnosis without radiation or sedation {linz}."),
  ]),
  h2("Treatment by age"),
  p("Lambdoid synostosis needs surgery for full correction. Our usual plan is:"),
  ul(
    endoscopicItem,
    "Over 6 months: posterior skull vault remodelling or total cranial vault remodelling, open operations that reshape the back of the head or the whole skull.",
  ),
  nonSagittalEvidence,
  p("Because true lambdoid synostosis is rare, research is limited. A review of 188 reported children found no major complications. Endoscopic surgery meant shorter hospital stays, less blood loss and no blood transfusions. Asymmetry of the face and the position of the ear often improved only partly after surgery {aljabri}."),
  h2("Recovery and follow-up"),
  ...helmetRecovery(),
  ...openRecovery,
  ...longTerm(),
];

const metopic: Draft[] = [
  h2("Signs to look for"),
  ul(
    "A forehead that looks narrow and pointed, like a triangle, when you look down on the head from above.",
    "Narrowing at the temples, just behind the outer corners of the eyes {birgfeld}.",
    "Eyes that look close together.",
    "A ridge down the middle of the forehead. On its own, a ridge is common and does not mean synostosis: in one study almost every baby with either a harmless metopic ridge or metopic synostosis had one {birgfeld}.",
  ),
  p("Not every baby shows the classic picture. In the same study, only 14% of babies with metopic synostosis had all three classic signs of a narrow forehead, a wide back of the head and close-set eyes {birgfeld}."),
  p(seeEarly),
  ...diagnosis([
    h3("Metopic ridge or metopic synostosis?"),
    p("The metopic suture is the only skull suture that normally closes in infancy {birgfeld}. Closing can start from about 3 months of age and is usually complete by 6 to 8 months {weinzweig}. A ridge often forms as it closes, so the diagnosis depends on the shape of the forehead, not on whether the suture is closed {birgfeld}."),
    p("A metopic ridge is treated without surgery, while metopic synostosis is treated with surgery {birgfeld}. On examination, the shape where the side of the forehead meets the outer eye socket is one of the most useful signs. When a CT scan is done, finding three or more typical features confirmed metopic synostosis in 96% of babies in one study {birgfeld}."),
  ]),
  h2("Treatment by age"),
  p("Metopic synostosis needs surgery for full correction. Our usual plan is:"),
  ul(endoscopicItem, "Over 6 months: fronto-orbital advancement and remodelling, an open operation that reshapes the forehead and brow."),
  nonSagittalEvidence,
  h2("Recovery and follow-up"),
  ...helmetRecovery(),
  ...openRecovery,
  ...longTerm(),
];

const sagittal: Draft[] = [
  h2("Signs to look for"),
  p("Sagittal synostosis is the most common type of craniosynostosis that is not part of a syndrome {dempsey}. Signs include:"),
  ul(
    "A head that is long from front to back and narrow from side to side.",
    "A ridge you can feel along the top of the head, from front to back.",
    "A prominent forehead, a pointed back of the head, or both.",
  ),
  p("Babies born early can have a long, narrow head without any fused suture. That head shape is managed without surgery, which is one reason an examination by a specialist matters {huang98}."),
  p(seeEarly),
  ...diagnosis([p("The doctor will also measure the cranial index, the width of the head compared with its length. The questions below explain it.")]),
  h2("Treatment by age"),
  p("Sagittal synostosis needs surgery for full correction. Our usual plan is:"),
  ul(endoscopicItem, "Over 6 months: cranial vault remodelling, an open operation that reshapes the skull."),
  p("A review comparing the two found that endoscopic surgery meant less blood loss, shorter operations and shorter hospital stays, and that appearance results were similar {yan1}."),
  p("A long-term study of 167 children in London found similar development at around 7 years of age, whatever the type or timing of surgery. Children treated with a minimally invasive method (springs, rather than an endoscope) had more concerns about head shape than those who had open surgery, though most concerns were minor {chowdhury}."),
  h2("Recovery and follow-up"),
  ...helmetRecovery(),
  ...openRecovery,
  ...longTerm(),
];

const bicoronal: Draft[] = [
  h2("Signs to look for"),
  ul(
    "A head that is short from front to back and wide from side to side.",
    "A high forehead that may slope backwards, and a flat back of the head.",
    "Ridges over both coronal sutures, which run from ear to ear over the top of the head.",
    "Eye sockets that look pulled upwards on both sides.",
  ),
  p("Bicoronal synostosis is often part of a genetic syndrome, such as Apert, Crouzon, Pfeiffer, Muenke or Saethre-Chotzen syndrome {sawh,hollier}. Children with bicoronal synostosis have a significant risk of raised pressure inside the head {hollier}. Read more about [syndromic craniosynostosis](/syndromes)."),
  p(seeEarly),
  ...diagnosis([
    h3("Checking for a syndrome"),
    p("Because a syndrome is possible, the team may look for other features, for example in the hands and feet, and may suggest genetic testing. In one study of Muenke syndrome, the most common craniosynostosis syndrome, one parent carried the same gene change in about two thirds of the families tested. Hearing loss and repeated ear infections were also common {murali}."),
  ]),
  h2("Treatment by age"),
  p("Bicoronal synostosis needs surgery for full correction. The plan depends on your child's age and on whether a syndrome is present {hollier}."),
  h3("Without a syndrome"),
  ul(endoscopicItem, "Over 6 months: fronto-orbital advancement and remodelling, an open operation that reshapes the forehead and brow."),
  p("In a study of 24 children, head shape one year after surgery was similar after endoscopic surgery and after fronto-orbital advancement {williams}."),
  h3("With a syndrome"),
  p("Treatment is often done in stages, and the timing is decided for each child. Options include expanding the back of the skull with springs, and fronto-orbital advancement and remodelling."),
  p("Expanding the back of the skull first is now commonly preferred for many children with bicoronal and multi-suture synostosis {hollier}. In one London centre's 200 spring-assisted operations, the median hospital stay was 3 nights, the springs were taken out in a second, shorter operation, and most children needed only one such operation. Some needed more surgery later {breakey}."),
  h2("Recovery and follow-up"),
  ...helmetRecovery(),
  ...openRecovery,
  ...longTerm([p("Children with a syndrome need long-term follow-up by a team, because some need further operations as they grow {hollier,breakey}.")]),
];

const earWell: Draft[] = [
  h2("Ear shapes that moulding can treat"),
  p("Differences in ear shape are common in newborns, and only about 3 in 10 correct themselves {byrd,schultz}. In one surgeon's series of 831 ears, the shapes treated were {byrd}:"),
  ul(
    "Prominent or cup ear, where the ear sticks out: the most common, 45% of ears.",
    "Lidding or lop ear, where the top of the ear folds over: 27%.",
    "Mixed shapes: 10%.",
    "Stahl's ear, where an extra fold makes the top of the ear look pointed: 8%.",
    "Differences in the outer rim of the ear: 7%.",
    "An extra ridge across the bowl of the ear (conchal crus): 3%.",
    "Cryptotia, where the top of the ear is tucked under the skin of the scalp: rare.",
  ),
  p("In that series, 7 in 10 babies had both ears affected {byrd}."),
  h2("Why the first weeks matter"),
  p("For the first few weeks after birth, a baby's ear cartilage is unusually soft because of hormones from the mother, so it can be moulded into shape {doft}."),
  p("Moulding worked best when it started in the first week of life. When it began more than 3 weeks after birth, only about half of babies had a good result {byrd}. A review of 37 studies with 3,341 babies also found that starting in the first weeks of life is most effective {sulibhavi}."),
  p("Contact us as soon as you notice the ear shape, even if your baby is already a few weeks old. The doctor will tell you whether moulding is still worth trying. [Request a consultation](/contact-us)."),
  h2("What treatment involves"),
  ol(
    "Assessment: the doctor examines both ears and checks whether moulding is suitable.",
    "Fitting: a small moulding system is fitted around the ear. It shapes the folds of the ear, the outer rim and how far the ear sticks out {byrd}.",
    "Check visits: you may need 2 to 3 visits for small adjustments or cleaning.",
    "Removal: treatment usually takes 4 to 6 weeks.",
  ),
  p("Treatment times in research vary. When moulding started in the first days of life, one hospital reported an average of 14 days, with 96% of ears corrected {doft}. Across 37 studies, treatment started at about 5 weeks of age on average and lasted about 5 weeks {sulibhavi}."),
  h2("Caring for your baby during treatment"),
  p("The device should not get in the way of sleep or feeding. Side effects are usually skin problems: mild redness, irritation or rashes, and sometimes small pressure sores {doft}. If you see a sore or swelling, or the device comes loose or gets soggy, contact the clinic."),
  h2("If moulding is not possible"),
  p("Moulding in the newborn period can avoid the need for surgery for many children {byrd,doft}. If moulding starts too late or does not fully correct the ear, an operation to reshape the ear (otoplasty) later in childhood is still possible {schultz}."),
];

/** Ear Well: new sections go after the introductory video; sources at the end. */
function expandEarWell(blocks: Block[]): Block[] {
  if (blocks.some((b) => b.type === "heading" && b.text === "Ear shapes that moulding can treat")) throw new Error("already expanded");
  if (blocks.some((b) => b.type === "citations")) throw new Error("page already has a sources block");
  const vi = blocks.findIndex((b) => b.type === "video");
  if (vi < 0) throw new Error("Ear Well video block not found");
  const faq = blocks.find((b) => b.type === "faq") as Extract<Block, { type: "faq" }> | undefined;
  const all = faq ? faq.items.map(answerText).join(" ") : "";
  for (const line of ["4- 6 weeks", "2-3 visits", "no interference with sleep or feeding", "skin irritation"]) {
    if (!all.includes(line)) throw new Error(`Ear Well FAQ no longer says "${line}"`);
  }
  const { blocks: added, sources } = resolve(earWell);
  return [...blocks.slice(0, vi + 1), ...added, ...blocks.slice(vi + 1), sources];
}

export type Expansion = { path: string; reason: string; apply: (blocks: Block[]) => Block[]; drafts: Draft[] };

const condition = (path: string, drafts: Draft[], protocol: string[]): Expansion => ({
  path, drafts,
  reason: "adds signs to look for, diagnosis, treatment by age, recovery and PubMed sources",
  apply: (b) => expandCondition(b, drafts, protocol),
});

export const EXPANSIONS: Expansion[] = [
  condition("/unicoronal-synostosis", unicoronal, [PROTOCOL_UNDER_6, "Age above 6 months - Fronto orbital advancement & remodelling", "additional squint correction surgery"]),
  condition("/lambdoid-synostosis", lambdoid, [PROTOCOL_UNDER_6, "Age above 6 months - Posterior skull vault remodelling/ Total Cranial Vault Remodelling"]),
  condition("/metopic-synostosis", metopic, [PROTOCOL_UNDER_6, "Age above 6 months - Fronto orbital advancement & remodelling"]),
  condition("/sagittal-synostosis", sagittal, [PROTOCOL_UNDER_6, "Age above 6 months - Cranial Vault Remodelling"]),
  condition("/bicoronal-synostosis", bicoronal, [PROTOCOL_UNDER_6, "Age above 6 months - Fronto orbital advancement remodelling", "Posterior vault expansion using Springs", "Timing depends on a case to case basis"]),
  {
    path: "/ear-well-system", drafts: earWell,
    reason: "adds ear shapes treated, timing, what treatment involves, care during treatment and PubMed sources",
    apply: expandEarWell,
  },
];
