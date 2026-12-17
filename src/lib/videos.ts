/**
 * Videos from the clinic's own YouTube channels (Dr Vybhav, Dec 2026: "use videos on every page").
 * Dr Vybhav, 17 Dec 2026: embed videos, but never link to or name his personal channel on the site.
 * CHANNELS records where each video comes from; it is not shown to visitors.
 * Every ID below was taken from the channel's own video list and checked with YouTube oEmbed on 16 Dec 2026.
 * Never add an ID that has not been checked the same way.
 */
export const CHANNELS = {
  clinic: { name: "The Head Shape Clinic", url: "https://www.youtube.com/@theheadshapeclinic" },
  vybhav: { name: "Dr Vybhav Deraje", url: "https://www.youtube.com/@drvybhavderaje" },
} as const;

/** Shown once under a group of videos (not under each one). */
export const VIDEO_PLAYER_NOTE = "Videos play in a YouTube player when you press play. Captions are available in the player where provided.";

export type ChannelKey = keyof typeof CHANNELS;
export type ChannelVideo = { id: string; title: string; channel: ChannelKey };

/** Display titles are plain English summaries of each video's YouTube title. */
export const VIDEOS: Record<string, ChannelVideo> = {
  gNXTng1NyUo: { id: "gNXTng1NyUo", title: "Baby head shape problems: when to seek help (Malayalam)", channel: "clinic" }, // spoken in Malayalam: not used on English pages
  "Jg-2b9CBptM": { id: "Jg-2b9CBptM", title: "Does baby helmet therapy really work?", channel: "clinic" },
  vpleZNYfT_I: { id: "vpleZNYfT_I", title: "Plagiocephaly and asymmetric brachycephaly: the difference", channel: "clinic" },
  FyMkGJ0p4TU: { id: "FyMkGJ0p4TU", title: "STARband and STARband 3D helmets: the difference", channel: "clinic" },
  NTgIbaV4noM: { id: "NTgIbaV4noM", title: "The role of springs in craniosynostosis treatment", channel: "clinic" },
  fkNjDXnABec: { id: "fkNjDXnABec", title: "Baby born with an unusual ear shape? The EarWell System", channel: "clinic" },
  dWjvYqIC4K8: { id: "dWjvYqIC4K8", title: "The science behind the EarWell System", channel: "clinic" },
  "9P7jPSsMHGU": { id: "9P7jPSsMHGU", title: "Do head shaping pillows really work?", channel: "clinic" },
  FO56pD5WxdY: { id: "FO56pD5WxdY", title: "Travelling to India for treatment: how the clinic supports you", channel: "clinic" },
  MNIIZ1jjnKE: { id: "MNIIZ1jjnKE", title: "What the STARband helmet is and how it helps in craniosynostosis (Hindi)", channel: "clinic" },
  rNREU63CZ9I: { id: "rNREU63CZ9I", title: "Is your baby sweating in the helmet? What to do (Hindi)", channel: "clinic" },
  nVKLtTfg6l4: { id: "nVKLtTfg6l4", title: "Flat head from position or craniosynostosis: the difference", channel: "vybhav" },
  "1_c2vHCyooM": { id: "1_c2vHCyooM", title: "Understanding flat head syndrome in babies", channel: "vybhav" },
  ZLyT5Beiv1Y: { id: "ZLyT5Beiv1Y", title: "Craniosynostosis: an overview", channel: "vybhav" },
  wlmNfJnAsF0: { id: "wlmNfJnAsF0", title: "What is craniosynostosis? Causes and features", channel: "vybhav" },
  XJAyiI6gsqE: { id: "XJAyiI6gsqE", title: "Craniosynostosis diagnosis: the key tests", channel: "vybhav" },
  UTr1nQQjBWs: { id: "UTr1nQQjBWs", title: "What is metopic craniosynostosis? Diagnosis and treatment", channel: "vybhav" },
  yaVtfK26oDQ: { id: "yaVtfK26oDQ", title: "Syndromic craniosynostosis: why more than one procedure may be needed", channel: "vybhav" },
  "5TqV-bJpf40": { id: "5TqV-bJpf40", title: "Benefits of craniosynostosis surgery", channel: "vybhav" },
  LWBK6NGw1cE: { id: "LWBK6NGw1cE", title: "The baby helmet therapy process", channel: "vybhav" },
  "7qvNuxDlZuU": { id: "7qvNuxDlZuU", title: "Endoscopic surgery for a long, narrow head", channel: "vybhav" },
  // Added 17 Dec 2026 for the Parent resources library; each checked with YouTube oEmbed that day.
  SdSB9QaEtzo: { id: "SdSB9QaEtzo", title: "Is your baby's head shape normal? Five signs to check", channel: "clinic" },
  "7Qowbiy4FN4": { id: "7Qowbiy4FN4", title: "How to check your baby's head shape at home", channel: "clinic" },
  u2wooCHEVTw: { id: "u2wooCHEVTw", title: "Flat, wide or long: three baby head shapes", channel: "clinic" },
  Eu6q8RmYCfA: { id: "Eu6q8RmYCfA", title: "Does torticollis cause a flat head?", channel: "clinic" },
  DrdiqVZvzqE: { id: "DrdiqVZvzqE", title: "Does flat head syndrome affect brain growth?", channel: "clinic" },
  wr8cW7bQ8Ag: { id: "wr8cW7bQ8Ag", title: "Does your baby need a helmet? The CVAI score explained", channel: "clinic" },
  JjrjReCaTf8: { id: "JjrjReCaTf8", title: "How your baby's head is scanned for helmet therapy", channel: "clinic" },
  uFvd0aPxFBU: { id: "uFvd0aPxFBU", title: "How a custom baby helmet is made", channel: "clinic" },
  QFlQpgKBoDI: { id: "QFlQpgKBoDI", title: "Why follow-up visits matter during helmet therapy", channel: "clinic" },
  jSaOlIJc0p8: { id: "jSaOlIJc0p8", title: "Can a head shaping pillow correct a flat head?", channel: "clinic" },
  jpPhVJuzN44: { id: "jpPhVJuzN44", title: "A severe flat head: pillow or helmet?", channel: "clinic" },
  pSO0lU5S8BU: { id: "pSO0lU5S8BU", title: "Correcting newborn ear shape without surgery", channel: "clinic" },
  "1xR0OtahUcc": { id: "1xR0OtahUcc", title: "How prominent or bat ears are corrected", channel: "clinic" },
  LDcXSB35b2g: { id: "LDcXSB35b2g", title: "Lambdoid craniosynostosis or a positional flat spot: the difference", channel: "clinic" },
  iBCJDTyrfWw: { id: "iBCJDTyrfWw", title: "Dolichocephaly and scaphocephaly: the difference", channel: "clinic" },
  ARa3ola9HOI: { id: "ARa3ola9HOI", title: "Is helmet therapy needed after craniosynostosis surgery?", channel: "clinic" },
  aXQAFB4vM98: { id: "aXQAFB4vM98", title: "Frontosphenoidal craniosynostosis: diagnosis and treatment", channel: "clinic" },
  "V4gXg-gtb_8": { id: "V4gXg-gtb_8", title: "From fear to hope: one family's story", channel: "clinic" },
  // Profiles: videos presented by the person (17 Dec 2026, oEmbed and language checked).
  UQjiNezkW1Q: { id: "UQjiNezkW1Q", title: "Craniosynostosis: signs every parent should know (Marathi)", channel: "clinic" },
  j81NvhIiD90: { id: "j81NvhIiD90", title: "Does your baby have craniosynostosis? (Marathi)", channel: "clinic" },
  f1MOweciQCI: { id: "f1MOweciQCI", title: "Craniosynostosis treatment: surgery or helmet therapy? (Marathi)", channel: "clinic" },
  "-cI5Rzqu-wc": { id: "-cI5Rzqu-wc", title: "Craniosynostosis: when is an operation needed? (Marathi)", channel: "clinic" },
  Cecj8jp6fFk: { id: "Cecj8jp6fFk", title: "Baby helmet types explained (Tamil)", channel: "clinic" },
  hC6UB5wc_N4: { id: "hC6UB5wc_N4", title: "Infant head shape assessment chart (Tamil)", channel: "clinic" },
  "1jyNhBxCDC0": { id: "1jyNhBxCDC0", title: "Flat head in babies: causes, prevention and treatment (Tamil)", channel: "clinic" },
  // Kochi clinic tour: Dr Vybhav (17 Dec) said it was on too many pages; only the Parent resources library uses it.
  svoURqRyOhc: { id: "svoURqRyOhc", title: "Inside the Kochi clinic and the team", channel: "clinic" },
};

