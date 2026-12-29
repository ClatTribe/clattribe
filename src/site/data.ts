/* Everything CLATutor-specific lives here. Facts come from clatutor.com, December 2026. */

export const site = {
  name: "CLATutor",
  phone: "8150884422",
  phoneDisplay: "81508 84422",
  email: "hello@clatutor.com",
  whatsapp: "918150884422",
  instagram: "https://www.instagram.com/clatutor",
  youtube: "https://www.youtube.com/@clatutor_Bangalore",
  app: "https://play.google.com/store/apps/details?id=com.clatutor.mobile",
  reviews: "https://maps.app.goo.gl/EiNdeCRDbUCDwTYy6",
  official: "https://clatutor.com/",
};

export const whatsappLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const batch = {
  exam: "CLAT 2028",
  examMonth: "December 2027",
  starts: "1 January 2027",
  /* Expected, not yet announced by the Consortium of NLUs. */
  expectedExam: "2027-12-05T14:00:00+05:30",
};

export type Centre = { name: string; address: string; map: string; lat: number; lon: number; video?: string };

export const centres: Centre[] = [
  {
    name: "Jayanagar",
    lat: 12.93,
    lon: 77.583,
    address:
      "No. 295, 4th floor, Sri Krishna Complex, 22nd Cross, 10th Main Road, opposite Cosmopolitan Club, Bengaluru 560011",
    map: "https://maps.app.goo.gl/oZpb1ysGubKbwwy47",
    video: "https://www.youtube.com/watch?v=K-lhWbXnkng",
  },
  {
    name: "Malleshwaram",
    lat: 13.003,
    lon: 77.57,
    address:
      "No. 92, first floor, 15th Cross Road, Margosa Road, above EasyDay, Bengaluru 560055",
    map: "https://maps.app.goo.gl/EiNdeCRDbUCDwTYy6",
    video: "https://www.youtube.com/watch?v=ODxLY8ezJyA",
  },
  {
    name: "Yelahanka",
    lat: 13.1,
    lon: 77.596,
    address: "Call us for the full address, or open the map.",
    map: "https://maps.app.goo.gl/nQwDfWAQppEn2MUU7",
    video: "https://www.youtube.com/watch?v=IThL9TtD0WQ",
  },
  {
    name: "Indiranagar",
    lat: 12.978,
    lon: 77.64,
    address: "CMH Road, pillar 70, opposite A2B",
    map: "https://share.google/g5JPjxM630RXT6wr0",
  },
  {
    name: "Whitefield",
    lat: 12.985,
    lon: 77.737,
    address: "Shubhta Towers, ITPL, above SuperTails",
    map: "https://maps.app.goo.gl/mBpdcuKJh9aZGgHd6",
  },
];

export type Course = {
  id: string;
  name: string;
  forWhom: string;
  summary: string;
  includes: string[];
};

export const courses: Course[] = [
  {
    id: "foundation",
    name: "Foundation",
    forWhom: "You have more than a year",
    summary:
      "Concepts first. You build reading, reasoning and basic maths before the pressure of timed papers begins.",
    includes: [
      "Concept-first modules",
      "Practice sheets with set assignments",
      "Dedicated hours for clearing doubts",
    ],
  },
  {
    id: "law-entrance",
    name: "Law Entrance",
    forWhom: "You are writing the next CLAT",
    summary:
      "The full syllabus with a test every week, for CLAT, AILET and other law entrance exams.",
    includes: [
      "Timed mock tests",
      "Performance reports that show your weak areas",
      "Weekly tests with explained answers",
    ],
  },
  {
    id: "crash",
    name: "Crash and Revision",
    forWhom: "Your exam is weeks away",
    summary:
      "A tight revision schedule and a plan for the two hours, paced so that you don't burn out.",
    includes: [
      "Intensive revision timetable",
      "Test strategy and time management",
      "Structured pacing up to exam day",
    ],
  },
];

export const online = {
  fee: "₹50,000",
  facts: [
    ["Fee", "₹50,000, including GST"],
    ["Batch size", "25 students"],
    ["Teaching", "400+ hours, live, five days a week"],
    ["Runs until", "First week of December 2027"],
    ["Mock tests", "80+ for CLAT, AILET, Christ and SLAT"],
    ["Shorter tests", "200+ topic tests and 100+ sectional tests"],
    ["Books", "20+ printed books and unlimited e-books"],
    ["Current affairs", "Daily newspaper reading and a monthly magazine"],
    ["Mentors", "Graduates of NLSIU"],
  ],
};

export const studentVideos = [
  { name: "Pavan", detail: "NLSIU", file: "clat-nlsiu-student-testimonial-pawan-strategy-landscape.mp4" },
  { name: "Leon", detail: "AIR 349", file: "clatutor-clat-coaching-student-testimonial-leon-air349-landscape.mp4" },
  { name: "Avantika", file: "clatutor%20avantika%2016x9.mp4" },
  { name: "Bhargav", file: "clatutor%20bhargav%2016x9.mp4" },
  { name: "Subhan", file: "clatutor%20subhan%2016x9.mp4" },
].map((v) => ({ ...v, url: `https://clatutor.com/videos/${v.file}` }));

/* The paper: ranges are from the Consortium of NLUs' CLAT 2027 UG question format. */
export type Section = {
  id: string;
  name: string;
  range: string;
  weight: number;
  asks: string;
  question: Question;
};

export type Question = {
  passage: { text: string; key?: boolean }[];
  ask: string;
  options: { text: string; note: string }[];
  answer: number;
};

