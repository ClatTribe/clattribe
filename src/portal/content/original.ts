import type { Passage, Question, SectionId } from "./types";

export type Row = [text: string, options: string[], correct: number, explanation: string];

export function set(prefix: string, section: SectionId, passage: Passage, rows: Row[]): Question[] {
  return rows.map(([text, options, correct, explanation], i) => ({
    id: `${prefix}-${i + 1}`,
    section,
    passage,
    text,
    options,
    correct,
    explanation,
  }));
}

/* ------------------------------------------------------------ Diagnostic */

const planting: Passage = {
  id: "p-planting",
  title: "Compensatory planting",
  body: [
    "When a road is widened in an Indian city, the file that clears the felling of old trees almost always carries a reassuring phrase: compensatory planting. For every tree lost, the phrase promises, several will be planted elsewhere. The arithmetic looks generous. Ten saplings for one banyan is, on paper, a profit of nine.",
    "The trouble is that a tree is not a unit. A mature banyan shades a bus stop, cools the houses behind it, holds the soil through a cloudburst and shelters more species than anyone has bothered to list. A sapling does none of this, and will not for decades, assuming it lives. Many do not. They are planted in the season when targets fall due rather than the season when roots take, on land nobody wanted for anything else, and they are counted on the day they go into the ground rather than five summers later.",
    "None of this means that cities must never cut a tree. Buses need lanes, and people without cars need buses more than most. A rule that froze every avenue as it stands would protect the comfort of those who already live in leafy neighbourhoods at the expense of those who do not. The honest question is not whether a tree may ever be felled but whether the loss has been weighed before it is approved, or merely offset afterwards.",
    "A better rule would begin by asking engineers to show the route they rejected. It would count survivors, not saplings. And it would place new trees where the old shade was lost, so that the people who pay for the road in heat are also the ones repaid in time. Compensation, after all, is a word we borrow from the law, where it has never meant giving something of equal number to somebody else.",
  ],
};

const constitution: Passage = {
  id: "p-constitution",
  title: "Making the Constitution",
  body: [
    "The Constituent Assembly of India met for the first time on 9 December 1946. Over nearly three years it debated, amended and finally adopted the Constitution on 26 November 1949. Most of the text came into force on 26 January 1950, a date chosen to honour the declaration of Purna Swaraj twenty years earlier.",
    "The document adopted that day was handwritten, decorated by artists from Santiniketan and signed by the members of the Assembly. It has since been amended more than a hundred times. Some amendments were technical. Others changed the words of the Preamble, or moved a right out of the chapter on Fundamental Rights altogether.",
  ],
};

const offer: Passage = {
  id: "p-offer",
  title: "Offer and acceptance",
  body: [
    "An offer becomes a binding contract only when it is accepted, and an acceptance must be communicated by words or by conduct. Silence is not acceptance, and the person making the offer cannot turn silence into acceptance by saying so in advance.",
    "The acceptance must match the offer. A reply that changes a material term, such as the price, is a counter-offer. A counter-offer brings the original offer to an end, and the original offer cannot be accepted afterwards unless it is made again.",
    "An offer may be withdrawn at any time before it is accepted, provided the withdrawal reaches the other party before the acceptance is complete. A promise to keep an offer open for a certain time does not prevent withdrawal unless something was given in return for that promise.",
    "Where the parties are dealing by post, an acceptance is complete against the person who made the offer as soon as the letter of acceptance is posted, even if it arrives late. A withdrawal of the offer, by contrast, takes effect only when it actually reaches the other party.",
  ],
};

const arrest: Passage = {
  id: "p-arrest",
  title: "Rights on arrest",
  body: [
    "A person who is arrested has certain protections. First, they must be told the grounds of arrest as soon as possible, and the grounds must be conveyed in a way that the person can actually understand. Second, they must be allowed to consult a lawyer of their choice. This right begins at the time of arrest and cannot be postponed until questioning is over.",
    "Third, the arrested person must be produced before the nearest magistrate within twenty-four hours of arrest. The time needed for the journey from the place of arrest to the magistrate’s court is not counted in the twenty-four hours. No one may be held beyond this period without the authority of a magistrate.",
    "Each protection stands on its own. Compliance with one does not excuse the breach of another. The protections do not apply to a person detained under a law that provides for preventive detention, for which separate safeguards exist.",
  ],
};

