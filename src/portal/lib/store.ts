"use client";

import { useSyncExternalStore } from "react";
import type { SectionTally } from "./scoring";

/**
 * All progress lives in this browser. The site's database is shared with the
 * live CRM, so the portal deliberately never reads from it or writes to it.
 */
const KEY = "clatutor-portal-v1";

export interface Attempt {
  id: string;
  testId: string;
  finishedAt: number;
  secondsUsed: number;
  answers: Record<string, number>;
  secondsByQuestion: Record<string, number>;
  tallies: SectionTally;
}

export interface Draft {
  testId: string;
  startedAt: number;
  /** Seconds left when the draft was last saved. */
  secondsLeft: number;
  answers: Record<string, number>;
  marked: string[];
  secondsByQuestion: Record<string, number>;
  index: number;
}

export interface CardState {
  /** 0 = just missed; higher boxes come back later. */
  box: number;
  dueOn: string;
}

export interface PortalState {
  name: string;
  attempts: Attempt[];
  drafts: Record<string, Draft>;
  cards: Record<string, CardState>;
  notesRead: Record<string, string>;
  /** Local dates (YYYY-MM-DD) with any activity, for the streak. */
  activeDays: string[];
  cardsReviewed: Record<string, number>;
}

const EMPTY: PortalState = {
  name: "",
  attempts: [],
  drafts: {},
  cards: {},
  notesRead: {},
  activeDays: [],
  cardsReviewed: {},
};

let cache: PortalState | null = null;
const listeners = new Set<() => void>();

function load(): PortalState {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<PortalState>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function snapshot(): PortalState {
  return (cache ??= load());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function update(change: (state: PortalState) => PortalState): void {
  cache = change(snapshot());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage can be full or blocked. Progress still works until the tab closes.
  }
  listeners.forEach((l) => l());
}

export function usePortal(): PortalState {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

const noSubscription = () => () => {};

/** False while rendering on the server and during hydration, then true. */
export function useReady(): boolean {
  return useSyncExternalStore(noSubscription, () => true, () => false);
}

export function dayKey(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return dayKey(d);
}

function withToday(state: PortalState): PortalState {
  const today = dayKey();
  return state.activeDays.includes(today)
    ? state
    : { ...state, activeDays: [...state.activeDays, today] };
}

export function currentStreak(activeDays: string[]): number {
  const days = new Set(activeDays);
  const cursor = new Date();
  // Today still counts as open, so a streak survives until midnight.
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function setName(name: string): void {
  update((s) => ({ ...s, name: name.trim().slice(0, 40) }));
}

export function getDraft(testId: string): Draft | undefined {
  return snapshot().drafts[testId];
}

export function saveDraft(draft: Draft): void {
  update((s) => ({ ...s, drafts: { ...s.drafts, [draft.testId]: draft } }));
}

export function recordAttempt(attempt: Attempt): void {
  update((s) => {
    const drafts = { ...s.drafts };
    delete drafts[attempt.testId];
    return withToday({ ...s, drafts, attempts: [...s.attempts, attempt] });
  });
}

export function markNoteRead(section: string): void {
  update((s) => withToday({ ...s, notesRead: { ...s.notesRead, [section]: dayKey() } }));
}

/** Days until a card returns, by box. */
const INTERVALS = [0, 1, 3, 7, 16, 35];

export function reviewCard(id: string, knewIt: boolean): void {
  update((s) => {
    const box = knewIt ? Math.min((s.cards[id]?.box ?? 0) + 1, INTERVALS.length - 1) : 0;
    const today = dayKey();
    return withToday({
      ...s,
      cards: { ...s.cards, [id]: { box, dueOn: daysFromNow(INTERVALS[box]) } },
      cardsReviewed: { ...s.cardsReviewed, [today]: (s.cardsReviewed[today] ?? 0) + 1 },
    });
  });
}

export function isDue(state: CardState | undefined): boolean {
  return !state || state.dueOn <= dayKey();
}

export function clearProgress(): void {
  update(() => EMPTY);
}
