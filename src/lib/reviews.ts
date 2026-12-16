/**
 * Google reviews from the clinic's Google Business Profiles (Dr Vybhav Deraje:
 * Koramangala, Whitefield and Kalyan Nagar), copied word for word, spelling and all.
 * Only reviews about a child's head shape or craniosynostosis care are shown here;
 * reviews about adult surgery are left out. Each links to the original on Google.
 */
export type Review = { name: string; topic: string; body: string; rating: 1 | 2 | 3 | 4 | 5; year: number; url: string };

const KORAMANGALA = "0x453cbb396b517c6b";
const WHITEFIELD = "0x6d302aba34ca1852";
const KALYAN_NAGAR = "0x7a510712311730c7";
const link = (reviewId: string, place: string) => `https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1s${reviewId}!2m1!1s0x0:${place}?hl=en`;

/** The Koramangala clinic's profile, where most reviews are. */
export const GOOGLE_PROFILE_URL = "https://maps.google.com/?cid=4989068342507699307";

export const REVIEWS: Review[] = [
  {
    name: "Neha Chettri",
    topic: "Craniosynostosis",
    body: "Our daughter was diagnosed with craniosynostosis, and as parents, we were naturally very anxious and overwhelmed. From the very first consultation, Dr. Vybhav Deraje put our minds at ease. He took the time to explain every step of the diagnosis and the treatment process in great detail, making sure we understood exactly what was going to happen. His ability to communicate complex medical information in a clear and compassionate way gave us the confidence we desperately needed.\n\nDr. Vybhav is not only a highly skilled surgeon but also one of the most humble and approachable doctors we have ever met. No matter how many questions we had, he always answered them patiently and with genuine care. His calm demeanor and supportive attitude made a huge difference during the entire process.\n\nThanks to Dr. Vybhav’s expertise and care, our daughter’s surgery went smoothly and her recovery has been remarkable. We truly couldn’t have asked for a better doctor to treat our child. We are forever grateful for everything he has done for us. Thank you, Doctor, from the bottom of our hearts!",
    rating: 5,
    year: 2025,
    url: link("Ci9DQUlRQUNvZENodHljRjlvT21wa09VSm9jbUpIVTB0a1NYSmtiVEpzWkZSRmQyYxAB", WHITEFIELD),
  },
  {
    name: "Savitha R",
    topic: "Surgery and helmet",
    body: "We are very much thankful  to Dr Vybhav sir for treating our 3 months old baby with unicolonal  craniosynostosis.. Dr is very friendly n nice.. and his staff  also very good who guided us throughout the process..Dr vybhav has made us comfortable to ask any doubts regarding the treatment.. my baby is very lucky to get this surgery done at this early stage.now my daughter is 15 months old and she looks completely normal after 11 months of helmet therapy(after surgery).. .thank  you doctor, god bless you..",
    rating: 5,
    year: 2024,
    url: link("ChdDSUhNMG9nS0VJQ0FnSURYdmM2WXZBRRAB", KALYAN_NAGAR),
  },
  {
    name: "Priya Dharshiny",
    topic: "Scaphocephaly",
    body: "My baby boy was diagnosed for scaphocephaly. I was not able to digest the fact that the 2 month old baby has to undergo a surgery on the skull.However, I did my research and came across Dr.Vybhav's name on the internet.Dr. Vybhav is an angel in disguise.He is very friendly, calm and composed. He explained the condition and the surgery procedure very clearly and made sure that as parents we were comfortable during the whole process right from the first consultation till the post op discharge process. I have no words to thank him. Anything related to his speciality,  without second thoughts anyone can approach him.\n\nThank you so much doctor.",
    rating: 5,
    year: 2023,
    url: link("ChdDSUhNMG9nS0VJQ0FnSURKLXFuUjhnRRAB", WHITEFIELD),
  },
  {
    name: "AV JO",
    topic: "Craniosynostosis",
    body: "We have had a fabulous experience with Dr. Vybhav as our son's primary surgeon for Craniosynostosis. Dr. Deraje is the true embodiment of the 'patient first' philosophy. He is not only excellent at his job but a kind and thoughtful human being as well. He also is one of the few surgeons who is constantly evolving and learning and travelling all around the world to both learn and teach and that gives any patient 1000x more confidence in having him as our doctor!!!",
    rating: 5,
    year: 2025,
    url: link("ChZDSUhNMG9nS0VJQ0FnTUNnOTlhR053EAE", KORAMANGALA),
  },
  {
    name: "Taha Yusuf",
    topic: "Craniosynostosis",
    body: "Dr Vybhav is very kind, polite, genuine, and knowledgable. He does what he says. I am very thankful to him for such a great improvement & recovery of my baby and getting rid of Craniosnostosis. He is a great surgeon. Highly recommended. :)",
    rating: 5,
    year: 2024,
    url: link("ChZDSUhNMG9nS0VJQ0FnSUNQcy1UTlNBEAE", KALYAN_NAGAR),
  },
  {
    name: "Nidhi Imroz",
    topic: "Family from Bangladesh",
    body: "I am from Bangladesh.Dr.vybav nd dr.secratery chanchal are very amazing nd kind person. Very comfortable to deal with dr. He clearly explains the condition.  Also clarifies all your questions with patience. Highly recommended for craniosynostosis treatment. Thnk you dr.for your treatment.",
    rating: 5,
    year: 2024,
    url: link("ChZDSUhNMG9nS0VJQ0FnSUNUX3RiS013EAE", KORAMANGALA),
  },
  {
    name: "koshu badlani",
    topic: "Ongoing therapy",
    body: "Here, writting a review of the best surgeon we have met. Falling short of words for the blessing he has been to our little one. All our apprehension flied off in a single meeting with Dr.Deraje. Dr.Vybhav and team are outstanding and guided us throughout.\nDr.Deraje is always responsding to any of our minor queries regarding the therapy. The progress we see is incredible...\nBlessed to have met a surgeon like him🙏🏻😇",
    rating: 5,
    year: 2024,
    url: link("ChZDSUhNMG9nS0VJQ0FnSURQcGVyb2FBEAE", KALYAN_NAGAR),
  },
  {
    name: "Varinder Singh",
    topic: "Surgery in Mumbai",
    body: "Dr Vaibhav and dr sonal performed craniosynestosis surgery of my baby in Mumbai,very nice confident doctor with excellent skills and temprament",
    rating: 5,
    year: 2026,
    url: link("Ci9DQUlRQUNvZENodHljRjlvT210d1JuWnJNbEJ6V1U1MGQyeGhlVGhQZW5KZk1FRRAB", KORAMANGALA),
  },
];