export const sections: Section[] = [
  {
    id: "english",
    name: "English",
    range: "22 to 26",
    weight: 24,
    asks: "Find what the writer means, including what is never said outright.",
    question: {
      passage: [
        { text: "My grandmother " },
        { text: "never said that she missed the village. She said only", key: true },
        {
          text: " that the mangoes in the city had no smell, and that it was strange to drink water that had not come from a well. Then she would fold her hands and ask what time the news was on.",
        },
      ],
      ask: "What does the writer suggest about the grandmother?",
      options: [
        { text: "She dislikes the food in the city.", note: "The mangoes are an example. The question asks what the example is for." },
        { text: "She misses the village but shows it only indirectly.", note: "“Never said” and “said only” set up the contrast. The small complaints stand in for the feeling she leaves out." },
        { text: "She has forgotten her life in the village.", note: "She remembers the smell of its mangoes and the water from its well." },
        { text: "She prefers television to conversation.", note: "Asking for the news is how she changes the subject. Nothing says she prefers it." },
      ],
      answer: 1,
    },
  },
  {
    id: "current-affairs",
    name: "Current affairs and GK",
    range: "28 to 32",
    weight: 30,
    asks: "Connect the passage to what you already know from the news and the Constitution.",
    question: {
      passage: [
        { text: "In 1973, " },
        { text: "thirteen judges", key: true },
        { text: " of the Supreme Court sat together to decide how far Parliament could go in changing the Constitution. By seven to six, they held that Parliament may amend any part of it but " },
        { text: "may not destroy its basic structure", key: true },
        { text: "." },
      ],
      ask: "Which case does the passage describe?",
      options: [
        { text: "Golaknath v. State of Punjab", note: "That was 1967, with eleven judges, and it put fundamental rights beyond amendment." },
        { text: "Kesavananda Bharati v. State of Kerala", note: "The thirteen-judge bench of 1973 and the basic structure doctrine both point to this case." },
        { text: "Minerva Mills v. Union of India", note: "That 1980 decision applied the basic structure doctrine. It did not create it." },
        { text: "Maneka Gandhi v. Union of India", note: "That 1978 case was about personal liberty under Article 21." },
      ],
      answer: 1,
    },
  },
  {
    id: "legal",
    name: "Legal reasoning",
    range: "28 to 32",
    weight: 30,
    asks: "Take the rule from the passage and apply it to new facts. No prior law needed.",
    question: {
      passage: [
        { text: "A person who keeps a dangerous thing on their land does so at their own risk. If it escapes and causes harm, they must pay for that harm, " },
        { text: "even if they took every possible care", key: true },
        { text: ". The rule does not apply where the harm was caused by the deliberate act of a stranger whom they could not have controlled." },
      ],
      ask: "Meera stores acid in a sealed tank and has it inspected every week. A crack that no inspection could have found lets the acid seep into Arun’s field and kill his crop. Must Meera pay?",
      options: [
        { text: "No, because she had the tank inspected every week.", note: "That shows she was careful. The passage says care makes no difference." },
        { text: "No, because nobody could have found the crack.", note: "This feels fair, which is the trap. The only exception in the passage is a stranger’s deliberate act." },
        { text: "Yes, because care is no defence once a dangerous thing escapes.", note: "The acid is dangerous, it escaped, and it caused harm. “Even if they took every possible care” closes the argument." },
        { text: "Yes, because she should have inspected the tank daily.", note: "Right result, wrong reason. The rule does not depend on how careful she was." },
      ],
      answer: 2,
    },
  },
  {
    id: "logical",
    name: "Logical reasoning",
    range: "22 to 26",
    weight: 24,
    asks: "Take an argument apart: what it claims, what it assumes and what would break it.",
    question: {
      passage: [
        { text: "Since the city opened its new cycle lanes, " },
        { text: "the number of reported cycle accidents has risen by 20 per cent", key: true },
        { text: ". The council has concluded that the lanes have made cycling more dangerous and should be closed." },
      ],
      ask: "Which fact, if true, most weakens the council’s conclusion?",
      options: [
        { text: "The number of people cycling doubled in the same period.", note: "Twice the cyclists with 20 per cent more accidents means each cyclist is safer. The passage gives a number where it needed a rate." },
        { text: "The lanes cost more to build than planned.", note: "Cost has nothing to do with whether the lanes are dangerous." },
        { text: "Many motorists were against the lanes from the start.", note: "Who disliked the lanes tells us nothing about accidents." },
        { text: "Most accidents took place on weekdays.", note: "When they happened does not explain why the total rose." },
      ],
      answer: 0,
    },
  },
  {
    id: "quant",
    name: "Quantitative techniques",
    range: "10 to 14",
    weight: 12,
    asks: "Pull the numbers out of a short text, then do Class 10 maths.",
    question: {
      passage: [
        { text: "A school has 240 students in Class 12. Of these, 45 per cent study commerce, 30 per cent study humanities and " },
        { text: "the rest study science", key: true },
        { text: ". One third of the science students plan to write CLAT." },
      ],
      ask: "How many science students plan to write CLAT?",
      options: [
        { text: "15", note: "That is a quarter of the 60 science students. The passage says one third." },
        { text: "20", note: "Science is the remaining 25 per cent, which is 60 students. One third of 60 is 20." },
        { text: "24", note: "That is one third of the 72 humanities students." },
        { text: "60", note: "That is every science student. One step is left." },
      ],
      answer: 1,
    },
  },
];

export const legalQuestion = sections[2].question;

export const lawSchools = [
  "NLSIU Bengaluru", "NALSAR Hyderabad", "WBNUJS Kolkata", "NLU Jodhpur", "GNLU Gandhinagar", "NLIU Bhopal",
  "RMLNLU Lucknow", "HNLU Raipur", "RGNUL Patiala", "NLU Odisha", "NUALS Kochi", "CNLU Patna", "NUSRL Ranchi",
  "MNLU Mumbai", "TNNLU Tiruchirappalli", "DSNLU Visakhapatnam",
];
