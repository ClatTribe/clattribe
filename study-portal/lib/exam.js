// The CLAT UG pattern, in ONE place. Nothing else in the code may fix a date, a mark or a section.
// Date and pattern for CLAT 2028 are expected, not announced: change them here when they are official.
const EXAM = {
  name: "CLAT",
  title: "CLAT 2028",
  date: "2027-12-05",
  dateLabel: "5 Dec 2027",
  confirmed: false,
  seasonWeeks: 49, // from 1 January 2027 to the exam
  questions: 120,
  minutes: 120,
  plus: 1,
  minus: 0.25,
  moveBetweenSections: true,
  targetYears: [2028, 2029, 2030, 2031],
};
const SECTIONS = [
  { key: "EN", name: "English Language" },
  { key: "GK", name: "Current Affairs including General Knowledge" },
  { key: "LG", name: "Legal Reasoning" },
  { key: "LR", name: "Logical Reasoning" },
  { key: "QT", name: "Quantitative Techniques" },
];
module.exports = { EXAM, SECTIONS };
