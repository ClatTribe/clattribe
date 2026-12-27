import type { SectionId } from "./types";

/**
 * CLAT UG format as published by the Consortium of NLUs for CLAT 2027:
 * https://consortiumofnlus.ac.in/clat-2027/ug-question-format.html
 */
export const EXAM = {
  name: "CLAT 2028",
  /** Expected, not announced. Update once the Consortium notifies the date. */
  expectedDate: "2027-12-05",
  questions: 120,
  minutes: 120,
  markCorrect: 1,
  markWrong: -0.25,
} as const;

export interface SectionInfo {
  id: SectionId;
  name: string;
  short: string;
  range: string;
  share: number;
  summary: string;
}

export const SECTIONS: SectionInfo[] = [
  {
    id: "english",
    name: "English Language",
    short: "English",
    range: "22–26",
    share: 20,
    summary: "Passages of about 450 words. Main idea, inference, tone and words in context.",
  },
  {
    id: "gk",
    name: "Current Affairs & GK",
    short: "GK",
    range: "28–32",
    share: 25,
    summary: "Short passages from news and history, followed by facts around them.",
  },
  {
    id: "legal",
    name: "Legal Reasoning",
    short: "Legal",
    range: "28–32",
    share: 25,
    summary: "A rule, then a set of facts. Apply the rule you are given and nothing else.",
  },
  {
    id: "logical",
    name: "Logical Reasoning",
    short: "Logical",
    range: "22–26",
    share: 20,
    summary: "Arguments, assumptions, strengthening and weakening, and some arrangements.",
  },
  {
    id: "quant",
    name: "Quantitative Techniques",
    short: "Quant",
    range: "10–14",
    share: 10,
    summary: "Class 10 arithmetic on short data sets. Percentages, ratios and averages.",
  },
];

export const SECTION_BY_ID = Object.fromEntries(
  SECTIONS.map((s) => [s.id, s]),
) as Record<SectionId, SectionInfo>;

export function isSectionId(value: string): value is SectionId {
  return value in SECTION_BY_ID;
}
