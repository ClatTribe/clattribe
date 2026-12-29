// Demo bank for CLAT, written for CLATutor. Read only by lib/trainerSets.js on the server.
const BANK = [
 {
  "id": "sos-1",
  "section": "Quant",
  "stem": "What is 25% of 360?",
  "directions": "",
  "kind": "scorer",
  "why": "One step: a quarter of 360 is 90. Take it."
 },
 {
  "id": "sos-2",
  "section": "Quant",
  "stem": "A sum is split among A, B and C so that A gets 2/3 of B, B gets 3/5 of C, and C gives 10% of the share back to B. Find A's final percentage.",
  "directions": "",
  "kind": "time_trap",
  "why": "Three linked ratios and then an adjustment. It is worth one mark like the rest, so come back to it."
 },
 {
  "id": "sos-3",
  "section": "Quant",
  "stem": "The average of 12, 15 and 18 is:",
  "directions": "",
  "kind": "scorer",
  "why": "The numbers are evenly spaced, so the middle one is the average. Two seconds."
 },
 {
  "id": "sos-4",
  "section": "Quant",
  "stem": "Two pipes fill a tank in 14 and 21 hours. A leak found after 3 hours empties it in 42. The first pipe is shut after 5 more hours. When does the tank fill?",
  "directions": "",
  "kind": "time_trap",
  "why": "Four stages of work. Skip it on the first round."
 },
 {
  "id": "sos-5",
  "section": "Quant",
  "stem": "A shirt of Rs 500 is sold at 20% off. The price is:",
  "directions": "",
  "kind": "scorer",
  "why": "One percentage and one subtraction."
 },
 {
  "id": "sos-6",
  "section": "Quant",
  "stem": "If 4 pens cost Rs 60, what do 6 pens cost?",
  "directions": "",
  "kind": "scorer",
  "why": "A single pen costs 15. This is a sitter."
 },
 {
  "id": "sos-7",
  "section": "Quant",
  "stem": "A test has 3 sections with cut-offs of 30%, 40% and 35% and different marks for each. Find the least total that clears every section and the overall cut-off of 50%.",
  "directions": "",
  "kind": "time_trap",
  "why": "Several conditions have to be tested against each other. The arithmetic eats the time of three easy questions."
 },
 {
  "id": "sos-8",
  "section": "Quant",
  "stem": "A ratio of 3 : 2 divides 50 students into groups of:",
  "directions": "",
  "kind": "scorer",
  "why": "One part is 10, so 30 and 20. Solve it."
 },
 {
  "id": "sos-9",
  "section": "GK",
  "stem": "Which article of the Constitution abolishes untouchability?",
  "directions": "",
  "kind": "scorer",
  "why": "Direct recall. You know Article 17 or you do not, and either way it takes four seconds."
 },
 {
  "id": "sos-10",
  "section": "GK",
  "stem": "Who is the ex-officio Chairman of the Rajya Sabha?",
  "directions": "",
  "kind": "scorer",
  "why": "One fact: the Vice-President of India."
 },
 {
  "id": "sos-11",
  "section": "GK",
  "stem": "Match five committees with their chairpersons, their years and the laws that followed.",
  "directions": "",
  "kind": "time_trap",
  "why": "Fifteen facts for one mark. Unless you see two sure pairs at once, leave it."
 },
 {
  "id": "sos-12",
  "section": "GK",
  "stem": "In which city is the International Court of Justice?",
  "directions": "",
  "kind": "scorer",
  "why": "One fact: The Hague."
 },
 {
  "id": "sos-13",
  "section": "GK",
  "stem": "The Constitution of India came into force on:",
  "directions": "",
  "kind": "scorer",
  "why": "26 January 1950. A free mark."
 },
 {
  "id": "sos-14",
  "section": "GK",
  "stem": "Which of these six statements on the three amendments are correct: 1 and 4, 2, 3 and 5, or 1, 5 and 6?",
  "directions": "",
  "kind": "time_trap",
  "why": "You must judge six statements for one mark. Mark it and return."
 },
 {
  "id": "sos-15",
  "section": "GK",
  "stem": "How many fundamental duties does Article 51A list?",
  "directions": "",
  "kind": "scorer",
  "why": "One number: eleven."
 },
 {
  "id": "sos-16",
  "section": "GK",
  "stem": "Which amendment lowered the voting age to 18?",
  "directions": "",
  "kind": "scorer",
  "why": "One fact: the 61st Amendment."
 },
 {
  "id": "sos-17",
  "section": "Legal",
  "stem": "Rule: a minor's agreement is void. Facts: Raj, 16, signs an agreement to buy a car. Is it valid?",
  "directions": "",
  "kind": "scorer",
  "why": "One rule and one fact that matches it exactly."
 },
 {
  "id": "sos-18",
  "section": "Legal",
  "stem": "Four rules on the liability of an employer, an agent, a contractor and a borrower, and facts in which one man is all four in a single day. Who pays for each of three losses?",
  "directions": "",
  "kind": "time_trap",
  "why": "Four rules and three losses make twelve checks. Do it at the end."
 },
 {
  "id": "sos-19",
  "section": "Legal",
  "stem": "Rule: entry on land without permission is trespass, even without damage. Facts: Ali cuts across Ben's garden and harms nothing. Trespass?",
  "directions": "",
  "kind": "scorer",
  "why": "The rule has already answered the only doubt."
 },
 {
  "id": "sos-20",
  "section": "Legal",
  "stem": "Rule: silence is not acceptance. Facts: Tina does not reply to an offer. Is there a contract?",
  "directions": "",
  "kind": "scorer",
  "why": "A straight application. Take it."
 },
 {
  "id": "sos-21",
  "section": "Legal",
  "stem": "A principle with a proviso, an exception to the proviso and an explanation of the exception, followed by facts which turn on the date of a letter posted twice.",
  "directions": "",
  "kind": "time_trap",
  "why": "A rule nested four deep. Read it when the sure marks are safe."
 },
 {
  "id": "sos-22",
  "section": "Legal",
  "stem": "Rule: private defence ends when the danger ends. Facts: the attacker has run away and is then beaten. Is it defence?",
  "directions": "",
  "kind": "scorer",
  "why": "One condition, and the facts plainly fail it."
 },
 {
  "id": "sos-23",
  "section": "Legal",
  "stem": "Rule: theft needs an intention to take dishonestly. Facts: Meera picks up a bag which she honestly believes is hers. Theft?",
  "directions": "",
  "kind": "scorer",
  "why": "The missing intention is stated in the facts."
 },
 {
  "id": "sos-24",
  "section": "Legal",
  "stem": "Six persons sign, alter, witness and post a deed at different times. Which of the four contracts are binding, and on whom?",
  "directions": "",
  "kind": "time_trap",
  "why": "You would have to draw a timeline first. Not in the first round."
 },
 {
  "id": "sos-25",
  "section": "Logical",
  "stem": "All cats are animals. Tom is a cat. So Tom is:",
  "directions": "",
  "kind": "scorer",
  "why": "A one-line deduction."
 },
 {
  "id": "sos-26",
  "section": "Logical",
  "stem": "Eight people of four professions sit around a round table, some facing outwards, with nine clues. Who sits third to the left of the doctor?",
  "directions": "",
  "kind": "time_trap",
  "why": "A full arrangement for a single question. If five questions hang on it, it may be worth it. For one, skip."
 },
 {
  "id": "sos-27",
  "section": "Logical",
  "stem": "Find the odd one out: square, circle, triangle, sphere.",
  "directions": "",
  "kind": "scorer",
  "why": "Only one is a solid. Quick."
 },
 {
  "id": "sos-28",
  "section": "Logical",
  "stem": "If A is taller than B and B is taller than C, who is the shortest?",
  "directions": "",
  "kind": "scorer",
  "why": "A two-step order that you can hold in your head."
 },
 {
  "id": "sos-29",
  "section": "Logical",
  "stem": "In a code, each letter moves by its place in the word, vowels are reversed and the result is written backwards. Decode a word of nine letters.",
  "directions": "",
  "kind": "time_trap",
  "why": "Three operations on nine letters, and one slip ruins it."
 },
 {
  "id": "sos-30",
  "section": "Logical",
  "stem": "\"Everyone at the camp was fed. Ravi was at the camp.\" What follows?",
  "directions": "",
  "kind": "scorer",
  "why": "It says so directly: Ravi was fed."
 },
 {
  "id": "sos-31",
  "section": "Logical",
  "stem": "Five boxes, five colours, five weights and seven clues, two of which are of the form \"if not, then\". Which box is the heaviest?",
  "directions": "",
  "kind": "time_trap",
  "why": "A grid puzzle for one mark. Leave it for later."
 },
 {
  "id": "sos-32",
  "section": "Logical",
  "stem": "Which word completes the pair? Judge is to court as teacher is to:",
  "directions": "",
  "kind": "scorer",
  "why": "A familiar relation of person and place."
 },
 {
  "id": "sos-33",
  "section": "English",
  "stem": "Choose the word closest in meaning to \"brief\".",
  "directions": "",
  "kind": "scorer",
  "why": "Plain vocabulary. Three seconds."
 },
 {
  "id": "sos-34",
  "section": "English",
  "stem": "Which of these five long rearrangements of a passage of seven sentences keeps the author's argument intact?",
  "directions": "",
  "kind": "time_trap",
  "why": "You would have to read the passage five times."
 },
 {
  "id": "sos-35",
  "section": "English",
  "stem": "According to the passage, in which year did the author move to Delhi?",
  "directions": "",
  "kind": "scorer",
  "why": "A detail question. Scan for the year and take the mark."
 },
 {
  "id": "sos-36",
  "section": "English",
  "stem": "\"The tone of the passage is\": angry, humorous, neutral or sad.",
  "directions": "",
  "kind": "scorer",
  "why": "You have already read the passage, so the answer is ready."
 },
 {
  "id": "sos-37",
  "section": "English",
  "stem": "Which of four statements of 60 words each would the author accept only in part, and for which of two reasons?",
  "directions": "",
  "kind": "time_trap",
  "why": "A long and double question. Mark it for review."
 },
 {
  "id": "sos-38",
  "section": "English",
  "stem": "What does \"it\" refer to in the last sentence?",
  "directions": "",
  "kind": "scorer",
  "why": "Read one sentence back. A quick mark."
 },
 {
  "id": "sos-39",
  "section": "English",
  "stem": "The main idea of the passage is best expressed by:",
  "directions": "",
  "kind": "scorer",
  "why": "After reading the passage this is the first question to solve, since it needs no search."
 },
 {
  "id": "sos-40",
  "section": "English",
  "stem": "How many of the nine words in the list are used by the author in a sense other than the usual one?",
  "directions": "",
  "kind": "time_trap",
  "why": "Nine separate searches for one mark."
 }
];
export default BANK;