const reading: Passage = {
  id: "p-reading-rooms",
  title: "The reading room fee",
  body: [
    "Two years ago the municipal corporation began charging ten rupees for each visit to its reading rooms. Visits have since fallen by a third. The corporation’s finance committee draws a firm conclusion. The people who stopped coming, it says, never valued the rooms much, because anyone who did would have paid so small a sum. The committee adds that fee income now covers the cost of newspapers, and that the charge should be extended to the children’s libraries.",
    "I do not think the evidence can carry this weight. Ten rupees is small to a committee. It is not small to a student who comes six days a week, for whom it is about two hundred and forty rupees a month. The fall in visits can tell us who stopped coming only if we ask, and nobody has asked. In the one ward where the councillor kept a register, most of those who dropped out were students preparing for recruitment exams, who had been the most regular visitors of all. If the most regular visitors are the ones leaving, the fee is not filtering out the indifferent. It is filtering out the poor.",
    "The committee is right that someone must pay for the newspapers. But a fee at the door is not the only way to do it. Before the charge is carried to children, who do not hold the money and cannot choose to spend it, the corporation should at least find out whom it has already lost.",
  ],
};

const library: Passage = {
  id: "p-library",
  title: "The library shelves",
  body: [
    "A coaching centre’s library holds 480 books. Law books make up 35% of the collection, general knowledge 25% and English 20%. The remaining books are on quantitative techniques and logic, in the ratio 1 : 3.",
    "On a certain day, 25% of the law books and 12.5% of the English books are out on loan.",
  ],
};