/** Parent resources: videos grouped across everything the clinic offers, in the same order as the Treatments menu. */
export const VIDEO_LIBRARY: { slug: string; heading: string; ids: string[] }[] = [
  { slug: "head-shape-normal", heading: "Is my baby's head shape normal?", ids: ["SdSB9QaEtzo", "u2wooCHEVTw", "7Qowbiy4FN4"] },
  { slug: "flat-head", heading: "Flat head syndrome", ids: ["vpleZNYfT_I", "Eu6q8RmYCfA", "DrdiqVZvzqE"] },
  { slug: "helmet-therapy", heading: "Helmet therapy", ids: ["Jg-2b9CBptM", "wr8cW7bQ8Ag", "JjrjReCaTf8", "uFvd0aPxFBU", "QFlQpgKBoDI", "FyMkGJ0p4TU"] },
  { slug: "pillow", heading: "Head shaping pillow", ids: ["9P7jPSsMHGU", "jSaOlIJc0p8", "jpPhVJuzN44"] },
  { slug: "ear-well", heading: "Ear Well System and newborn ears", ids: ["fkNjDXnABec", "pSO0lU5S8BU", "1xR0OtahUcc"] },
  { slug: "craniosynostosis", heading: "Craniosynostosis and surgery", ids: ["wlmNfJnAsF0", "LDcXSB35b2g", "iBCJDTyrfWw", "NTgIbaV4noM", "ARa3ola9HOI", "aXQAFB4vM98"] },
  { slug: "families", heading: "Families and the clinic", ids: ["FO56pD5WxdY", "V4gXg-gtb_8", "svoURqRyOhc"] },
];

