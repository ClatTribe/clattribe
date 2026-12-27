import { CURRENT_AFFAIRS } from "./current-affairs";
import { DIAGNOSTIC, ENGLISH_DRILL, LOGICAL_DRILL, QUANT_DRILL } from "./original";
import { LEGAL_SETS, STATIC_GK } from "./reused";
import type { PortalTest, Question, TestSummary } from "./types";

function legalDrill(id: string, title: string, blurb: string, questions: Question[]): PortalTest {
  return { id: `legal-${id}`, title, blurb, kind: "drill", section: "legal", minutes: 8, questions };
}

/** Server-side only: list pages should pass summaries to the browser, not this. */
export const TESTS: PortalTest[] = [
  {
    id: "diagnostic",
    title: "Quarter-length diagnostic",
    blurb: "30 questions across all five sections, in the same proportions as the real paper.",
    kind: "diagnostic",
    minutes: 30,
    questions: DIAGNOSTIC,
  },
  {
    id: "english-1",
    title: "Who a judgment is for",
    blurb: "Purpose, tone and words in context.",
    kind: "drill",
    section: "english",
    minutes: 7,
    questions: ENGLISH_DRILL,
  },
  legalDrill("vicarious", "Vicarious liability", "When an employer answers for an employee.", LEGAL_SETS.vicarious),
  legalDrill("strict", "Strict and absolute liability", "Dangerous things that escape, and the exceptions.", LEGAL_SETS.strict),
  legalDrill("privacy", "Privacy and personal data", "The three-part test and the 2023 Act.", LEGAL_SETS.privacy),
  legalDrill("emergency", "Emergency provisions", "Articles 352, 356, 358, 359 and 360.", LEGAL_SETS.emergency),
  legalDrill("copyright", "Copyright", "Ideas, expression and fair dealing.", LEGAL_SETS.copyright),
  legalDrill("powers", "Separation of powers", "Review, activism and restraint.", LEGAL_SETS.powers),
  {
    id: "logical-1",
    title: "The moot court schedule",
    blurb: "An arrangement set with four conditions.",
    kind: "drill",
    section: "logical",
    minutes: 7,
    questions: LOGICAL_DRILL,
  },
  {
    id: "quant-1",
    title: "A year at the legal aid clinic",
    blurb: "One table, five questions on percentages and ratios.",
    kind: "drill",
    section: "quant",
    minutes: 7,
    questions: QUANT_DRILL,
  },
  {
    id: "gk-december-2026",
    title: "Current affairs: December 2026",
    blurb: "Two news passages: choosing police chiefs, and the anti-doping bill.",
    kind: "gk",
    section: "gk",
    minutes: 10,
    questions: CURRENT_AFFAIRS,
  },
  {
    id: "gk-static-1",
    title: "Constitution and static GK",
    blurb: "Articles, amendments, landmark cases and institutions.",
    kind: "gk",
    section: "gk",
    minutes: 8,
    questions: STATIC_GK,
  },
];

export function getTest(id: string): PortalTest | undefined {
  return TESTS.find((t) => t.id === id);
}

export const TEST_SUMMARIES: TestSummary[] = TESTS.map(({ questions, ...rest }) => ({
  ...rest,
  count: questions.length,
}));