export const DIAGNOSTIC: Question[] = [
  ...set("dx-eng", "english", planting, [
    [
      "Which of the following best states the main argument of the passage?",
      [
        "Cities should stop felling mature trees for road projects.",
        "Saplings die mainly because municipal staff are poorly trained.",
        "Compensatory planting, as practised, measures the wrong thing and lets the real loss go unexamined.",
        "Public transport should be given priority over urban tree cover.",
      ],
      2,
      "The author objects to the way the loss is counted, not to every felling. The third paragraph expressly rejects a total ban, and the passage says nothing about staff training.",
    ],
    [
      "By saying that “a tree is not a unit”, the author means that:",
      [
        "trees cannot be exchanged for one another simply by matching numbers.",
        "a tree is made up of many separate living parts.",
        "official records of trees are usually inaccurate.",
        "trees grow at rates that cannot be predicted.",
      ],
      0,
      "The sentences that follow list what a mature tree does and a sapling does not. The point is that one cannot be swapped for the other by count.",
    ],
    [
      "What is the role of the third paragraph in the author’s argument?",
      [
        "It gives further evidence that saplings rarely survive.",
        "It abandons the criticism made in the second paragraph.",
        "It shows that residents of leafy areas support road projects.",
        "It accepts that some felling is justified and narrows the question to how the decision is made.",
      ],
      3,
      "“None of this means that cities must never cut a tree” is a concession. The paragraph ends by restating the real question: was the loss weighed before approval?",
    ],
    [
      "It can be inferred from the passage that official figures on compensatory planting:",
      [
        "are deliberately falsified by contractors.",
        "are likely to overstate how many trees the city actually gains.",
        "leave out trees planted on private land.",
        "are not available to the public.",
      ],
      1,
      "Saplings are counted on the day they are planted, and many die later. A count taken on day one will therefore be higher than the number that survive.",
    ],
    [
      "The author’s tone is best described as:",
      [
        "critical but fair-minded.",
        "bitter and despairing.",
        "neutral and purely descriptive.",
        "amused and indifferent.",
      ],
      0,
      "The author criticises current practice, concedes the other side’s strongest point and proposes a better rule. That is criticism, but measured.",
    ],
    [
      "The reference to the legal meaning of “compensation” in the last sentence suggests that present practice fails because:",
      [
        "courts have not approved it.",
        "it pays too little money to residents.",
        "what is given does not match what was lost, and does not reach those who lost it.",
        "it uses a technical word that residents do not understand.",
      ],
      2,
      "“Something of equal number to somebody else” names both faults: number is not value, and the new trees go up away from the people who lost the shade.",
    ],
  ]),
  ...set("dx-gk", "gk", constitution, [
    [
      "Who presided over the first sitting of the Constituent Assembly as its temporary chairman?",
      ["Dr Rajendra Prasad", "Dr Sachchidananda Sinha", "Dr B. R. Ambedkar", "Sir B. N. Rau"],
      1,
      "Dr Sachchidananda Sinha, the oldest member, was temporary chairman. Dr Rajendra Prasad was elected President of the Assembly two days later.",
    ],
    [
      "Who moved the Objectives Resolution in the Constituent Assembly in December 1946?",
      ["Jawaharlal Nehru", "Vallabhbhai Patel", "K. M. Munshi", "Dr B. R. Ambedkar"],
      0,
      "Nehru moved it on 13 December 1946. It was adopted on 22 January 1947 and shaped the Preamble.",
    ],
    [
      "Which of these came into force on 26 November 1949 itself, before the rest of the Constitution?",
      [
        "The Fundamental Rights",
        "The Directive Principles",
        "The emergency provisions",
        "The provisions on citizenship",
      ],
      3,
      "Article 394 brought a few provisions, including those on citizenship and elections, into force at once. The rest followed on 26 January 1950.",
    ],
    [
      "Who was the calligrapher of the original English text of the Constitution?",
      ["Nandalal Bose", "Vasant Krishan Vaidya", "Prem Behari Narain Raizada", "Beohar Rammanohar Sinha"],
      2,
      "Raizada wrote the English text by hand. Vaidya wrote the Hindi version. Nandalal Bose and his students at Santiniketan decorated the pages.",
    ],
    [
      "Which amendment added the words “socialist” and “secular” to the Preamble?",
      ["The 24th Amendment", "The 42nd Amendment", "The 44th Amendment", "The 52nd Amendment"],
      1,
      "The 42nd Amendment, 1976, added both words and also changed “unity of the Nation” to “unity and integrity of the Nation”.",
    ],
    [
      "The passage mentions a right that was moved out of the chapter on Fundamental Rights. Under which article is it now found?",
      ["Article 300A", "Article 31A", "Article 21A", "Article 368"],
      0,
      "The 44th Amendment, 1978, removed the right to property from Part III. Article 300A now says no person shall be deprived of property save by authority of law.",
    ],
    [
      "Since which year has 26 November been officially observed as Constitution Day?",
      ["1950", "1979", "2000", "2015"],
      3,
      "The Government of India declared it in 2015, the 125th birth anniversary year of Dr Ambedkar. The day was earlier known as Law Day.",
    ],
  ]),
  ...set("dx-leg-a", "legal", offer, [
    [
      "Meera writes to Dev offering to buy his scooter for ₹40,000. She adds, “If I hear nothing by Friday, I will take it that the scooter is mine.” Dev does not reply, and on Saturday sells the scooter to someone else. Is Dev in breach of a contract with Meera?",
      [
        "Yes, because he let the Friday deadline pass without objecting.",
        "Yes, because Meera’s letter made it clear what silence would mean.",
        "No, because he never communicated an acceptance.",
        "No, because Meera had not paid any money in advance.",
      ],
      2,
      "Silence is not acceptance, and the person making the offer cannot make it so by announcing it. With no acceptance, there was no contract to breach.",
    ],
    [
      "Farah offers to sell her camera to Imran for ₹30,000. Imran replies that he will take it for ₹27,000. Farah refuses. Imran then says, “All right, ₹30,000.” Farah has changed her mind and keeps the camera. Can Imran insist on the sale?",
      [
        "No, because his reply of ₹27,000 ended the original offer.",
        "Yes, because he finally agreed to the exact price Farah had asked.",
        "Yes, because Farah never expressly withdrew her offer.",
        "No, because an oral agreement for a camera is not valid.",
      ],
      0,
      "The reply changed the price, so it was a counter-offer and ended the first offer. “All right, ₹30,000” is a new offer from Imran, which Farah is free to refuse.",
    ],
    [
      "Anand offers by letter to sell a plot to Kabir. On 4 June Anand posts a letter withdrawing the offer. On 5 June Kabir, knowing nothing of this, posts his acceptance. The withdrawal reaches Kabir on 7 June, and the acceptance reaches Anand on 9 June. Which statement is correct?",
      [
        "There is no contract, because the withdrawal was posted first.",
        "There is no contract, because Kabir learned of the withdrawal before Anand received the acceptance.",
        "There is a contract, formed on 9 June.",
        "There is a contract, formed on 5 June.",
      ],
      3,
      "Acceptance is complete against Anand when it is posted, on 5 June. The withdrawal takes effect only when it reaches Kabir, on 7 June. By then the contract already existed.",
    ],
    [
      "On Monday Ritu offers to sell Sana a laptop and promises to keep the offer open until Sunday. Sana pays nothing for this promise. On Thursday Ritu phones Sana and withdraws the offer. On Saturday Sana says she accepts. Is there a contract?",
      [
        "Yes, because Ritu was bound by her promise until Sunday.",
        "No, because the withdrawal reached Sana before she accepted, and nothing was given for the promise.",
        "Yes, because Sana accepted within the time allowed.",
        "No, because a withdrawal must always be made in writing.",
      ],
      1,
      "A promise to keep an offer open binds only if something was given in return. Nothing was, so Ritu could withdraw, and she told Sana before any acceptance.",
    ],
  ]),
  ...set("dx-leg-b", "legal", arrest, [
    [
      "Joseph is arrested in a hill town at 10 p.m. on Monday. He is produced before the nearest magistrate at 11 p.m. on Tuesday. The journey from the place of arrest to the court took two hours. Was the time limit breached?",
      [
        "Yes, because twenty-five hours passed between arrest and production.",
        "No, because the journey time is left out, which brings the period to twenty-three hours.",
        "Yes, because courts do not ordinarily sit at 11 p.m.",
        "No, because the limit does not apply to arrests made at night.",
      ],
      1,
      "Twenty-five hours passed in all. Leaving out the two hours of travel gives twenty-three, which is within twenty-four.",
    ],
    [
      "Lakshmi, who speaks only Tamil, is arrested in another state. The officer reads out the full grounds of arrest in Hindi within five minutes. No one translates. She is produced before a magistrate six hours later. Which protection was breached?",
      [
        "None, because the grounds were read out promptly and in full.",
        "None, because she was produced well within twenty-four hours.",
        "The right to be told the grounds of arrest in a way she can understand.",
        "The right to be produced before the nearest magistrate.",
      ],
      2,
      "The grounds must be conveyed in a way the person can actually understand. Speed does not cure this, and nor does compliance with the separate rule on production.",
    ],
    [
      "Vikram is held under a preventive detention law. After thirty hours he argues that he must be released because he was not taken before a magistrate within twenty-four hours. On the principles in the passage, his argument:",
      [
        "fails, because these protections do not apply to preventive detention.",
        "succeeds, because no one may be held beyond twenty-four hours without a magistrate’s authority.",
        "succeeds, because each protection stands on its own.",
        "fails, because he should have asked for a lawyer first.",
      ],
      0,
      "The last paragraph contains an exception, and the facts fall squarely within it. When a passage states an exception, expect a question on it.",
    ],
    [
      "Nadia is arrested at noon. She asks for her lawyer, and is told she may see one once questioning is finished. She is produced before a magistrate at 8 a.m. the next day and meets her lawyer there for the first time. Which is the best conclusion?",
      [
        "There was no breach, because she was produced within twenty-four hours.",
        "There was no breach, because she did in the end meet her lawyer.",
        "There was a breach only if she was questioned about the offence itself.",
        "There was a breach, because access to a lawyer cannot be postponed until questioning is over.",
      ],
      3,
      "The right to consult a lawyer begins at arrest. Timely production is a separate protection and does not excuse the delay.",
    ],
  ]),
  ...set("dx-log", "logical", reading, [
    [
      "Which of the following best expresses the author’s main conclusion?",
      [
        "The reading rooms should be free for everyone.",
        "The fee should not be extended until the corporation knows whom it has already driven away.",
        "The finance committee has misreported the fall in visits.",
        "Children value libraries more than adults do.",
      ],
      1,
      "The final sentence states what the corporation should do before extending the charge. The author accepts that costs must be met, so a demand for free access goes too far.",
    ],
    [
      "The committee’s conclusion depends on which assumption?",
      [
        "Fee income will keep rising each year.",
        "Children’s libraries cost more to run than reading rooms.",
        "Anyone who valued the rooms could easily have afforded the fee.",
        "Visitors were told about the fee before it was introduced.",
      ],
      2,
      "The committee moves from “they stopped paying” to “they did not value it”. That step works only if the fee was no real burden to those who left.",
    ],
    [
      "Which of the following, if true, would most weaken the author’s argument?",
      [
        "In the ward with the register, a free private study hall for exam students opened in the month the fee began.",
        "Several other cities charge more than ten rupees a visit.",
        "The reading rooms receive fewer newspapers than they did two years ago.",
        "Some councillors on the finance committee use the reading rooms themselves.",
      ],
      0,
      "The author’s only direct evidence is that ward. If the students left for a free study hall, their departure may have had little to do with the fee being unaffordable.",
    ],
    [
      "Which of the following, if true, would most strengthen the author’s argument?",
      [
        "The fall in visits was steepest in the first month.",
        "Visits to the city’s parks also fell over the two years.",
        "The committee’s members were unanimous.",
        "In a survey across all wards, former daily visitors named the monthly cost as their main reason for leaving.",
      ],
      3,
      "This extends the evidence from one ward to the whole city and ties the departures directly to the cost.",
    ],
    [
      "“Ten rupees is small to a committee. It is not small to a student who comes six days a week.” What is the function of these sentences?",
      [
        "They show that the committee calculated the fee incorrectly.",
        "They challenge the committee’s assumption by showing that the burden depends on who pays and how often.",
        "They prove that most visitors are students.",
        "They suggest that students should be charged by the month.",
      ],
      1,
      "The committee treats the fee as trivial for everyone. The author answers that the same fee is heavy for a frequent visitor with little money.",
    ],
    [
      "The author would most likely agree with which statement?",
      [
        "A service that covers its own costs should not be changed.",
        "Fees always exclude the people who need a service most.",
        "A fall in the use of a service does not by itself show that people did not value it.",
        "Public bodies should never rely on their own records.",
      ],
      2,
      "This is the principle behind the whole reply to the committee. The options with “always” and “never” go further than the author does.",
    ],
  ]),
  ...set("dx-qnt", "quant", library, [
    [
      "How many more law books than logic books are there?",
      ["72", "96", "120", "144"],
      1,
      "Law: 35% of 480 = 168. Quantitative techniques and logic together: 20% of 480 = 96, split 1 : 3, so logic = 72. The difference is 168 − 72 = 96.",
    ],
    [
      "If 30 new books on quantitative techniques are added, what share of the whole collection will be on quantitative techniques, approximately?",
      ["5.0%", "9.4%", "11.3%", "10.6%"],
      3,
      "There were 24 such books, so now there are 54. The collection has also grown, to 510. 54 ÷ 510 ≈ 10.6%. Dividing by 480 gives 11.3%, which is the trap.",
    ],
    [
      "On the day described, what is the ratio of law and English books on loan to all law and English books?",
      ["9 : 44", "3 : 16", "1 : 5", "7 : 32"],
      0,
      "On loan: 25% of 168 = 42, and 12.5% of 96 = 12, making 54. All law and English books: 168 + 96 = 264. 54 : 264 = 9 : 44.",
    ],
  ]),
];