export function videoLibrary() {
  return VIDEO_LIBRARY.map((g) => ({ ...g, videos: resolve(g.ids) }));
}

/** Videos per page. Pages whose content already embeds a video skip it here, so nothing shows twice. */
export const PAGE_VIDEOS: Record<string, string[]> = {
  "/": ["SdSB9QaEtzo", "Jg-2b9CBptM", "nVKLtTfg6l4"],
  "/the-team": ["FO56pD5WxdY", "Jg-2b9CBptM"],
  "/contact-us": ["FO56pD5WxdY", "SdSB9QaEtzo"],
  "/international-families": ["FO56pD5WxdY"],
  "/thank-you": ["SdSB9QaEtzo", "Jg-2b9CBptM"],
  "/positional-plagiocephaly": ["vpleZNYfT_I", "Jg-2b9CBptM", "Eu6q8RmYCfA"],
  "/positional-brachycephaly-1": ["vpleZNYfT_I", "Jg-2b9CBptM"],
  "/overview": ["wlmNfJnAsF0", "XJAyiI6gsqE"],
  "/sagittal-synostosis": ["XJAyiI6gsqE", "iBCJDTyrfWw"],
  "/metopic-synostosis": ["UTr1nQQjBWs"],
  "/unicoronal-synostosis": ["XJAyiI6gsqE"],
  "/bicoronal-synostosis": ["XJAyiI6gsqE"],
  "/lambdoid-synostosis": ["XJAyiI6gsqE", "LDcXSB35b2g"],
  "/syndromes": ["yaVtfK26oDQ"],
  "/helmet-therapy": ["Jg-2b9CBptM", "FyMkGJ0p4TU", "JjrjReCaTf8"],
  "/surgeries": ["NTgIbaV4noM", "5TqV-bJpf40"],
  "/ear-well-system": ["fkNjDXnABec", "dWjvYqIC4K8", "pSO0lU5S8BU"],
  "/head-shaping-pillow": ["9P7jPSsMHGU", "jSaOlIJc0p8"],
  "/contribute": ["V4gXg-gtb_8"],
  "/f/guide-to-orthotic-helmet-therapy": ["Jg-2b9CBptM", "LWBK6NGw1cE"],
  "/f/open-vs-endoscopic-craniosynostosis-surgery": ["7qvNuxDlZuU", "NTgIbaV4noM"],
  "/f/understanding-and-addressing-infant-head-shape-deformities": ["1_c2vHCyooM", "vpleZNYfT_I"],
  "/f/understanding-craniosynostosis-in-infants": ["ZLyT5Beiv1Y", "wlmNfJnAsF0"],
  "/f/understanding-ear-deformities-and-the-earwell-system": ["fkNjDXnABec", "dWjvYqIC4K8"],
  "/f/understanding-pediatric-head-shape-concerns": ["SdSB9QaEtzo", "nVKLtTfg6l4"],
  "/f/understanding-the-head-shape-clinic": ["FO56pD5WxdY", "SdSB9QaEtzo"],
};

