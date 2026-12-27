import { set } from "./original";
import type { Passage, Question } from "./types";

const policeChiefs: Passage = {
  id: "p-police-chiefs",
  title: "Choosing a police chief",
  body: [
    "On 1 December 2026 a three-judge bench of the Supreme Court led by Chief Justice Surya Kant ruled on how a state’s Director General of Police is chosen. The case arose from Odisha. The state had sent a list of eligible officers to the Union Public Service Commission in May. In August it promoted two more officers and sent a revised list.",
    "The Court held that a state cannot alter or enlarge its proposal by itself once the proposal is with the Commission. The state’s choice comes at the end, when it picks one officer from a panel of no more than three. It does not extend to shaping the pool from which the panel is drawn. The Court restored the original list and issued directions for all states.",
    "The ruling builds on the Court’s own directions in Prakash Singh v. Union of India (2006), the leading case on police reform, which began as a petition under Article 32.",
  ],
  sources: [
    {
      label: "SCC Online, 2 December 2026",
      url: "https://www.scconline.com/blog/post/2026/12/02/supreme-court-dgp-appointments-process-prakash-singh-upsc-guidelines-odisha/",
    },
  ],
};

const antiDoping: Passage = {
  id: "p-anti-doping",
  title: "The anti-doping bill",
  body: [
    "On 23 December 2026 the Rajya Sabha passed the National Anti-Doping (Amendment) Bill, 2026. The Bill adds criminal penalties to the existing law and brings it into line with the revised World Anti-Doping Code, which takes effect in January 2027.",
    "Trafficking in prohibited substances, or prescribing them for doping, would carry up to five years in prison. Where the athlete is under eighteen, the maximum rises to ten years. The offences would be cognisable and non-bailable, and would be tried by a Court of Session or a higher court.",
    "Introducing the Bill, the Sports Minister, Mansukh Mandaviya, noted that India is to host the 2030 Commonwealth Games and has bid for the 2036 Olympics.",
  ],
  sources: [
    {
      label: "News On AIR, 23 December 2026",
      url: "https://newsonair.gov.in/rs-passes-bill-to-align-penal-provisions-for-doping-with-revised-world-anti-doping-code/",
    },
  ],
};

export const CURRENT_AFFAIRS: Question[] = [
  ...set("ca-dec26-a", "gk", policeChiefs, [
    [
      "Under the directions in Prakash Singh (2006), what is the minimum tenure of a state’s Director General of Police?",
      ["One year", "Two years", "Three years", "Five years"],
      1,
      "The Court directed a minimum tenure of two years, irrespective of the officer’s date of retirement, to protect the post from political pressure.",
    ],
    [
      "The Union Public Service Commission is provided for by which article of the Constitution?",
      ["Article 280", "Article 324", "Article 338", "Article 315"],
      3,
      "Article 315 provides for a Public Service Commission for the Union and one for each state. Article 280 is the Finance Commission and Article 324 the Election Commission.",
    ],
    [
      "“Police” appears in which list of the Seventh Schedule?",
      ["The State List", "The Union List", "The Concurrent List", "None of these lists"],
      0,
      "Police is Entry 2 of the State List, which is why the Court’s directions are addressed mainly to state governments.",
    ],
    [
      "Who described Article 32, under which the Prakash Singh petition was filed, as the “heart and soul” of the Constitution?",
      ["Jawaharlal Nehru", "Dr Rajendra Prasad", "Dr B. R. Ambedkar", "Alladi Krishnaswami Ayyar"],
      2,
      "Dr Ambedkar said this in the Constituent Assembly, because Article 32 lets a person go straight to the Supreme Court to enforce a fundamental right.",
    ],
    [
      "Whom did Justice Surya Kant succeed as Chief Justice of India in November 2025?",
      ["Justice Sanjiv Khanna", "Justice D. Y. Chandrachud", "Justice B. R. Gavai", "Justice U. U. Lalit"],
      2,
      "Justice Surya Kant took office as the 53rd Chief Justice on 24 November 2025, after Justice B. R. Gavai retired.",
    ],
  ]),
  ...set("ca-dec26-b", "gk", antiDoping, [
    [
      "What must still happen after 23 December 2026 for the Bill to become an Act?",
      [
        "It must be approved by half of the state legislatures.",
        "It must be passed by the Lok Sabha and receive the President’s assent.",
        "It must be approved by the World Anti-Doping Agency.",
        "It must be passed a second time by the Rajya Sabha.",
      ],
      1,
      "An ordinary bill has to be passed by both Houses and then receive the President’s assent under Article 111. State ratification is needed only for certain constitutional amendments.",
    ],
    [
      "In which city is the World Anti-Doping Agency headquartered?",
      ["Montreal", "Geneva", "Paris", "London"],
      0,
      "WADA was set up in 1999 and has its headquarters in Montreal, Canada.",
    ],
    [
      "To say that an offence is “cognisable” means that:",
      [
        "bail can never be granted.",
        "it can be tried only by the High Court.",
        "the accused must prove their innocence.",
        "the police may arrest without a warrant.",
      ],
      3,
      "In a cognisable offence the police can register a case and arrest without a warrant. Whether bail is available as of right is the separate question of bailable and non-bailable offences.",
    ],
    [
      "Which city is to host the 2030 Commonwealth Games?",
      ["New Delhi", "Bhubaneswar", "Ahmedabad", "Mumbai"],
      2,
      "Ahmedabad was confirmed as host in November 2025. India last hosted the Games in Delhi in 2010.",
    ],
    [
      "The Bill amends an Act passed by Parliament in which year?",
      ["2022", "2005", "2015", "2019"],
      0,
      "The National Anti-Doping Act was passed in 2022 and gave a statutory basis to the National Anti Doping Agency.",
    ],
  ]),
];
