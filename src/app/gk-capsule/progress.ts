import { useStored } from "../air1/lib";

/* What a student has done, kept in this browser. Days are ISO dates in India. */

const DAY = 86_400_000;
export const isoDay = (day: number) => new Date(day).toISOString().slice(0, 10);

/** Days until a card comes back, by how many times in a row it was known. */
const GAPS = [1, 3, 7, 16, 35];

export interface Card { id: string; front: string; back: string; note?: string }
interface Kept extends Card { step: number; due: string }

/** A finished passage: the option chosen for each question, or null for one left blank. */
export type Picks = (number | null)[];

export function useProgress(today: number) {
  const [picks, setPicks] = useStored<Record<string, Picks>>("gk-passages", {});
  const [active, setActive] = useStored<string[]>("gk-active", []);
  const [cards, setCards] = useStored<Record<string, Kept>>("gk-cards", {});
  const now = isoDay(today);

  const studied = () => setActive((days) => (days.includes(now) ? days : [...days, now].slice(-400)));
  const dueOn = (step: number) => isoDay(today + GAPS[Math.min(step, GAPS.length - 1)] * DAY);

  /** Puts cards in the revision queue, starting tomorrow. One already there keeps its place unless it was missed. */
  const keep = (list: Card[], missed = false) =>
    setCards((all) => {
      const next = { ...all };
      for (const { id, front, back, note } of list) {
        if (missed || !next[id]) next[id] = { id, front, back, note, step: 0, due: dueOn(0) };
      }
      return next;
    });

  const answer = (id: string, knew: boolean) => {
    setCards((all) => {
      const card = all[id];
      if (!card) return all;
      const step = knew ? card.step + 1 : 0;
      return { ...all, [id]: { ...card, step, due: dueOn(step) } };
    });
    studied();
  };

  const finish = (date: string, chosen: Picks) => {
    setPicks((all) => ({ ...all, [date]: chosen }));
    studied();
  };

  // Counts back from today, or from yesterday if today is not done yet.
  let streak = 0;
  for (let day = active.includes(now) ? today : today - DAY; active.includes(isoDay(day)); day -= DAY) streak++;

  return { picks, finish, keep, answer, streak, due: Object.values(cards).filter((c) => c.due <= now), studiedToday: active.includes(now) };
}
export type Progress = ReturnType<typeof useProgress>;