/** Profile pages: videos the person presents. Everyone else gets the clinic's introduction. */
export const PROFILE_VIDEOS: Record<string, string[]> = {
  // Clinic-channel videos he presents (his personal channel is not used for his profile).
  "dr-vybhav-deraje": ["Jg-2b9CBptM", "fkNjDXnABec", "NTgIbaV4noM"],
  "pradeep-kumar": ["MNIIZ1jjnKE", "rNREU63CZ9I"],
  // Dr Vybhav, 17 Dec 2026: Dr Sonal's own videos, not the Kochi clinic tour.
  "dr-sonal-jain-atluri": ["UQjiNezkW1Q", "j81NvhIiD90", "f1MOweciQCI", "-cI5Rzqu-wc"],
  "wilson-s": ["Cecj8jp6fFk", "hC6UB5wc_N4", "1jyNhBxCDC0"],
};
/** For people without videos of their own: one clinic video on their area of care. */
const PROFILE_DEFAULT_BY_ROLE: Record<string, string[]> = {
  surgeon: ["wlmNfJnAsF0"],
  doctor: ["wlmNfJnAsF0"],
  orthotist: ["Jg-2b9CBptM"],
  technical: ["JjrjReCaTf8"],
  operations: ["FO56pD5WxdY"],
};

function resolve(ids: string[], skip: Iterable<string> = []): ChannelVideo[] {
  const seen = new Set(skip);
  return ids.filter((id) => !seen.has(id) && VIDEOS[id]).map((id) => VIDEOS[id]);
}

export function videosForPage(path: string, alreadyShown: Iterable<string> = []): ChannelVideo[] {
  return resolve(PAGE_VIDEOS[path] ?? [], alreadyShown);
}

/** `own` is true when the videos feature the person; otherwise they are general clinic videos. */
export function videosForProfile(slug: string, role: string): { videos: ChannelVideo[]; own: boolean } {
  const own = PROFILE_VIDEOS[slug];
  return { videos: resolve(own ?? PROFILE_DEFAULT_BY_ROLE[role] ?? []), own: !!own };
}
