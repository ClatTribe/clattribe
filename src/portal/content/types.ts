export type SectionId = "english" | "gk" | "legal" | "logical" | "quant";

export interface PassageTable {
  head: string[];
  rows: (string | number)[][];
}

export interface Passage {
  id: string;
  title: string;
  /** Paragraphs, in order. */
  body: string[];
  table?: PassageTable;
  /** Where the facts in a news passage were taken from. */
  sources?: { label: string; url: string }[];
}

export interface Question {
  id: string;
  section: SectionId;
  passage?: Passage;
  text: string;
  options: string[];
  /** Index into `options`. */
  correct: number;
  explanation: string;
}

export interface PortalTest {
  id: string;
  title: string;
  blurb: string;
  kind: "diagnostic" | "drill" | "gk";
  /** Set when every question belongs to one section. */
  section?: SectionId;
  minutes: number;
  questions: Question[];
}

/** What list pages need: everything except the questions themselves. */
export type TestSummary = Omit<PortalTest, "questions"> & { count: number };
