// ============================================================
// lib/trainerSets.js, SERVER ONLY. The only file that opens the trainer
// question banks (Daily RC, Weekly DI, Skip or Solve). Never import it, or a
// bank file, from a component: everything a component imports is sent to
// every visitor's browser, answers and future days included.
// ============================================================
import RC_PASSAGES from "@/components/dailyRCBank";
import DI_SETS from "@/components/weeklyDIBank";
import HARD_DI_SETS from "@/components/weeklyDIHardBank";
import SOS_BANK from "@/components/sosBank";
import { HARD_START_WEEK, setIndexForWeek, weekOfDay, weekStartDay, rcIndexForDay, deckIndicesForDay, isRightAnswer } from "@/lib/rotation";

export function pickSetForWeek(week) {
  if (week >= HARD_START_WEEK && HARD_DI_SETS.length) return HARD_DI_SETS[(week - HARD_START_WEEK) % HARD_DI_SETS.length];
  return DI_SETS[setIndexForWeek(week, DI_SETS.length)];
}
export const rcForDay = (day) => RC_PASSAGES[rcIndexForDay(day, RC_PASSAGES.length)];
export const sosForDay = (day) => deckIndicesForDay(day, SOS_BANK.length).map((i) => SOS_BANK[i]);
export const archiveSet = (id) => DI_SETS.find((s) => s.id === id) || null;
export const archiveList = () => DI_SETS.map((s) => ({ id: s.id, title: s.title, kind: s.kind, count: s.questions.length }));

// what the browser gets before the student has answered
export const hideSet = (s) => ({ ...s, questions: s.questions.map(({ a, ans, e, ...q }) => q) });
export const hideDeck = (d) => d.map(({ id, section, stem, directions }) => ({ id, section, stem, directions }));

// the set a trainer shows on a given IST day, and the day its attempt window began
export function setFor(kind, day) {
  if (kind === "daily-rc") return { set: rcForDay(day), from: day };
  if (kind === "weekly-di") { const w = weekOfDay(day); return { set: pickSetForWeek(w), from: weekStartDay(w), week: w }; }
  return null;
}
export const markSet = (set, picks) => set.questions.reduce((n, q, i) => n + (isRightAnswer(q, picks ? picks[i] : null) ? 1 : 0), 0);
