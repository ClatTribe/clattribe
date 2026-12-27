import { EXAM, SECTIONS } from "../content/exam";
import type { Question, SectionId } from "../content/types";

export interface Tally {
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  marks: number;
}

export type SectionTally = Partial<Record<SectionId, Tally>>;

const emptyTally = (): Tally => ({ correct: 0, wrong: 0, blank: 0, total: 0, marks: 0 });

export function addTally(a: Tally, b: Tally): Tally {
  return {
    correct: a.correct + b.correct,
    wrong: a.wrong + b.wrong,
    blank: a.blank + b.blank,
    total: a.total + b.total,
    marks: a.marks + b.marks,
  };
}

export function sumTallies(tallies: Tally[]): Tally {
  return tallies.reduce(addTally, emptyTally());
}

export function scoreBySection(
  questions: Question[],
  answers: Record<string, number>,
): SectionTally {
  const result: SectionTally = {};
  for (const q of questions) {
    const tally = (result[q.section] ??= emptyTally());
    const chosen = answers[q.id];
    tally.total += 1;
    if (chosen === undefined) {
      tally.blank += 1;
    } else if (chosen === q.correct) {
      tally.correct += 1;
      tally.marks += EXAM.markCorrect;
    } else {
      tally.wrong += 1;
      tally.marks += EXAM.markWrong;
    }
  }
  return result;
}

/** Share of attempted questions that were right, or null when none were attempted. */
export function accuracy(t: Tally | undefined): number | null {
  if (!t) return null;
  const attempted = t.correct + t.wrong;
  return attempted === 0 ? null : Math.round((t.correct / attempted) * 100);
}

/** Lowest accuracy among sections with an attempt; unattempted sections are ignored. */
export function weakestSection(tallies: SectionTally): SectionId | null {
  let weakest: SectionId | null = null;
  let lowest = 101;
  for (const { id } of SECTIONS) {
    const value = accuracy(tallies[id]);
    if (value !== null && value < lowest) {
      lowest = value;
      weakest = id;
    }
  }
  return weakest;
}

export function formatMarks(marks: number): string {
  return Number.isInteger(marks) ? String(marks) : marks.toFixed(2);
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}