/* ---------------------------------------------------------------- Drills */

const judgments: Passage = {
  id: "p-judgments",
  title: "Who a judgment is for",
  body: [
    "Judges are sometimes praised for writing judgments that read like literature. The praise is usually deserved and occasionally dangerous. A judgment has a loser, and the loser is its most important reader. The winner will forgive any prose. The person who has been told that the house is not theirs, or that their brother stays in prison, needs to find out why, and is entitled to find it without a dictionary or a hired guide.",
    "Defenders of ornament reply that law is difficult, and that simple words flatten difficult ideas. There is something in this. Terms such as “estoppel” or “proportionality” carry a century of argument inside them, and a judge who swaps them for homely substitutes may decide more, or less, than she meant. But the technical word is rarely what defeats the reader. What defeats the reader is the sentence that runs for a page, the quotation that does the work the judge should have done, and the conclusion that arrives without announcing itself.",
    "Plainness, then, is not the enemy of precision. It is a test of it. A judge who cannot state in a paragraph why one side lost may not have a problem of style. She may not yet have decided the case.",
  ],
};

const moot: Passage = {
  id: "p-moot",
  title: "The moot court schedule",
  body: [
    "Five moot court teams, P, Q, R, S and T, each argue once in a single week, one team a day from Monday to Friday. The following is known:",
    "(1) R argues on Wednesday. (2) P argues on some day before R. (3) Q argues on the day immediately after S. (4) T does not argue on Monday.",
  ],
};

