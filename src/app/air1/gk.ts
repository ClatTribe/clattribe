/**
 * The GK capsule: news CLAT could build a passage on, with the law or background behind each item.
 * Every item was checked against the linked report on 27 Dec 2026. Add new months at the top.
 */
export const GK_CHECKED = "2026-12-27";

export const GK_MONTHS = [
  ["2026-12", "December"],
  ["2026-11", "November"],
  ["2026-10", "October"],
  ["earlier", "Earlier in 2026"],
] as const;
export type GkMonth = (typeof GK_MONTHS)[number][0];

export interface GkItem {
  id: string;
  month: GkMonth;
  date: string;
  topic: "Courts" | "Constitution" | "Parliament" | "World" | "Economy" | "Environment" | "Science" | "Sport" | "Awards" | "Security";
  /** In the ten-minute version. */
  must?: true;
  title: string;
  what: string;
  /** The static knowledge a question would really test. */
  behind: string;
  q: string;
  a: string;
  source: [name: string, url: string];
}

export const GK: GkItem[] = [
  {
    id: "gst-bills", month: "2026-12", date: "2026-12-24", topic: "Parliament",
    title: "Lok Sabha passes three GST amendment bills",
    what: "The bills remove tax officers' power to arrest under GST and raise the threshold for prosecution from ₹1 crore to ₹5 crore. The general penalty falls from ₹25,000 to ₹10,000. The Rajya Sabha had still to take them up when we checked.",
    behind: "GST came in through the 101st Amendment in 2016. Article 246A lets both Parliament and the states make GST laws, and Article 279A sets up the GST Council.",
    q: "Which article sets up the GST Council?",
    a: "Article 279A, added by the 101st Amendment.",
    source: ["Free Press Journal", "https://www.freepressjournal.in/business/lok-sabha-approves-3-gst-amendment-bills-to-scrap-arrest-powers-of-tax-officials-raise-prosecution-threshold-to-5-crore-video"],
  },
  {
    id: "un-caretaker", month: "2026-12", date: "2026-12-23", topic: "World", must: true,
    title: "Catherine Pollard will lead the UN as caretaker",
    what: "The General Assembly appointed Catherine Pollard of Guyana as Caretaker Secretary-General from 1 January to 28 February 2027. António Guterres's second term ends on 31 December and his successor has not been chosen. She is the first woman to lead the UN.",
    behind: "Under Article 97 of the UN Charter, the General Assembly appoints the Secretary-General on the recommendation of the Security Council. Any of the five permanent members can block a name with a veto.",
    q: "Who appoints the UN Secretary-General, and on whose recommendation?",
    a: "The General Assembly, on the recommendation of the Security Council (Article 97 of the UN Charter).",
    source: ["UN News", "https://news.un.org/en/story/2026/12/1169065"],
  },
  {
    id: "anti-doping", month: "2026-12", date: "2026-12-23", topic: "Parliament",
    title: "Rajya Sabha passes the anti-doping bill",
    what: "The National Anti-Doping (Amendment) Bill, 2026 makes it a crime to traffic or sell banned substances for doping in sport. The penalty is up to five years in prison, or ten if the athlete is under 18. The Lok Sabha had still to pass it when we checked.",
    behind: "A bill becomes law once both Houses pass it and the President assents under Article 111. The anti-doping law it amends dates from 2022.",
    q: "Under which article does the President assent to a bill?",
    a: "Article 111.",
    source: ["News On AIR", "https://newsonair.gov.in/rs-passes-bill-to-align-penal-provisions-for-doping-with-revised-world-anti-doping-code/"],
  },
  {
    id: "india-us", month: "2026-12", date: "2026-12-14", topic: "World",
    title: "India and the US sign an interim trade deal",
    what: "It was signed at the G20 summit in Doral, Florida. India is to buy about $500 billion of US goods over five years, and Indian products get easier access to the US. It starts only after the final text is signed and India finishes its own legal steps.",
    behind: "The Union government makes treaties. Under Article 253, Parliament can pass a law for the whole country to carry out a treaty, even on a subject in the State List.",
    q: "Which article lets Parliament make laws to carry out a treaty?",
    a: "Article 253.",
    source: ["Al Jazeera", "https://www.aljazeera.com/economy/2026/12/14/us-and-india-announce-trade-deal-at-g20-summit"],
  },
  {
    id: "delimitation", month: "2026-12", date: "2026-12-12", topic: "Constitution", must: true,
    title: "Lok Sabha can now grow to 850 seats",
    what: "The Constitution (107th Amendment) Act, 2026 raises the maximum size of the Lok Sabha from 550 to 850 and of a state assembly from 500 to 650. One-third of seats will be reserved for women once constituencies have been redrawn. It went through Parliament as the 132nd Amendment Bill.",
    behind: "Article 368 needs a special majority in each House: more than half of all members, and two-thirds of those present and voting. Changes to how states are represented in Parliament also need at least half the state legislatures to agree. That is 14 of 28.",
    q: "Why did state assemblies have to approve this amendment?",
    a: "It changes the representation of states in Parliament, so Article 368(2) needs at least half the state legislatures to ratify it.",
    source: ["LiveLaw", "https://www.livelaw.in/top-stories/president-gives-assent-to-constitution-107th-amendment-delimitation-acts-562316"],
  },
  {
    id: "chess", month: "2026-12", date: "2026-12-10", topic: "Sport",
    title: "Javokhir Sindarov takes the world chess title from Gukesh",
    what: "The 21-year-old from Uzbekistan beat India's D. Gukesh 7.5 to 5.5 in Geneva, with one game to spare.",
    behind: "Gukesh had won the title in December 2024 at 18, the youngest undisputed champion ever. Viswanathan Anand was India's first world champion.",
    q: "Who did Sindarov beat to become world champion, and where?",
    a: "D. Gukesh of India, in Geneva, Switzerland.",
    source: ["Chess.com", "https://www.chess.com/news/view/2026-fide-world-chess-championship-game-13"],
  },
  {
    id: "ec-law", month: "2026-12", date: "2026-12-08", topic: "Courts",
    title: "Five judges take up the Election Commissioners law",
    what: "A Constitution Bench began on the challenge to the 2023 law on how the Chief Election Commissioner and Election Commissioners are chosen. It turned down requests over a conflict of interest and listed the main case for January 2027.",
    behind: "In Anoop Baranwal (2023) the Court put the Chief Justice on the selection panel until Parliament made a law. The 2023 Act replaced the Chief Justice with a Union minister. Article 145(3) needs at least five judges for a major question on the Constitution.",
    q: "What is the minimum size of a Constitution Bench?",
    a: "Five judges, under Article 145(3).",
    source: ["The Bar Bulletin", "https://thebarbulletin.com/supreme-court-five-judge-bench-conflict-of-interest-election-commissioners-act/"],
  },
  {
    id: "high-seas", month: "2026-12", date: "2026-12-04", topic: "Environment", must: true,
    title: "India ratifies the High Seas Treaty",
    what: "India gave its ratification to the UN on 4 December, and the treaty binds India from 3 January 2027. It came into force for its first members on 17 January 2026. Its first conference opens in New York on 11 January 2027.",
    behind: "The treaty protects marine life in waters beyond any country's control. A coastal state's exclusive economic zone runs to 200 nautical miles under the 1982 UN Convention on the Law of the Sea.",
    q: "How far does a country's exclusive economic zone extend?",
    a: "Up to 200 nautical miles from its coast.",
    source: ["Oceanographic", "https://oceanographicmagazine.com/news/india-ratifies-high-seas-treaty-weeks-before-first-global-meeting/"],
  },
  {
    id: "repo", month: "2026-12", date: "2026-12-04", topic: "Economy",
    title: "RBI raises the repo rate to 6%",
    what: "The Monetary Policy Committee voted unanimously for a rise of half a percentage point, from 5.5%. It now expects inflation of 5.3% and growth of 7.5% for 2026-27.",
    behind: "The repo rate is what the RBI charges banks for short-term loans. The target is 4% inflation, give or take 2 points. The committee has six members and the Governor has a casting vote.",
    q: "What is India's inflation target?",
    a: "4%, with a band of 2 points either side.",
    source: ["Business Standard", "https://www.business-standard.com/economy/news/rbi-mpc-raises-fy27-inflation-forecast-to-5-3-projects-gdp-growth-at-7-5-126120400215_1.html"],
  },
  {
    id: "dgp", month: "2026-12", date: "2026-12-01", topic: "Courts", must: true,
    title: "Supreme Court guards the choice of police chiefs",
    what: "The Court found that Odisha had interfered with the process for choosing its Director General of Police. A state cannot change the list it has sent to the UPSC without the Court's leave.",
    behind: "Prakash Singh v. Union of India (2006) is the leading case on police reform. The state picks its police chief from a panel prepared by the UPSC. Police is a State List subject.",
    q: "Which 2006 case set the rules for choosing state police chiefs?",
    a: "Prakash Singh v. Union of India.",
    source: ["SCC Online", "https://www.scconline.com/blog/post/2026/12/02/supreme-court-dgp-appointments-process-prakash-singh-upsc-guidelines-odisha/"],
  },
  {
    id: "hockey", month: "2026-11", date: "2026-11-28", topic: "Sport",
    title: "India win a fourth Women's Asian Champions Trophy",
    what: "India beat China 3-1 in the final in Bhopal, for a third title in a row and a record fourth overall.",
    behind: "The tournament began in 2010. India's earlier titles came in 2016, 2023 and 2024.",
    q: "Where was the 2026 final played, and who did India beat?",
    a: "Bhopal. India beat China 3-1.",
    source: ["India TV News", "https://www.indiatvnews.com/sports/hockey/india-beat-china-3-1-in-final-register-hat-trick-of-women-s-asian-champions-trophy-titles-2026-11-28-1060626"],
  },
  {
    id: "cop31", month: "2026-11", date: "2026-11-22", topic: "Environment",
    title: "COP31 ends without its main agreement",
    what: "The climate summit in Antalya, Türkiye agreed steps on adaptation and a just transition. Countries could not agree on the overall Antalya Pact, with fossil fuels and finance among the disputes. Ethiopia is to host COP32.",
    behind: "The COPs are meetings under the 1992 UN climate convention. The Paris Agreement of 2015 aims to hold warming well below 2°C and to try for 1.5°C.",
    q: "What temperature goals does the Paris Agreement set?",
    a: "Well below 2°C, while pursuing efforts to limit warming to 1.5°C.",
    source: ["Earth Negotiations Bulletin", "https://enb.iisd.org/antalya-un-climate-change-conference-cop31-summary"],
  },
  {
    id: "crackers", month: "2026-11", date: "2026-11-07", topic: "Courts",
    title: "Green crackers allowed in Delhi-NCR for two days",
    what: "The Supreme Court let green crackers be used around Diwali on 7 and 8 November, with the ban back from the 9th.",
    behind: "Article 25(1) protects religious practice, subject to public order, morality and health. Article 21 has been read to include a pollution-free environment.",
    q: "What limits does Article 25(1) place on religious freedom?",
    a: "Public order, morality, health, and the other fundamental rights in Part III.",
    source: ["SCC Online", "https://www.scconline.com/blog/post/2026/12/05/supreme-court-november-2026-top-rulings-developments/"],
  },
  {
    id: "nbt", month: "2026-11", date: "2026-11-06", topic: "Courts", must: true,
    title: "National Book Trust is “State”, says the Supreme Court",
    what: "The government has deep and pervasive control over the Trust's money, work and management. So it counts as an “other authority” under Article 12 and must respect fundamental rights.",
    behind: "Most fundamental rights can be enforced only against the “State” as Article 12 defines it. The control test comes from Ajay Hasia (1981) and Pradeep Kumar Biswas (2002).",
    q: "What test decides whether a body is “State” under Article 12?",
    a: "Whether the government has deep and pervasive control over it, looking at its finances, functions and administration together.",
    source: ["LiveLaw", "https://www.livelaw.in/supreme-court/national-book-trust-qualifies-as-state-due-to-deep-and-pervasive-government-control-supreme-court-557681"],
  },
  {
    id: "24-hours", month: "2026-11", date: "2026-11-05", topic: "Courts", must: true,
    title: "The 24-hour arrest clock starts when you are detained",
    what: "Police must bring a person before a magistrate within 24 hours of actually holding them. The time written on the arrest memo does not matter. If the limit is broken, the person must be released.",
    behind: "Article 22(2) gives this right, and only the travel time to the magistrate is left out. Article 22 also covers the right to know the grounds of arrest and to consult a lawyer.",
    q: "When does the 24-hour limit in Article 22(2) begin?",
    a: "When the person's liberty is actually taken away, even if the arrest is recorded later.",
    source: ["The Leaflet", "https://theleaflet.in/leaflet-reports/supreme-court-rules-that-24-hour-timeline-under-article-222-begins-from-actual-detention-not-formal-arrest"],
  },
  {
    id: "booker", month: "2026-11", date: "2026-11-02", topic: "Awards",
    title: "M. John Harrison wins the Booker Prize at 81",
    what: "His dystopian satire The End of Everything won the £50,000 prize. He is the oldest winner in its history.",
    behind: "The Booker Prize is for a novel written in English. The International Booker Prize is separate and is for books translated into English.",
    q: "How does the International Booker Prize differ from the Booker?",
    a: "It is for a book translated into English. The Booker is for a novel written in English.",
    source: ["The Booker Prizes", "https://thebookerprizes.com/media-centre/press-releases/the-end-of-everything-by-m-john-harrison-wins-the-booker-prize-2026"],
  },
  {
    id: "ramsar", month: "2026-10", date: "2026-10-15", topic: "Environment",
    title: "India reaches 103 Ramsar wetlands",
    what: "Sukhna Wetland in Chandigarh and Sauj Jheel in Uttar Pradesh were the latest to be listed. Seven Indian sites joined in 2026, starting with Patna Bird Sanctuary and Chhari-Dhand in January.",
    behind: "The Ramsar Convention on wetlands was signed in 1971 in Ramsar, Iran. India's first sites, in 1981, were Chilika Lake and Keoladeo National Park.",
    q: "What does the Ramsar Convention protect, and where was it signed?",
    a: "Wetlands of international importance. It was signed in Ramsar, Iran, in 1971.",
    source: ["EKW Mag", "https://ekwma.in/new-ramsar-sites-india/"],
  },
  {
    id: "nobel", month: "2026-10", date: "2026-10-09", topic: "Awards",
    title: "Navi Pillay wins the Nobel Peace Prize",
    what: "The South African judge and former UN High Commissioner for Human Rights was honoured for promoting peace and international law. Canadian poet Anne Carson won the Literature prize.",
    behind: "The Peace Prize is awarded in Oslo by a Norwegian committee. The other Nobel prizes are awarded in Stockholm.",
    q: "Which Nobel Prize is awarded in Oslo?",
    a: "The Peace Prize. The others are awarded in Stockholm.",
    source: ["Al Jazeera", "https://www.aljazeera.com/news/2026/10/9/2026-nobel-peace-prize-awarded-to-navi-pillay"],
  },
  {
    id: "privilege", month: "2026-10", date: "2026-10-06", topic: "Constitution",
    title: "Seven judges close the press and privilege case",
    what: "In N. Ravi v. Speaker, the Court was asked whether a legislature's privileges can override press freedom. It closed the case without an answer, because the Tamil Nadu Assembly had withdrawn its resolution in 2004.",
    behind: "Article 194 gives state legislatures their privileges, and Article 105 does the same for Parliament. Press freedom is part of free speech under Article 19(1)(a).",
    q: "Which articles give Parliament and state legislatures their privileges?",
    a: "Article 105 for Parliament and Article 194 for state legislatures.",
    source: ["Supreme Court Observer", "https://www.scobserver.in/journal/sco-review-2026-constitution-bench-decisions/"],
  },
  {
    id: "asian-games", month: "2026-10", date: "2026-10-03", topic: "Sport",
    title: "India finish fourth at the Asian Games",
    what: "India won 85 medals in Aichi-Nagoya, Japan: 21 gold, 27 silver and 37 bronze. China finished first.",
    behind: "India's best was 106 medals at the Hangzhou Games, held in 2023. The first Asian Games were in New Delhi in 1951.",
    q: "Where were the first Asian Games held?",
    a: "New Delhi, in 1951.",
    source: ["Outlook India", "https://www.outlookindia.com/sports/others/india-final-medal-tally-asian-games-2026-fourth-place-standings-gold-silver-bronze-count-aichi-nagoya"],
  },
  {
    id: "keralam", month: "earlier", date: "2026-08-25", topic: "Constitution", must: true,
    title: "Kerala becomes Keralam",
    what: "Parliament passed the change of name in August and it took effect on 25 August. The state assembly had asked for it in 2023 and 2024.",
    behind: "Under Article 3, Parliament can rename a state by a simple majority. The President must first recommend the bill and ask for the state legislature's views, which are not binding. Article 4 says this is not an amendment under Article 368.",
    q: "What majority does Parliament need to rename a state?",
    a: "A simple majority. Article 4 keeps it outside Article 368.",
    source: ["The News Minute", "https://www.thenewsminute.com/kerala/kerala-is-now-officially-keralam-as-union-govt-notifies-name-change"],
  },
  {
    id: "industry", month: "earlier", date: "2026-08-20", topic: "Courts",
    title: "Nine judges revisit what counts as an “industry”",
    what: "In State of U.P. v. Jai Bir Singh, the Court let the wide 1978 meaning continue for pending disputes. Most of the judges said the word must be read afresh under the new Industrial Relations Code.",
    behind: "Bangalore Water Supply (1978) set the “triple test”: organised activity, employers and workers cooperating, and goods or services that meet human wants. A larger bench is needed to overrule a smaller one.",
    q: "Which 1978 case gave the triple test for “industry”?",
    a: "Bangalore Water Supply and Sewerage Board v. A. Rajappa.",
    source: ["Supreme Court Observer", "https://www.scobserver.in/journal/sco-review-2026-constitution-bench-decisions/"],
  },
  {
    id: "sir", month: "earlier", date: "2026-05-27", topic: "Courts", must: true,
    title: "Supreme Court upholds the voter roll revision",
    what: "The Election Commission can carry out a Special Intensive Revision and make a limited check of citizenship for the rolls. Being left off the roll is not a ruling that someone is not a citizen.",
    behind: "Article 324 puts elections under the Election Commission. Article 326 gives every citizen aged 18 or over the vote. The voting age came down from 21 through the 61st Amendment.",
    q: "Which article gives citizens aged 18 or over the vote?",
    a: "Article 326.",
    source: ["Supreme Court Observer", "https://www.scobserver.in/reports/challenge-to-the-ecis-revision-of-electoral-rolls-in-bihar-judgement-summary/"],
  },
  {
    id: "harish-rana", month: "earlier", date: "2026-03-11", topic: "Courts", must: true,
    title: "Life support can be withdrawn, Court rules for Harish Rana",
    what: "He had been in a vegetative state for over thirteen years. The Court held that feeding through a tube is medical treatment, so doctors may lawfully stop it when it no longer serves the patient.",
    behind: "Common Cause v. Union of India (2018) held that the right to die with dignity is part of Article 21. It allowed passive euthanasia with safeguards. Active euthanasia is still a crime in India.",
    q: "Which 2018 case recognised the right to die with dignity?",
    a: "Common Cause v. Union of India, under Article 21.",
    source: ["Verfassungsblog", "https://verfassungsblog.de/harish-rana-v-union-of-india/"],
  },
  {
    id: "prahaar", month: "earlier", date: "2026-02-23", topic: "Security",
    title: "India gets its first counter-terrorism policy",
    what: "The Home Ministry released PRAHAAR, with seven pillars that run from preventing attacks to recovering from them. One is respect for human rights and the rule of law.",
    behind: "The main anti-terror law is the Unlawful Activities (Prevention) Act, 1967. The National Investigation Agency was set up in 2008 after the Mumbai attacks.",
    q: "Which law created the National Investigation Agency?",
    a: "The National Investigation Agency Act, 2008.",
    source: ["MP-IDSA", "https://idsa.in/publisher/issuebrief/assessing-prahaar-indias-first-counter-terror-policy"],
  },
  {
    id: "pslv", month: "earlier", date: "2026-01-12", topic: "Science",
    title: "ISRO loses PSLV-C62 and its satellites",
    what: "The rocket went off course in its third stage, so the EOS-N1 Earth observation satellite and the smaller ones with it were lost. It was the second PSLV failure in a row.",
    behind: "The PSLV launched Chandrayaan-1 in 2008 and the Mars Orbiter Mission in 2013. Chandrayaan-3 flew on the bigger LVM3.",
    q: "Which rocket launched the Mars Orbiter Mission?",
    a: "The PSLV, in November 2013.",
    source: ["Spaceflight Now", "https://spaceflightnow.com/2026/01/12/indias-pslv-suffers-second-consecutive-launch-failure-16-satellites-lost/"],
  },
  {
    id: "euro", month: "earlier", date: "2026-01-01", topic: "World",
    title: "Bulgaria joins the euro",
    what: "It gave up the lev on 1 January and became the 21st country in the euro area.",
    behind: "The EU has 27 members, so six still use their own money. The European Central Bank in Frankfurt sets interest rates for the euro.",
    q: "How many countries now use the euro as EU members?",
    a: "21 of the EU's 27 members.",
    source: ["Bulgarian News Agency", "https://www.bta.bg/en/news/bulgaria/1036367-bulgaria-becomes-the-21st-eurozone-member"],
  },
  {
    id: "open-merit", month: "earlier", date: "2025-12-19", topic: "Courts",
    title: "Unreserved posts are open to everyone on merit",
    what: "In a case about court clerks in Rajasthan, the Supreme Court held that an SC, ST or OBC candidate who beats the general cut-off must be counted in the open category. The ruling came just before the new year, and still matters for 2026.",
    behind: "Article 16(1) promises equal opportunity in public jobs, and Article 16(4) allows reservation. Indra Sawhney (1992) held that reservation should not normally cross 50%.",
    q: "Which case set the 50% limit on reservation?",
    a: "Indra Sawhney v. Union of India (1992).",
    source: ["LawBeat", "https://lawbeat.in/supreme-court-judgments/meritorious-scstobc-candidates-must-be-treated-as-open-category-for-unreserved-posts-supreme-court-1556384"],
  },
];
