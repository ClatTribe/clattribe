// Every exam fact shown in the command centre lives in this file.
// When something changes, update the row, its source and DATA_CHECKED.

export const DATA_CHECKED = "2026-12-27";

export const CLAT_2028_EXPECTED = "2027-12-05"; // Expected by coaching sites; not yet notified by the Consortium.

export type Category = "General" | "OBC" | "EWS" | "SC" | "ST";
export const CATEGORIES: Category[] = ["General", "OBC", "EWS", "SC", "ST"];

export interface Seat {
  id: string;
  nlu: string;
  course: string;
  city: string;
  state: string;
  /** Closing All India Rank, CLAT 2026 provisional 5th list. null = no all-India list in that category. undefined = not sourced. */
  closing: Record<"General", number> & Partial<Record<Exclude<Category, "General">, number | null>>;
  /** UG seats across the university (CLAT 2027 matrix). */
  seats: number | null;
  /** First-year fee, lakh rupees, approximate. */
  fee: number | null;
}

const all = (OBC: number | null, EWS: number | null, SC: number | null, ST: number | null) => ({ OBC, EWS, SC, ST });
const none = all(null, null, null, null);

export const SEATS: Seat[] = [
  { id: "nlsiu", nlu: "NLSIU", course: "BA LLB", city: "Bengaluru", state: "Karnataka", closing: { General: 120, ...all(1177, 740, 3142, 5227) }, seats: 310, fee: 5.38 },
  { id: "nalsar", nlu: "NALSAR", course: "BA LLB", city: "Hyderabad", state: "Telangana", closing: { General: 168, ...all(915, 713, 3370, 5810) }, seats: 135, fee: 3.02 },
  { id: "wbnujs", nlu: "WBNUJS", course: "BA / BSc LLB", city: "Kolkata", state: "West Bengal", closing: { General: 343, ...all(null, null, 3833, 8937) }, seats: 145, fee: 3.52 },
  { id: "nluj-ba", nlu: "NLU Jodhpur", course: "BA LLB", city: "Jodhpur", state: "Rajasthan", closing: { General: 364, ...all(1427, 942, 4281, 6941) }, seats: 180, fee: 3.36 },
  { id: "gnlu", nlu: "GNLU", course: "BA LLB", city: "Gandhinagar", state: "Gujarat", closing: { General: 398, ...all(1952, 1261, 5446, 8797) }, seats: 176, fee: 2.72 },
  { id: "nluj-bba", nlu: "NLU Jodhpur", course: "BBA LLB", city: "Jodhpur", state: "Rajasthan", closing: { General: 406, ...all(1657, 1167, 5541, 9220) }, seats: 180, fee: 3.36 },
  { id: "nliu", nlu: "NLIU", course: "BA LLB", city: "Bhopal", state: "Madhya Pradesh", closing: { General: 459, ...all(1979, 1380, 5986, 10159) }, seats: 171, fee: 3.31 },
  { id: "mnlum", nlu: "MNLU Mumbai", course: "BA LLB", city: "Mumbai", state: "Maharashtra", closing: { General: 501, ...none }, seats: 100, fee: 2.6 },
  { id: "rmlnlu", nlu: "RMLNLU", course: "BA LLB", city: "Lucknow", state: "Uttar Pradesh", closing: { General: 799, ...none }, seats: 169, fee: 2.05 },
  { id: "hnlu", nlu: "HNLU", course: "BA LLB", city: "Raipur", state: "Chhattisgarh", closing: { General: 806, ...all(2165, null, 7216, 11738) }, seats: 170, fee: 2.35 },
  { id: "nluo-ba", nlu: "NLU Odisha", course: "BA LLB", city: "Cuttack", state: "Odisha", closing: { General: 848, ...all(null, null, 9292, 17359) }, seats: 159, fee: 2.98 },
  { id: "nluo-bba", nlu: "NLU Odisha", course: "BBA LLB", city: "Cuttack", state: "Odisha", closing: { General: 892, ...all(null, null, 10619, 20828) }, seats: 159, fee: 2.98 },
  { id: "rgnul", nlu: "RGNUL", course: "BA LLB", city: "Patiala", state: "Punjab", closing: { General: 1141, ...all(null, null, 10156, 14067) }, seats: 174, fee: 2.98 },
  { id: "nuals", nlu: "NUALS", course: "BA LLB", city: "Kochi", state: "Kerala", closing: { General: 1158, ...none }, seats: 70, fee: 2.66 },
  { id: "cnlu-ba", nlu: "CNLU", course: "BA LLB", city: "Patna", state: "Bihar", closing: { General: 1235, ...none }, seats: 138, fee: 3.33 },
  { id: "cnlu-bba", nlu: "CNLU", course: "BBA LLB", city: "Patna", state: "Bihar", closing: { General: 1368, ...none }, seats: 138, fee: 3.33 },
  { id: "dsnlu", nlu: "DSNLU", course: "BA LLB", city: "Visakhapatnam", state: "Andhra Pradesh", closing: { General: 1400, ...all(2731, 2478, 11482, 16344) }, seats: 120, fee: 4.4 },
  { id: "mnlun-ba", nlu: "MNLU Nagpur", course: "BA LLB", city: "Nagpur", state: "Maharashtra", closing: { General: 1406, ...none }, seats: 180, fee: 3.85 },
  { id: "nusrl-ba", nlu: "NUSRL", course: "BA LLB", city: "Ranchi", state: "Jharkhand", closing: { General: 1440, ...all(2829, 2459, 11301, 18632) }, seats: 201, fee: 3.54 },
  { id: "mnlun-bba", nlu: "MNLU Nagpur", course: "BBA LLB", city: "Nagpur", state: "Maharashtra", closing: { General: 1491, ...none }, seats: 180, fee: 3.85 },
  { id: "gnlus", nlu: "GNLU Silvassa", course: "BA LLB", city: "Silvassa", state: "Dadra and Nagar Haveli", closing: { General: 1513 }, seats: 66, fee: 2.72 },
  { id: "nusrl-bba", nlu: "NUSRL", course: "BBA LLB", city: "Ranchi", state: "Jharkhand", closing: { General: 1543, ...all(2963, 2217, 11863, 22575) }, seats: 201, fee: 3.54 },
  { id: "tnnlu-ba", nlu: "TNNLU", course: "BA LLB", city: "Tiruchirappalli", state: "Tamil Nadu", closing: { General: 1552, ...all(3252, null, 12433, null) }, seats: 114, fee: 2.99 },
  { id: "tnnlu-bcom", nlu: "TNNLU", course: "BCom LLB", city: "Tiruchirappalli", state: "Tamil Nadu", closing: { General: 1734, ...all(3889, null, 13393, 19158) }, seats: 114, fee: 2.99 },
  { id: "dbranlu", nlu: "DBRANLU", course: "BA LLB", city: "Sonipat", state: "Haryana", closing: { General: 1810, ...all(3780, 2717, 13130, 20400) }, seats: 120, fee: 2.36 },
  { id: "mnlua-ba", nlu: "MNLU Sambhajinagar", course: "BA LLB", city: "Chhatrapati Sambhajinagar", state: "Maharashtra", closing: { General: 1820, ...none }, seats: 120, fee: 3.44 },
  { id: "dnlu", nlu: "DNLU", course: "BA LLB", city: "Jabalpur", state: "Madhya Pradesh", closing: { General: 2045 }, seats: 134, fee: 3.68 },
  { id: "nluja", nlu: "NLUJA", course: "BA LLB", city: "Guwahati", state: "Assam", closing: { General: 2049, ...all(3865, 3078, 12828, 21460) }, seats: 144, fee: 2.57 },
  { id: "mnlua-bba", nlu: "MNLU Sambhajinagar", course: "BBA LLB", city: "Chhatrapati Sambhajinagar", state: "Maharashtra", closing: { General: 2058, ...none }, seats: 120, fee: 3.44 },
  { id: "hpnlu-ba", nlu: "HPNLU", course: "BA LLB", city: "Shimla", state: "Himachal Pradesh", closing: { General: 2108, ...all(null, 3188, 12661, 22118) }, seats: 198, fee: 3.29 },
  { id: "rpnlu", nlu: "RPNLU", course: "BA LLB", city: "Prayagraj", state: "Uttar Pradesh", closing: { General: 2268 }, seats: 60, fee: 3.2 },
  { id: "hpnlu-bba", nlu: "HPNLU", course: "BBA LLB", city: "Shimla", state: "Himachal Pradesh", closing: { General: 2275, ...all(null, 3271, 13896, 23985) }, seats: 198, fee: 3.29 },
  { id: "nlut", nlu: "NLU Tripura", course: "BA LLB", city: "Agartala", state: "Tripura", closing: { General: 2410, ...none }, seats: 60, fee: 2.6 },
  { id: "iiuler-ba", nlu: "IIULER", course: "BA LLB", city: "Goa", state: "Goa", closing: { General: 2671, ...all(4788, 3512, 15315, 25555) }, seats: null, fee: 10.97 },
  { id: "iiuler-bba", nlu: "IIULER", course: "BBA LLB", city: "Goa", state: "Goa", closing: { General: 2802, ...all(5170, 3873, 15773, 28638) }, seats: null, fee: 10.97 },
];

