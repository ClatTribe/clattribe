import { SHEETS } from "../air1/data";

export interface Topic {
  id: string;
  title: string;
  intro: string;
  /** The front of a flashcard, given the item's name. */
  ask: (term: string) => string;
  items: [term: string, text: string][];
}

const sheet = (title: string) => SHEETS.find((s) => s.title === title)!;
const constitution = sheet("Constitution");
const maxims = sheet("Legal maxims");

/** Background that does not change with the news. Maxims and articles are shared with the command centre's cheat sheets. */
export const TOPICS: Topic[] = [
  { id: "cases", title: "Landmark cases", intro: "The judgments that new ones keep going back to.", ask: (t) => `What did ${t} decide?`, items: [
    ["Kesavananda Bharati (1973)", "Parliament can amend the Constitution but cannot damage its basic structure."],
    ["Maneka Gandhi (1978)", "A procedure that takes away personal liberty must be fair, just and reasonable."],
    ["Minerva Mills (1980)", "Limited amending power is itself part of the basic structure."],
    ["Indra Sawhney (1992)", "OBC reservation upheld, with a 50% limit and the creamy layer left out."],
    ["S.R. Bommai (1994)", "Courts can review President's rule, and secularism is part of the basic structure."],
    ["Vishaka (1997)", "Guidelines against sexual harassment at work, which led to the 2013 Act."],
    ["Prakash Singh (2006)", "Police reforms, including how state police chiefs are chosen and a fixed term for them."],
    ["Shreya Singhal (2015)", "Section 66A of the IT Act struck down for violating free speech."],
    ["Shayara Bano (2017)", "Instant triple talaq struck down."],
    ["K.S. Puttaswamy (2017)", "Privacy is a fundamental right under Article 21."],
    ["Navtej Singh Johar (2018)", "Consensual same-sex relations between adults are no longer a crime."],
    ["Joseph Shine (2018)", "Adultery is no longer a crime."],
    ["Common Cause (2018)", "The right to die with dignity is part of Article 21."],
    ["Association for Democratic Reforms (2024)", "The electoral bonds scheme struck down for violating voters' right to information."],
  ]},
  { id: "articles", title: "Constitution", intro: constitution.intro, ask: (t) => `What does ${t} cover?`, items: constitution.items },
  { id: "amendments", title: "Amendments", intro: "What changed, and when.", ask: (t) => `What did the ${t} do?`, items: [
    ["1st Amendment (1951)", "Added the Ninth Schedule and new limits on free speech."],
    ["7th Amendment (1956)", "Reorganised the states, largely by language."],
    ["42nd Amendment (1976)", "Added “socialist”, “secular” and “integrity” to the Preamble, and the fundamental duties."],
    ["44th Amendment (1978)", "Took property out of the fundamental rights. It is now a legal right under Article 300A."],
    ["52nd Amendment (1985)", "Added the Tenth Schedule against defection."],
    ["61st Amendment (1988)", "Lowered the voting age from 21 to 18."],
    ["73rd and 74th Amendments (1992)", "Gave constitutional status to panchayats and municipalities."],
    ["86th Amendment (2002)", "Made education a fundamental right through Article 21A."],
    ["101st Amendment (2016)", "Brought in GST."],
    ["103rd Amendment (2019)", "Allowed up to 10% reservation for economically weaker sections."],
    ["106th Amendment (2023)", "Reserved one-third of Lok Sabha and state assembly seats for women."],
    ["107th Amendment (2026)", "Raised the maximum size of the Lok Sabha from 550 to 850."],
  ]},
  { id: "maxims", title: "Legal maxims", intro: maxims.intro, ask: (t) => `What does “${t}” mean?`, items: maxims.items },
  { id: "institutions", title: "Institutions", intro: "Which bodies the Constitution creates, and which it does not.", ask: (t) => `${t}: where does its authority come from?`, items: [
    ["Supreme Court", "Article 124 of the Constitution."],
    ["Election Commission", "Article 324. It runs elections to Parliament, state legislatures, and the offices of President and Vice-President."],
    ["Comptroller and Auditor General", "Article 148. The CAG audits government spending."],
    ["Attorney General", "Article 76. The government's chief legal adviser, appointed by the President."],
    ["Finance Commission", "Article 280. It advises how taxes are shared between the Union and the states."],
    ["UPSC", "Article 315. It recruits for the Union's civil services."],
    ["GST Council", "Article 279A. The Union Finance Minister chairs it."],
    ["National Human Rights Commission", "An Act of Parliament from 1993. It is not in the Constitution."],
    ["NITI Aayog", "A Cabinet resolution of 2015. It has no Act and no article, and replaced the Planning Commission."],
  ]},
  { id: "world", title: "World bodies", intro: "Where they sit and what they do.", ask: (t) => `${t}: where is it based, and what does it do?`, items: [
    ["United Nations", "New York. Founded in 1945, it has 193 member states."],
    ["International Court of Justice", "The Hague. Its 15 judges settle disputes between states."],
    ["International Criminal Court", "The Hague. It tries individuals for crimes such as genocide. India is not a member."],
    ["World Trade Organization", "Geneva. It sets trade rules and began in 1995."],
    ["World Health Organization", "Geneva. The UN's health agency."],
    ["International Monetary Fund", "Washington, D.C. It lends to countries with balance of payments trouble."],
    ["UNESCO", "Paris. It keeps the World Heritage List."],
    ["SAARC secretariat", "Kathmandu. A group of eight South Asian countries."],
    ["BIMSTEC secretariat", "Dhaka. It links seven countries around the Bay of Bengal."],
  ]},
];
