/**
 * Videos from the clinic's own YouTube channels (Dr Vybhav, Dec 2026: "use videos on every page").
 * Every ID below was taken from the channel's own video list and checked with YouTube oEmbed on 16 Dec 2026.
 * Never add an ID that has not been checked the same way.
 */
export const CHANNELS = {
  clinic: { name: "The Head Shape Clinic", url: "https://www.youtube.com/@theheadshapeclinic" },
  vybhav: { name: "Dr Vybhav Deraje", url: "https://www.youtube.com/@drvybhavderaje" },
} as const;

export type ChannelKey = keyof typeof CHANNELS;
export type ChannelVideo = { id: string; title: string; channel: ChannelKey };

/** Display titles are plain English summaries of each video's YouTube title. */
export const VIDEOS: Record<string, ChannelVideo> = {
  gNXTng1NyUo: { id: "gNXTng1NyUo", title: "Baby head shape problems: when to seek help", channel: "clinic" },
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
};

/** Videos per page. Pages whose content already embeds a video skip it here, so nothing shows twice. */
export const PAGE_VIDEOS: Record<string, string[]> = {
  "/": ["gNXTng1NyUo", "Jg-2b9CBptM", "nVKLtTfg6l4"],
  "/the-team": ["FO56pD5WxdY", "gNXTng1NyUo"],
  "/contact-us": ["gNXTng1NyUo", "FO56pD5WxdY"],
  "/blog": ["vpleZNYfT_I", "9P7jPSsMHGU", "dWjvYqIC4K8"],
  "/thank-you": ["gNXTng1NyUo", "Jg-2b9CBptM"],
  "/positional-plagiocephaly": ["vpleZNYfT_I", "Jg-2b9CBptM"],
  "/positional-brachycephaly-1": ["vpleZNYfT_I", "Jg-2b9CBptM"],
  "/overview": ["wlmNfJnAsF0", "XJAyiI6gsqE"],
  "/sagittal-synostosis": ["XJAyiI6gsqE"],
  "/metopic-synostosis": ["UTr1nQQjBWs"],
  "/unicoronal-synostosis": ["XJAyiI6gsqE"],
  "/bicoronal-synostosis": ["XJAyiI6gsqE"],
  "/lambdoid-synostosis": ["XJAyiI6gsqE"],
  "/syndromes": ["yaVtfK26oDQ"],
  "/helmet-therapy": ["Jg-2b9CBptM", "FyMkGJ0p4TU"],
  "/surgeries": ["NTgIbaV4noM", "5TqV-bJpf40"],
  "/ear-well-system": ["fkNjDXnABec", "dWjvYqIC4K8"],
  "/head-shaping-pillow": ["9P7jPSsMHGU"],
  "/contribute": ["gNXTng1NyUo"],
  "/f/guide-to-orthotic-helmet-therapy": ["Jg-2b9CBptM", "LWBK6NGw1cE"],
  "/f/open-vs-endoscopic-craniosynostosis-surgery": ["7qvNuxDlZuU", "NTgIbaV4noM"],
  "/f/understanding-and-addressing-infant-head-shape-deformities": ["1_c2vHCyooM", "vpleZNYfT_I"],
  "/f/understanding-craniosynostosis-in-infants": ["ZLyT5Beiv1Y", "wlmNfJnAsF0"],
  "/f/understanding-ear-deformities-and-the-earwell-system": ["fkNjDXnABec", "dWjvYqIC4K8"],
  "/f/understanding-pediatric-head-shape-concerns": ["gNXTng1NyUo", "nVKLtTfg6l4"],
  "/f/understanding-the-head-shape-clinic": ["FO56pD5WxdY", "gNXTng1NyUo"],
};

/** Profile pages: videos the person presents. Everyone else gets the clinic's introduction. */
export const PROFILE_VIDEOS: Record<string, string[]> = {
  "dr-vybhav-deraje": ["ZLyT5Beiv1Y", "nVKLtTfg6l4"],
  "pradeep-kumar": ["MNIIZ1jjnKE", "rNREU63CZ9I"],
};
const PROFILE_DEFAULT = ["gNXTng1NyUo"];

function resolve(ids: string[], skip: Iterable<string> = []): ChannelVideo[] {
  const seen = new Set(skip);
  return ids.filter((id) => !seen.has(id) && VIDEOS[id]).map((id) => VIDEOS[id]);
}

export function videosForPage(path: string, alreadyShown: Iterable<string> = []): ChannelVideo[] {
  return resolve(PAGE_VIDEOS[path] ?? [], alreadyShown);
}

export function videosForProfile(slug: string): ChannelVideo[] {
  return resolve(PROFILE_VIDEOS[slug] ?? PROFILE_DEFAULT);
}