const clinic: Passage = {
  id: "p-clinic",
  title: "A year at the legal aid clinic",
  body: [
    "A law school’s legal aid clinic recorded the number of clients it saw in each quarter of a year, and the kind of help they needed. Every client was recorded under one kind only.",
  ],
  table: {
    head: ["Quarter", "Tenancy", "Family", "Consumer", "All clients"],
    rows: [
      ["Q1", 48, 36, 36, 120],
      ["Q2", 45, 60, 45, 150],
      ["Q3", 45, 90, 45, 180],
      ["Q4", 60, 45, 45, 150],
    ],
  },
};

export const ENGLISH_DRILL = set("en1", "english", judgments, [
  [
    "Why does the author call the loser the “most important reader” of a judgment?",
    [
      "The loser is more likely to appeal.",
      "The loser has the greatest need to understand the reasons for the result.",
      "The loser usually has less education than the winner.",
      "The loser pays the costs of the case.",
    ],
    1,
    "The passage says the loser “needs to find out why, and is entitled to find it”. Appeals, education and costs are not mentioned.",
  ],
  [
    "“There is something in this” signals that the author:",
    [
      "accepts part of the opposing view before limiting it.",
      "is about to change the subject.",
      "finds the opposing view entirely convincing.",
      "is unsure what the opposing view means.",
    ],
    0,
    "The author grants that technical terms carry meaning, and then turns with “But” to say that they are rarely what defeats the reader.",
  ],
  [
    "As used in the passage, “homely” is closest in meaning to:",
    ["unattractive", "domestic", "comforting", "plain and everyday"],
    3,
    "“Homely substitutes” are contrasted with technical terms, so the sense is simple, everyday words.",
  ],
  [
    "The last two sentences suggest that unclear writing in a judgment may be a sign of:",
    [
      "an attempt to hide bias.",
      "too little time.",
      "reasoning that is not yet complete.",
      "a poor command of legal vocabulary.",
    ],
    2,
    "“She may not yet have decided the case” means the failure to explain may reflect a failure to work out the reasons.",
  ],
  [
    "Which judgment would the author be most likely to approve of?",
    [
      "One that avoids every technical term so that anyone can read it.",
      "One that sets out long quotations from earlier cases and lets them speak.",
      "One that is written with great literary flair and leaves the result to the final line.",
      "One that uses the word “estoppel” and explains in short sentences why it defeats the claim.",
    ],
    3,
    "The author defends technical terms where they carry meaning, and objects to long sentences, borrowed quotations and hidden conclusions.",
  ],
]);

