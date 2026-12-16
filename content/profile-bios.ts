/**
 * Team biographies, restructured for the designed profile layout (Dec 2026).
 *
 * The wording comes from the existing bios. It is only regrouped: headings,
 * highlight cards (features), lists, and dated lists ("what | when") that the
 * profile page shows as a timeline. Every figure on a highlight card is stated
 * in the original bio. Applied by scripts/tidy-content.ts.
 */
import type { Block } from "../src/lib/blocks";

const h = (text: string): Block => ({ type: "heading", level: 2, text });
const p = (text: string): Block => ({ type: "paragraph", text });
const list = (...items: string[]): Block => ({ type: "list", items });
const cards = (...items: [string, string][]): Block => ({ type: "features", items: items.map(([title, text]) => ({ title, text })) });

export const BIO_EDITS: { slug: string; bio: Block[] }[] = [
  {
    slug: "dr-vybhav-deraje",
    bio: [
      p("Dr Vybhav Deraje is a National Board certified Plastic surgeon with a special interest in Craniofacial Surgery. He is currently in practice as a Consultant Craniofacial & Plastic surgeon in Bangalore since his return from Adelaide, Australia in 2019."),
      cards(
        ["Team lead", "The driving force behind the Craniosynostosis multi-disciplinary team at Aster Hospital, Whitefield, Bangalore."],
        ["Founder", "Founder of ‘Aesthetica Veda’, providing consultations at all its branches in Bangalore."],
        ["Since 2019", "In practice in Bangalore after his craniofacial fellowship in Adelaide, Australia."],
      ),
      h("Special interest"),
      p("Dr Vybhav Deraje has special interest and expertise in managing Craniosynostosis and other head shape deformities."),
      h("How he cares for patients"),
      list(
        "Upholding privacy, confidentiality and safety of all his patients",
        "Collaboration and close co-ordination with other specialists and professionals",
        "Comprehensive and holistic healthcare for every patient",
      ),
    ],
  },
  {
    slug: "dr-swaroop-gopal",
    bio: [
      p("Presently working as Lead Consultant Neurosurgeon at Aster Hospital Whitefield, Bangalore, India, he has special interest and passion towards treating babies with Craniosynostosis."),
      cards(
        ["30 years", "of professional experience as a neurosurgeon"],
        ["15,000+", "neurosurgical procedures performed, including neurovascular interventions"],
        ["Since 1994", "associated with the DNB neurosurgery program"],
      ),
      p("Vascular & Endovascular neurosurgery is his main interest. He has several publications in national and international journals."),
      h("Education"),
      list(
        "MCh Neurosurgery, NIMHANS Bangalore | 1988 - 1993",
        "MBBS, Bangalore Medical College & University, Bangalore | 1982 - 1988",
      ),
      h("Awards and fellowships"),
      list(
        "Cordis Neuroendovascular Fellowship, Savannah, Georgia | 2005",
        "Scottish Neurosciences Travelling Fellowship, Edinburgh, Scotland | 1998",
        "International Cancer Research Foundation Fellowship, Edinburgh, Scotland | 1996 - 1998",
        "Hargobind Foundation Fellow, Edinburgh, Scotland | 1995 - 1996",
        "Rotary Club (Bangalore South) Gold medal, Bangalore | 1994",
        "Silver Jubilee Gold medal, NIMHANS Bangalore | 1993",
      ),
    ],
  },
  {
    slug: "dr-sonal-jain-atluri",
    bio: [
      p("Dr Sonal Jain is a passionate exclusive pediatric neurosurgeon with one of her kind unique extensive hands on training in Pediatric Neurosurgery from India and USA."),
      cards(
        ["Lead Clinician", "In charge of Craniosynostosis services at Surya Hospitals, Mumbai."],
        ["Trained in the USA", "Craniofacial surgery at Nicklaus Children's Hospital, Miami."],
        ["Best poster award", "Joint section of AANS/CNS on Pediatric Neurosurgery, for her paper on “Switch cranioplasty”."],
      ),
      h("Training"),
      p("She has been trained in craniofacial surgeries in Nicklaus Children's Hospital, Miami, USA under the able mentorship of Dr John Ragheb and Dr Anthony Wolf."),
      h("Specialties"),
      list(
        "Endoscopic assisted craniosynostosis repair",
        "Autologous cranioplasty",
        "Complex cranial vault remodelling in syndromic patients",
      ),
      h("Research"),
      p("Her internationally acclaimed paper on \"Switch cranioplasty\": a new technique of cranioplasty has received laurels in the international pediatric neurosurgery societies like the best poster reward in the Joint section of AANS/CNS on Pediatric Neurosurgery."),
    ],
  },
  {
    slug: "dr-dipesh-rao",
    bio: [
      p("Dipesh Rao is a dually qualified Maxillofacial surgeon and graduated from the Maharashtra University of Health Sciences for Dentistry and the Rajiv Gandhi University of Health Sciences for Medicine. Only a few surgeons have the privilege of training in Paediatric Maxillofacial Surgery and Craniofacial Surgery, and Dr. Rao is one of them."),
      cards(
        ["Lead Clinician", "In charge of Craniosynostosis services at Bhagwan Mahaveer Jain Hospital, Bengaluru."],
        ["Melbourne", "Paediatric Maxillofacial fellowship at the Royal Children’s Hospital."],
        ["Oxford", "Royal College of Surgery-supported fellowship at the Oxford Craniofacial Unit."],
      ),
      h("Training"),
      p("He completed his Paediatric Maxillofacial fellowship at the Royal Children’s Hospital, Melbourne, considered one of the world’s best Children’s Hospital. He also gained knowledge of modern technology for planning Orthognathic surgery."),
      p("Dr. Rao furthered his training by pursuing a Royal College of Surgery-supported fellowship at the Oxford Craniofacial Unit. The Oxford unit is globally recognized for pioneering work in Craniofacial surgery and its well-integrated multidisciplinary practice."),
      h("Spectrum of work"),
      list(
        "Cleft lip and palate deformity",
        "Syndromic and non-syndromic craniosynostosis (fusion of skull growing lines)",
        "Complex facial deformity requiring orthognathic correction and distraction osteogenesis",
        "Facial cosmetic procedures",
      ),
      h("His approach"),
      { type: "callout", text: "Dr. Rao prefers to keep the child at the apex and the doctor and parents at the base to form an interlinked ‘relationship triangle’ providing care from antenatal diagnosis to adulthood. He dreams of a world where every child born with a facial deformity can explore their full potential and lead a life without social stigmas." },
    ],
  },
  {
    slug: "dr-dheeraj-masapu",
    bio: [
      p("Dr. Dheeraj Masapu, MD, DM, is a distinguished Neuroanesthesiologist and Senior Consultant at Aster Whitefield Hospital, Bangalore. With over a decade of expertise, he has been instrumental in advancing neuroanaesthesia and neurocritical care in India."),
      cards(
        ["10+ years", "advancing neuroanaesthesia and neurocritical care"],
        ["30+", "peer-reviewed articles co-authored"],
        ["Gold Medalist", "MD in Anaesthesia, NRI Medical College, Vijayawada"],
      ),
      h("Education"),
      list(
        "DM in Neuroanaesthesia and Neurocritical Care, NIMHANS, Bangalore",
        "MD in Anaesthesia, Gold Medalist, NRI Medical College, Vijayawada",
      ),
      p("His career reflects a profound commitment to excellence in patient care, medical education, and research."),
      h("Clinical work"),
      p("At Aster Whitefield, Dr. Masapu leads neuroanesthesia services, specializing in advanced intraoperative neuromonitoring (IONM), pediatric neuroanaesthesia, and complex procedures for epilepsy and spine surgeries."),
      h("Research and teaching"),
      p("As a thought leader, Dr. Masapu has co-authored over 30 peer-reviewed articles and is a reviewer for esteemed journals like World Neurosurgery and Elsevier. He has conducted numerous workshops, including Target-Controlled Infusion (TCI) monitoring and evoked potential monitoring, shaping the next generation of anesthesiologists."),
      h("Leadership roles"),
      list(
        "Treasurer and Founding Member, Association of Target Control Infusion and Total Intravenous Anesthesiologists in India (AOTTA)",
        "Course Director, ISNACC-accredited Fellowship in Neuroanaesthesia",
      ),
    ],
  },
  {
    slug: "pradeep-kumar",
    bio: [
      p("Pradeep is renowned Clinical Prosthetist and orthotist with over 20 years of experience in advanced Assistive Technologies and Rehabilitation, including a decade-long specialization in Cranial Remolding therapy for infants with head shape deformities such as plagiocephaly, brachycephaly, scaphocephaly, and trigonocephaly."),
      cards(
        ["20+ years", "in advanced prosthetics, pediatric and neuro-orthotic rehabilitation"],
        ["10+ years", "of hands-on experience treating cranial deformities in infants"],
        ["Certified", "cranial remolding orthotist, Orthomerica (USA)"],
      ),
      p("As one of the first certified cranial remolding orthotists in India (Orthomerica, USA), he has treated and corrected hundreds of cranial deformation cases across India and neighbouring countries through evidence-based, non-invasive cranial remolding therapy."),
      h("Why parents trust him"),
      list(
        "10+ years of hands-on experience in treating cranial deformities in infants",
        "Certified cranial remolding specialist by Orthomerica (USA) for cranial remolding orthosis",
        "Successfully fitted several custom cranial helmets for infants aged 3 to 18 months",
        "Known for accurate assessment, compassionate counseling, and precise follow-ups",
        "One of the few experts in India offering internationally accepted cranial orthoses",
      ),
      h("Professional expertise"),
      list(
        "Custom Cranial Remolding Therapy (Cranial Band, Cranial Remolding Orthosis, STARband, Orthomerica)",
        "Pediatric head shape assessments using anthropometric protocols and digital scanning",
        "Parental guidance on repositioning techniques and home exercises",
        "Collaboration with pediatricians, neurologists, and physiotherapists for holistic care",
        "Transparent prognosis discussions, follow-ups and progress tracking throughout therapy",
      ),
      h("Clinical journey"),
      p("Pradeep has held senior roles at leading rehabilitation organizations, where he managed large-scale clinical operations and trained several clinicians. He has successfully established multiple rehabilitation centers and brought cutting-edge prosthetic and orthotic solutions—including cranial remolding- to urban and underserved areas alike."),
      h("Certifications"),
      list(
        "Certified in Cranial Remolding – Orthomerica, USA",
        "Certified for Paediatric Orthotics – Surestep, USA",
        "Certified for Neuro Orthotics – Becker Orthopedic, USA",
        "Certified in Advanced Prosthetics management from Ottobock, Ossur, Blatchford (UK), Steeper (UK), Proteor (USA), and College Park (USA).",
      ),
      { type: "callout", text: "“Each baby is unique — and so is their journey. My goal is to make that journey smoother, safer, and more confident for parents.” — Pradeep Kumar" },
    ],
  },
  {
    slug: "vinita-lokhande",
    bio: [
      p("Vinita Lokhande is an RCI-certified Prosthetist and Orthotist with over seven years of experience helping people with limb loss and mobility challenges live more independently. She designs prosthetic and orthotic care around each patient’s needs, lifestyle and rehabilitation goals."),
      cards(
        ["7+ years", "as an RCI-certified Prosthetist and Orthotist"],
        ["About 200", "beneficiaries assessed and fitted every month at Ratna Nidhi Charitable Trust"],
        ["About 50", "partner clinics built across seven states at Cyber Motorica"],
      ),
      h("Training and expertise"),
      p("She earned her Bachelor in Prosthetics & Orthotics from the All India Institute of Physical Medicine & Rehabilitation, Mumbai. She has since worked across clinical practice, advanced prosthetics and community rehabilitation."),
      list(
        "Patient assessment and biomechanical evaluation",
        "Casting and measurements",
        "Device fitting",
        "Custom orthotics, including foot scanning and pressure mapping",
      ),
      h("Experience"),
      p("Most recently, Vinita was Center Manager at Ratna Nidhi Charitable Trust in Mumbai. There she assessed and fitted devices for around 200 beneficiaries every month. She also led a team of five and helped run medical camps that reached 400–500 persons with disabilities each month. Before that, as Patient Care Manager at Cyber Motorica, she guided patients through advanced upper-limb prosthetic options. In that role she built a network of about 50 partner clinics across seven states."),
      h("How she works"),
      p("Vinita works closely with physicians, physiotherapists and caregivers so that each device is part of a complete rehabilitation plan. She believes patient education matters as much as the device itself. She takes time to help patients and their families understand how to use their device, care for it, and get the most from it."),
    ],
  },
  {
    slug: "mini-krishnan",
    bio: [
      p("Certified Orthotist and Prosthetist with over 20 years of experience delivering rehabilitation care."),
      cards(
        ["20+ years", "delivering rehabilitation care"],
        ["MSc", "Prosthetics and Orthotics, University of Strathclyde, Glasgow"],
        ["India and the US", "clinical experience in both countries"],
      ),
      h("Education"),
      list(
        "Master’s degree in Prosthetics and Orthotics, University of Strathclyde, Glasgow",
        "Bachelor’s degree, All India Institute of Physical Medicine and Rehabilitation, Mumbai",
      ),
      h("Expertise"),
      list(
        "Trauma care rehabilitation",
        "Paediatric rehabilitation",
        "Advanced prosthetic management",
        "Pedorthotics",
      ),
      p("Committed to continuous improvement, actively integrates evidence-based, patient-centred approaches and advanced technologies into clinical practice. Proven ability to successfully manage complex clinical cases and contribute as a key member of multidisciplinary teams."),
      p("Has presented scientific / research-based studies in national and international conferences."),
    ],
  },
  {
    slug: "sanjeev-kashyap",
    bio: [
      p("Mr. Sanjeev Kashyap is a registered Orthotist and Prosthetist under Rehabilitation council of India (RCI) and is a graduate of All India Institute of Physical Medicine & Rehabilitation, Mumbai, The premier institute for physical rehabilitation in India under Ministry of health & Family Welfare. He passed his Graduation with first class distinction."),
      h("Awards"),
      list(
        "Gold medal in Orthotics & Prosthetics, Maharashtra University of Health Sciences | 2006-07",
        "Gold medal in Orthotics & Prosthetics, Maharashtra University of Health Sciences | 2008-09",
      ),
      list(
        "Best research project in orthotic rehab, All India Institute of Physical Medicine & Rehabilitation",
        "Best student in Orthotics & Prosthetics, Orthotics & Prosthetics Association of India (OPAI), Delhi",
      ),
      h("Career"),
      list(
        "Clinical Orthotist & Prosthetist, UK based company | 4 years",
        "Clinical Orthotist & Prosthetist, Ministry of Defence (AFMC) | 2 years",
      ),
      h("Academic work"),
      list(
        "Presented a paper on orthotics, OPAI annual conference, Hyderabad | 2008",
        "Faculty for Prosthetics, Maharashtra Regional Orthopedic conference, Kolhapur | 2013",
        "National Faculty for Orthotics & Prosthetics, Indian Foot and Ankle Society annual conference, Pune | 2014",
      ),
      p("He is a member of Orthotics & Prosthetics Association of India (OPAI) and has been an active member of academic activities at National and Regional level."),
      h("Current roles"),
      list(
        "Clinical consultant, Department of Orthotics & Prosthetics, Noble hospital, Hadapsar, Pune",
        "Visiting lecturer, Kashibai Nawle college of Physiotherapy, Narhe, Pune",
        "Visiting consultant for Pedorthics, Solapur Diabetes Centre, Solapur",
      ),
    ],
  },
  {
    slug: "kuldeep-singh",
    bio: [
      p("Kuldeep Singh is a RCI licensed Orthotist & Prosthetist who knew from the very beginning of his training that he 'was meant to do this'. He is passionately working for more than 15 years in the field of Rehabilitation & Healthcare management."),
      cards(
        ["15+ years", "in rehabilitation and healthcare management"],
        ["Mentor", "helping to upgrade the field of Prosthetics & Orthotics in India"],
      ),
      p("Kuldeep has worked with leading clinics and manufacturers to provide comprehensive solutions to patients."),
      h("Paediatric care he provides"),
      list(
        "Dennis Browne / Dobbs bar",
        "Sure Step for hypotonia",
        "Dynamic orthoses",
        "SWASH brace",
        "Boston design TLSO for scoliosis",
        "RGO ambulatory systems",
        "STARband cranial helmets for cranial remolding",
      ),
      h("His approach"),
      p("Kuldeep is very passionate about giving the best quality product and customised solutions to patients. He has special interest in applying new technologies and materials to bring a unique perspective to patient care."),
    ],
  },
  {
    slug: "hardik-sharma",
    bio: [
      p("Hardik Sharma is a RCI certified Orthotist & Prosthetist with vast experience in rehabilitating patients in the field of Limb prosthetics, Spinal bracing and Cranial Orthosis."),
      h("Areas of work"),
      list("Limb prosthetics", "Spinal bracing", "Cranial orthosis"),
      p("He has been running a flourishing practice at Ahmedabad, Gujarat since a long time and prides himself to provide world class, cutting edge medical devices in rehabilitation."),
      p("He is the in-charge of The Head Shape Clinic at Ahmedabad."),
    ],
  },
  {
    slug: "wilson-s",
    bio: [
      p("Wilson S is a seasoned O&P technician with a rich experience in different organisations including RAWWD, Ottobock & KARE."),
      cards(
        ["South India", "Covers our clinics in Bangalore, Kochi, Chennai and Pondicherry"],
        ["5 languages", "English, Hindi, Tamil, Malayalam and Kannada"],
      ),
      p("He brings extensive experience in dealing with different types of complex technical Orthotic & Prosthetic devices."),
      p("He is empathetic & an able communicator. All the Cranio baby families who attend the clinic and seen by him are very appreciative of his compassion and work ethics."),
    ],
  },
  {
    slug: "chanchal-arun",
    bio: [
      p("Chanchal Arun is our Team Manager and one point contact for all your queries and guidance. Her friendly and warm demeanour and excellent communication skills makes her an integral part of our team."),
      h("How she can help"),
      list(
        "Manages all the appointments, treatments and surgeries for our patients",
        "Information and guidance regarding accommodation in Bengaluru",
        "Available 24*7 to all our patients over the phone call",
        "Tries her best to solve any problems that you may encounter in your journey with The Head Shape Clinic",
      ),
      h("Languages"),
      list("English", "Hindi", "Kannada", "Telugu", "Marwari/Rajasthani"),
      p("You can reach her on +91-9535581616 by Voice call, Text message or Whatsapp."),
    ],
  },
];
