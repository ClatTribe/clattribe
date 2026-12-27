import { NLAT_MOCK_1 } from "@/components/gk/testing/data/nlat-mock-1";
import { NLAT_MOCK_2 } from "@/components/gk/testing/data/nlat-mock-2";
import { weeklyQuizzes } from "@/data/weekly-quiz";
import type { Question } from "./types";

/**
 * The older question sets put the right answer second far too often, so a
 * student could score well by always choosing B. Shuffle the options in an
 * order that depends only on the question id, so it never changes between visits.
 */
function shuffleOptions(q: Question): Question {
  let seed = 2166136261;
  for (const ch of q.id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correct: order.indexOf(q.correct),
  };
}

type SourceMock = typeof NLAT_MOCK_1;

function legalSet(mock: SourceMock, id: string, title: string, start: number): Question[] {
  const rows = mock.filter((q) => q.section === "Legal Reasoning").slice(start, start + 6);
  const passage = { id: `p-${id}`, title, body: [rows[0].passage ?? ""] };
  return rows.map((q, i) =>
    shuffleOptions({
      id: `${id}-${i + 1}`,
      section: "legal",
      passage,
      text: q.question,
      options: q.options,
      correct: q.correct,
      explanation: q.explanation,
    }),
  );
}

export const LEGAL_SETS = {
  privacy: legalSet(NLAT_MOCK_1, "privacy", "Privacy and personal data", 0),
  vicarious: legalSet(NLAT_MOCK_1, "vicarious", "Vicarious liability", 6),
  emergency: legalSet(NLAT_MOCK_1, "emergency", "Emergency provisions", 12),
  copyright: legalSet(NLAT_MOCK_1, "copyright", "Copyright", 24),
  strict: legalSet(NLAT_MOCK_2, "strict", "Strict and absolute liability", 0),
  powers: legalSet(NLAT_MOCK_2, "powers", "Separation of powers", 6),
};

/** Hand-picked for facts that do not go out of date; the weekly news items are left out. */
const STATIC_GK_PICKS = [
  [18, 25, 26, 27, 28, 29],
  [9, 11, 12, 17, 19, 25, 29],
];

export const STATIC_GK: Question[] = weeklyQuizzes.slice(0, 2).flatMap((quiz, week) =>
  STATIC_GK_PICKS[week].flatMap((id) => {
    const q = quiz.questions.find((item) => item.id === id);
    if (!q) return [];
    return shuffleOptions({
      id: `static-${week + 1}-${id}`,
      section: "gk",
      text: q.question_text,
      options: [...q.options],
      correct: q.correct,
      explanation: q.explanation,
    });
  }),
);
