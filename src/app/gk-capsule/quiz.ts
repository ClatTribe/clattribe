/** Each question comes from a story in stories.ts, which holds its source. */
export interface QuizItem {
  story: string;
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
}

export const QUIZ: QuizItem[] = [
  { story: "24-hours", q: "Police pick up Ravi at 6 pm on Monday but record his arrest at 11 pm. Leaving out travel time, by when must he be before a magistrate?",
    options: ["11 pm on Tuesday", "6 pm on Tuesday", "Midnight on Tuesday", "6 pm on Wednesday"], answer: 1,
    why: "The 24 hours in Article 22(2) run from when he was actually held, whatever the arrest memo says." },
  { story: "delimitation", q: "Why did the 107th Amendment need the approval of state legislatures?",
    options: ["Every amendment needs it", "It was a money bill", "It changes how states are represented in Parliament", "The Rajya Sabha rejected it"], answer: 2,
    why: "Article 368(2) asks at least half the state legislatures to ratify changes of this kind." },
  { story: "keralam", q: "Parliament wants to rename a state, but the state's legislature objects. Can it go ahead?",
    options: ["Yes, by a simple majority", "Yes, but only by a two-thirds majority", "No, the state must agree", "Only after a referendum"], answer: 0,
    why: "Under Article 3 the state's views must be asked for, but they do not bind Parliament." },
  { story: "nbt", q: "What made the National Book Trust “State” under Article 12?",
    options: ["It was set up by the Constitution", "It publishes books for the public", "It earns a profit", "The government has deep and pervasive control over it"], answer: 3,
    why: "The Court looked at the government's control over its money, work and management." },
  { story: "harish-rana", q: "What is the law on euthanasia in India after the Harish Rana case?",
    options: ["Both active and passive are allowed", "Passive is allowed with safeguards, active is a crime", "Both are crimes", "Only active is allowed"], answer: 1,
    why: "Common Cause (2018) allowed treatment to be withdrawn with safeguards. The Court has now applied that to feeding through a tube." },
  { story: "sir", q: "A name is left off the voter roll after a Special Intensive Revision. What does that show?",
    options: ["The person is not on that roll, and nothing final about citizenship", "The person is not an Indian citizen", "The person must leave India", "The person can never vote again"], answer: 0,
    why: "The Court allowed only a limited check of citizenship for the purpose of the roll." },
  { story: "un-caretaker", q: "How is a UN Secretary-General appointed?",
    options: ["By the Security Council alone", "By a vote of all UN staff", "By the General Assembly, on the Security Council's recommendation", "By the International Court of Justice"], answer: 2,
    why: "That is Article 97 of the UN Charter." },
  { story: "high-seas", q: "Which waters does the High Seas Treaty mainly protect?",
    options: ["Rivers shared by two countries", "Waters within 12 nautical miles of the coast", "Ports and harbours", "Waters beyond any country's control"], answer: 3,
    why: "It covers areas outside national jurisdiction. An exclusive economic zone runs to 200 nautical miles." },
  { story: "dgp", q: "From whose panel does a state choose its Director General of Police?",
    options: ["The Union Home Ministry", "The UPSC", "The state High Court", "The Governor"], answer: 1,
    why: "That is the process set in Prakash Singh v. Union of India (2006)." },
  { story: "repo", q: "Inflation is 5.3%. Is that inside the RBI's target band?",
    options: ["No, the band ends at 4%", "No, the band ends at 5%", "Yes, the band runs from 2% to 6%", "Yes, there is no upper limit"], answer: 2,
    why: "The target is 4%, give or take 2 points." },
  { story: "privilege", q: "Which article gives state legislatures their privileges?",
    options: ["Article 194", "Article 105", "Article 19", "Article 356"], answer: 0,
    why: "Article 105 does the same for Parliament." },
  { story: "india-us", q: "Can Parliament make a law on a State List subject to carry out a treaty?",
    options: ["Never", "Only if every state agrees", "Only during an emergency", "Yes, under Article 253"], answer: 3,
    why: "Article 253 lets Parliament legislate for the whole country to carry out a treaty." },
  { story: "ramsar", q: "What does a Ramsar listing protect?",
    options: ["Tiger reserves", "Wetlands", "Historic monuments", "Coral reefs only"], answer: 1,
    why: "The convention was signed in Ramsar, Iran, in 1971. India now has 103 sites." },
  { story: "nobel", q: "In which city is the Nobel Peace Prize awarded?",
    options: ["Oslo", "Stockholm", "Geneva", "The Hague"], answer: 0,
    why: "A Norwegian committee awards it. The other Nobel prizes are awarded in Stockholm." },
  { story: "open-merit", q: "An OBC candidate scores above the general cut-off. How are they counted?",
    options: ["Always in the OBC quota", "Not at all until the quota is full", "In the open category, on merit", "In whichever list the employer prefers"], answer: 2,
    why: "Unreserved posts are open to everyone, so merit decides." },
];
