/**
 * Google reviews the clinic chose to show on its previous website, copied word for word.
 * Each links to the original review on Google so a parent can check it.
 * Add new ones only from the clinic's Google Business Profile, never paraphrased.
 */
export type Review = { name: string; topic: string; body: string; rating: 1 | 2 | 3 | 4 | 5; date: string; url: string };

export const REVIEWS: Review[] = [
  {
    name: "Taha Yusuf",
    topic: "Craniosynostosis",
    body: "Dr Vybhav is very kind, polite, genuine, and knowledgable. I am very thankful to him for such a great improvement & recovery of my baby and getting rid of Craniosnostosis. Highly recommended",
    rating: 5,
    date: "2024-12-08",
    url: "https://g.co/kgs/czY4WkM",
  },
  {
    name: "Nidhi Imroz",
    topic: "Overseas family",
    body: "I am from Bangladesh. Dr.vybhav and dr.secratery chanchal are very amazing and kind person. He clearly explains the condition. Highly recommended for craniosynostosis treatment.",
    rating: 5,
    date: "2024-05-12",
    url: "https://g.co/kgs/MHA3HLU",
  },
  {
    name: "Priyadharshiny",
    topic: "Scaphocephaly",
    body: "My baby was diagnosed for scaphocephaly. I did my research and came across Dr.Vybhav's name on the internet. He is an angel in disguise. Anything related to this speciality, you can approach him.",
    rating: 5,
    date: "2023-12-17",
    url: "https://g.co/kgs/1126EXn",
  },
];