export const LOGICAL_DRILL = set("lo1", "logical", moot, [
  [
    "Which team argues on Thursday?",
    ["P", "Q", "S", "T"],
    2,
    "R is on Wednesday and P is on Monday or Tuesday, so S and Q, who are on consecutive days, can only take Thursday and Friday. S comes first.",
  ],
  [
    "How many teams argue after P and before S?",
    ["Two", "One", "Three", "None"],
    0,
    "T cannot take Monday, so P does. The order is P, T, R, S, Q. T and R come between P and S.",
  ],
  [
    "Which of the following must be true?",
    [
      "P argues on the day immediately before S.",
      "Q argues before R.",
      "S argues on Friday.",
      "T argues on the day immediately before R.",
    ],
    3,
    "The order is P, T, R, S, Q. T is on Tuesday and R is on Wednesday.",
  ],
  [
    "If condition (4) is removed, how many different orders are possible?",
    ["One", "Two", "Three", "Four"],
    1,
    "S, Q and R stay fixed. Without condition (4), P and T can take Monday and Tuesday either way round, which gives two orders.",
  ],
  [
    "If R and Q exchange days and nothing else changes, which team argues on the day immediately after S?",
    ["R", "Q", "T", "P"],
    0,
    "The new order is P, T, Q, S, R. R now argues on Friday, the day after S.",
  ],
]);

export const QUANT_DRILL = set("qu1", "quant", clinic, [
  [
    "By what percentage did the number of clients rise from Q1 to Q3?",
    ["33.3%", "40%", "60%", "50%"],
    3,
    "The rise is 180 − 120 = 60. As a share of the starting figure, 60 ÷ 120 = 50%.",
  ],
  [
    "How many clients needed help with tenancy over the whole year?",
    ["188", "198", "208", "231"],
    1,
    "48 + 45 + 45 + 60 = 198. The figure 231 is the total for family matters.",
  ],
  [
    "Consumer matters made up what share of all clients in the year?",
    ["28.5%", "30%", "27%", "33%"],
    0,
    "Consumer: 36 + 45 + 45 + 45 = 171. All clients: 120 + 150 + 180 + 150 = 600. 171 ÷ 600 = 28.5%.",
  ],
  [
    "In which quarter was the share of family matters highest?",
    ["Q1", "Q2", "Q3", "Q4"],
    2,
    "Q1: 36 of 120 = 30%. Q2: 60 of 150 = 40%. Q3: 90 of 180 = 50%. Q4: 45 of 150 = 30%.",
  ],
  [
    "What is the ratio of tenancy clients in Q4 to consumer clients in Q1?",
    ["4 : 3", "3 : 2", "5 : 3", "5 : 4"],
    2,
    "60 : 36. Divide both by 12 to get 5 : 3.",
  ],
]);