/** CLAT 2027 marks against rank, from student scorecards reported to Careers360. Ranges use their midpoint. */
export const MARKS_TO_RANK: [number, number][] = [
  [110, 270], [109.75, 283], [108.25, 650], [105, 2725], [100, 8225], [95, 14500], [91, 19000], [83, 29000],
];

export const SECTIONS = [
  { id: "english", name: "English language", questions: 24 },
  { id: "gk", name: "Current affairs and GK", questions: 28 },
  { id: "legal", name: "Legal reasoning", questions: 30 },
  { id: "logical", name: "Logical reasoning", questions: 26 },
  { id: "quant", name: "Quantitative techniques", questions: 12 },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

export interface FormRow {
  id: string;
  title: string;
  colleges: string;
  /** What the student has to do, or what will happen. */
  action: string;
  opens?: string;
  deadline?: string;
  deadlineTime?: string;
  nextEvent?: { label: string; date: string };
  fixed?: "hold" | "soon" | "closed";
  tentative?: boolean;
  detail: string;
  url: string;
}

export const FORMS: FormRow[] = [
  { id: "clat27", title: "CLAT 2027 counselling", colleges: "National Law Universities", action: "Wait for the revised schedule", fixed: "hold", nextEvent: { label: "Next Delhi High Court hearing", date: "2027-01-07" }, detail: "The Consortium told the Delhi High Court on 21 Dec 2026 that it will not proceed until the answer key dispute is decided. If you already registered and paid, reports say you do not need to do it again.", url: "https://consortiumofnlus.ac.in/" },
  { id: "ailet27", title: "AILET 2027 counselling", colleges: "NLU Delhi", action: "Register for counselling", opens: "2026-12-18", deadline: "2026-12-28", deadlineTime: "11:00 AM", nextEvent: { label: "First merit list", date: "2027-01-08" }, detail: "Only for students who took AILET on 13 Dec 2026. Registration fee ₹30,000 (General) or ₹20,000 (SC, ST, OBC, EWS, PwD).", url: "https://nationallawuniversitydelhi.in/" },
  { id: "bits", title: "BITS Law School 2027", colleges: "BITS Law School, Mumbai", action: "Apply", opens: "2026-09-14", deadline: "2027-01-05", detail: "Takes its own test or your CLAT, AILET, SLAT, LNAT or MH CET Law score. Application fee ₹1,000.", url: "https://www.bitslawschool.edu.in/apply" },
  { id: "slat27", title: "SLAT 2027 result", colleges: "Symbiosis Law Schools: Pune, Noida, Hyderabad, Nagpur", action: "Check your scorecard", fixed: "closed", nextEvent: { label: "Result", date: "2027-01-12" }, detail: "Applications closed on 4 Dec 2026. If you sat both tests, the better score counts.", url: "https://www.slat-test.org/" },
  { id: "nlat1", title: "NLAT 2027, phase 1", colleges: "NMIMS School of Law campuses", action: "Apply", opens: "2026-11-30", deadline: "2027-02-15", nextEvent: { label: "First test date", date: "2027-03-06" }, detail: "150 questions in 120 minutes, no negative marking. Tests on 6, 22 and 26 March. ₹2,000 per attempt.", url: "https://nlat.nmims.edu/" },
  { id: "nlat2", title: "NLAT 2027, phase 2", colleges: "NMIMS School of Law campuses", action: "Apply", opens: "2027-02-16", deadline: "2027-03-30", nextEvent: { label: "First test date", date: "2027-04-09" }, detail: "Tests on 9, 11 and 14 April and 9, 15 and 17 May.", url: "https://nlat.nmims.edu/" },
  { id: "christ", title: "Christ University, April session", colleges: "BA LLB and BBA LLB", action: "Apply", deadline: "2027-03-24", deadlineTime: "5:00 PM", nextEvent: { label: "Selection process", date: "2027-04-05" }, tentative: true, detail: "Needs at least 50% in Class 12. Dates come from an admissions site, so confirm them with the university.", url: "https://espro.christuniversity.in/Application/" },
  { id: "mhcet", title: "MH CET Law 2027 (5-year)", colleges: "GLC Mumbai, ILS Pune and other Maharashtra colleges", action: "Get ready to apply in January", fixed: "soon", nextEvent: { label: "First attempt", date: "2027-03-28" }, tentative: true, detail: "Two attempts this year: 28 and 29 March, and an optional one on 24 May. The better percentile counts. The CET Cell calls this schedule tentative.", url: "https://cetcell.mahacet.org/" },
  { id: "lnat", title: "LNAT 2027", colleges: "Jindal Global Law School", action: "Book a test slot", deadline: "2027-05-31", tentative: true, detail: "You choose your own slot between January and May 2027. The exact closing day in May is not confirmed.", url: "https://lnat.ac.uk/" },
  { id: "clat28", title: "CLAT 2028", colleges: "National Law Universities", action: "Start preparing", fixed: "soon", nextEvent: { label: "Expected exam day", date: CLAT_2028_EXPECTED }, tentative: true, detail: "Not notified yet. Going by past years, forms should open around August 2027 and close around 31 October.", url: "https://consortiumofnlus.ac.in/" },
];

export interface EligibilityRule {
  exam: string;
  colleges: string;
  min: Record<Category, number>;
  note: string;
}
const flat = (General: number, OBC: number, reserved: number) => ({ General, OBC, EWS: General, SC: reserved, ST: reserved });

export const ELIGIBILITY: EligibilityRule[] = [
  { exam: "CLAT", colleges: "National Law Universities", min: flat(45, 45, 40), note: "No upper age limit" },
  { exam: "AILET", colleges: "NLU Delhi", min: flat(45, 45, 40), note: "Separate exam from CLAT" },
  { exam: "SLAT", colleges: "Symbiosis Law Schools", min: flat(45, 45, 40), note: "No upper age limit" },
  { exam: "MH CET Law (5-year)", colleges: "Maharashtra law colleges", min: flat(45, 42, 40), note: "Category relaxations are for Maharashtra candidates" },
  { exam: "NLAT", colleges: "NMIMS School of Law", min: flat(50, 50, 50), note: "No category relaxation listed" },
  { exam: "BITS Law", colleges: "BITS Law School, Mumbai", min: flat(45, 45, 45), note: "No age limit" },
  { exam: "Christ University", colleges: "Christ law programmes", min: flat(50, 50, 50), note: "No category relaxation listed" },
];

export const PAPERS = [
  { year: 2026, held: "December 2025", pages: 39, mb: 2.7, questions: 120 },
  { year: 2025, held: "December 2024", pages: 27, mb: 19.5, questions: 120 },
  { year: 2024, held: "December 2023", pages: 33, mb: 22.2, questions: 120 },
  { year: 2023, held: "December 2022", pages: 39, mb: 39.9, questions: 150 },
  { year: 2022, held: "June 2022", pages: 32, mb: 26.4, questions: 150 },
  { year: 2021, held: "July 2021", pages: 32, mb: 3.2, questions: 150 },
];

export const SHEETS: { title: string; intro: string; items: [term: string, text: string][] }[] = [
  { title: "Legal maxims", intro: "They turn up inside legal reasoning passages. Know the idea, not the Latin.", items: [
    ["Actus non facit reum nisi mens sit rea", "An act is not a crime without a guilty mind."],
    ["Audi alteram partem", "Hear the other side before deciding."],
    ["Nemo judex in causa sua", "No one should be a judge in their own case."],
    ["Volenti non fit injuria", "If you agreed to the risk, you cannot claim for the harm."],
    ["Ignorantia juris non excusat", "Not knowing the law is no excuse."],
    ["Res ipsa loquitur", "The thing speaks for itself: negligence is obvious from the facts."],
    ["Damnum sine injuria", "Real loss, but no legal right was broken. No claim."],
    ["Injuria sine damno", "A legal right was broken, even without loss. A claim stands."],
    ["Caveat emptor", "Let the buyer beware."],
    ["Respondeat superior", "An employer answers for an employee's wrongs at work."],
  ]},
  { title: "Constitution", intro: "The articles most worth knowing cold.", items: [
    ["Article 14", "Equality before the law and equal protection of the laws."],
    ["Article 15", "No discrimination on religion, race, caste, sex or place of birth."],
    ["Article 19", "Six freedoms for citizens, including speech, assembly and movement."],
    ["Article 20", "Protection in criminal cases: no retrospective punishment, double jeopardy or forced self-incrimination."],
    ["Article 21", "Protection of life and personal liberty."],
    ["Article 21A", "Free and compulsory education from age 6 to 14."],
    ["Article 32", "Go straight to the Supreme Court to enforce fundamental rights."],
    ["Article 226", "High Courts can issue writs, for more than fundamental rights."],
    ["Article 368", "How Parliament amends the Constitution."],
    ["Article 356", "President's rule when a state's constitutional machinery fails."],
  ]},
  { title: "Quant shortcuts", intro: "Class 10 maths, done quickly.", items: [
    ["Percentage swap", "x% of y equals y% of x. So 16% of 25 is 25% of 16, which is 4."],
    ["Successive change", "Up a% then b% gives a + b + ab/100."],
    ["Up then down by x%", "Always a loss of x²/100 percent."],
    ["Fractions to know", "1/6 is 16.67%, 1/7 is 14.29%, 1/8 is 12.5%, 1/9 is 11.11%."],
    ["Average speed, equal distances", "2ab / (a + b), not the simple average."],
    ["Ratio to share", "Split 720 in 4 : 5 by dividing by 9, giving 320 and 400."],
    ["Two workers together", "Days taken: ab / (a + b)."],
    ["Profit on selling price", "Convert to cost first: a 20% margin on price is 25% on cost."],
  ]},
  { title: "Reasoning questions", intro: "Spot the question type, then use its test.", items: [
    ["Assumption", "Negate the option. If the argument collapses, that is the assumption."],
    ["Strengthen", "Pick the option that closes the gap between evidence and conclusion."],
    ["Weaken", "Pick the option that offers another cause or breaks the link."],
    ["Inference", "It must be true from the passage alone. Drop anything that is only likely."],
    ["Main point", "Ask what every paragraph is working to support."],
    ["Principle to facts", "Apply the rule as written, even when you know the real law differs."],
    ["Paradox", "Look for the fact that lets both statements be true."],
    ["Tone", "Judge from adjectives and verbs, not the topic."],
  ]},
  { title: "Reading passages", intro: "CLAT tests what the author meant, not what you already know.", items: [
    ["Read the questions first", "Thirty seconds on them tells you what to look for."],
    ["First sentences", "The opening line of a paragraph usually tells you what it is about."],
    ["Turning words", "However, nevertheless, on the contrary. The author's real point often follows."],
    ["Fact or opinion", "Mark which claims are the author's own view. Questions often ask."],
    ["Inference", "One small step beyond the text. The dull, safe option is often right."],
    ["Always, never, all", "Be suspicious of extreme options unless the passage is just as strong."],
    ["Title", "It has to fit the whole passage. One that fits a single paragraph is wrong."],
    ["Almost correct", "An option that is wrong in one word is wrong. Read all of it."],
    ["Copied words", "An option using the passage's own words can still twist its meaning."],
    ["Stuck for 90 seconds", "Mark it, move on, and come back."],
  ]},
  { title: "Legal reasoning", intro: "The rule in the passage is the law for that question.", items: [
    ["Rule first", "Find each condition in the rule, then check the facts against it one by one."],
    ["All or nothing", "If one condition fails, the rule does not apply."],
    ["Exceptions", "If the passage gives an exception, expect a question on it."],
    ["Negligence", "Duty, breach, causation and damage. All four are needed."],
    ["Strict liability", "Something dangerous escaped and did harm. Fault does not matter."],
    ["Vicarious liability", "An employer answers only for acts in the course of employment."],
    ["Valid contract", "Offer, acceptance, consideration, free consent and a lawful object."],
    ["Void or voidable", "Force or fraud makes a contract voidable, so the wronged side can choose to end it."],
    ["Counter-offer", "It ends the original offer."],
    ["Theft or robbery", "Robbery is theft with force, or the threat of it."],
  ]},
  { title: "Vocabulary", intro: "Words that turn up in legal and opinion writing.", items: [
    ["Abrogate", "To repeal or abolish a law, right or agreement."],
    ["Acquiesce", "To accept something without protest, though unwillingly."],
    ["Adjudicate", "To make a formal decision on a dispute."],
    ["Capricious", "Changing suddenly, with no good reason."],
    ["Caveat", "A warning, or a condition attached to something."],
    ["Clemency", "Mercy shown by someone in authority."],
    ["Construe", "To interpret words in a particular way."],
    ["Culpable", "Deserving blame."],
    ["De facto", "In reality, whether or not it is officially so."],
    ["Dichotomy", "A sharp division between two opposed things."],
    ["Egregious", "Shockingly bad."],
    ["Empirical", "Based on observation or evidence, not theory."],
  ]},
];

export const FAQS: [string, string][] = [
  ["Is CLAT 2027 counselling cancelled?", "No, it is on hold. The Consortium told the Delhi High Court on 21 December 2026 that it will not go ahead until the answer key dispute is decided. The next reported hearing is on 7 January 2027, and a revised schedule will follow."],
  ["When is CLAT 2028?", "It has not been announced. Coaching sites expect Sunday 5 December 2027, because recent papers have been held on the first Sunday of December. Treat it as a planning date."],
  ["What is the CLAT UG pattern?", "120 passage-based questions in 120 minutes, with 1 mark for a right answer and 0.25 taken off for a wrong one. An expert committee has suggested moving to three sections without a separate GK section. The Consortium has not adopted that."],
  ["Is there negative marking for questions I skip?", "No. Only wrong answers cost you 0.25 marks. If you can rule out one option, a guess has a positive expected score."],
  ["What rank do I need for a National Law University?", "In the General category, the CLAT 2026 fifth list closed at about 120 for NLSIU Bengaluru and about 2,410 for NLU Tripura. Other categories and home-state seats close at different ranks."],
  ["Does NLU Delhi accept CLAT?", "No. NLU Delhi has its own exam, AILET, with 110 merit seats for BA LLB plus 10 supernumerary seats in 2027."],
  ["Can I apply while I am in Class 12?", "Yes. You can take CLAT in Class 12 and show your passing marks at admission. You need 45%, or 40% if you are SC or ST."],
  ["Is there an age limit for CLAT?", "There is no upper age limit for CLAT UG."],
  ["I missed CLAT. What is still open?", "BITS Law School, NMIMS (NLAT), Christ University, Jindal (LNAT) and MH CET Law all have dates ahead. See Dates."],
];

export const SOURCES: { fact: string; name: string; url: string }[] = [
  { fact: "CLAT 2026 fifth list closing ranks by category", name: "ProCounsel, citing the Consortium's allotment lists", url: "https://procounsel.co.in/clat-cutoff/" },
  { fact: "General closing ranks cross-check; GNLU Silvassa, DNLU and RPNLU", name: "Surya Law Academy", url: "https://suryalawacademy.co.in/blog/clat-cutoff/" },
  { fact: "UG seats in the CLAT 2027 matrix", name: "Careers360", url: "https://law.careers360.com/articles/clat-2027-nlu-list" },
  { fact: "First-year fees", name: "Law Prep Tutorial", url: "https://www.lawpreptutorial.com/blog/national-law-universities/fees/" },
  { fact: "CLAT 2027 marks and ranks reported by students", name: "Careers360", url: "https://law.careers360.com/articles/clat-2027-result-link-live-consortium-of-nlus-result-ug-and-pg-scorecard-final-answer-key-expected-cut-off-toppers" },
  { fact: "CLAT 2027 counselling on hold", name: "LawBeat", url: "https://lawbeat.in/top-stories/clat-ug-2027-consortium-of-nlus-to-move-supreme-court-for-consolidated-hearing-of-answer-key-challenges-counselling-on-hold-1663417" },
  { fact: "Next hearing date", name: "Careers360", url: "https://law.careers360.com/articles/clat-ug-2027-counselling-on-hold" },
  { fact: "AILET 2027 counselling dates and seats", name: "Admittance Edutech", url: "https://admittanceedutech.in/ailet-2027-counselling/" },
  { fact: "SLAT 2027 result date", name: "Careers360", url: "https://law.careers360.com/articles/slat-2027" },
  { fact: "NLAT 2027 dates and pattern", name: "LawEntrance", url: "https://www.lawentrance.com/nlat/" },
  { fact: "BITS Law School 2027", name: "Careers360", url: "https://law.careers360.com/articles/bits-law-admission-test" },
  { fact: "MH CET Law 2027 attempts", name: "Careers360", url: "https://law.careers360.com/articles/maha-cet-2027-two-attempts-announced-for-11-courses-llb-in-march-and-may" },
  { fact: "Christ University April session", name: "CaderaEdu", url: "https://caderaedu.com/article/admissions/clat-2027-backup-law-admissions" },
  { fact: "Minimum marks and LNAT window", name: "LawEntrance", url: "https://www.lawentrance.com/exams-colleges/" },
  { fact: "CLAT 2028 expected date and pattern proposals", name: "LawEntrance", url: "https://www.lawentrance.com/clat-2028/" },
];
