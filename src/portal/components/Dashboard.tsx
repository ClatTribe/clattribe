"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { CARDS } from "../content/cards";
import { EXAM, SECTIONS, SECTION_BY_ID } from "../content/exam";
import { NOTES } from "../content/notes";
import type { SectionId, TestSummary } from "../content/types";
import { accuracy, addTally, weakestSection, type SectionTally } from "../lib/scoring";
import { currentStreak, dayKey, isDue, setName, usePortal, useReady, type Attempt } from "../lib/store";
import AnswerSheet, { type Mark } from "./AnswerSheet";
import { CountUp, Tilt } from "./Motion";

const CARDS_PER_DAY = 10;

export function mergeTallies(attempts: Attempt[]): SectionTally {
  const merged: SectionTally = {};
  for (const attempt of attempts) {
    for (const { id } of SECTIONS) {
      const next = attempt.tallies[id];
      const soFar = merged[id];
      if (next) merged[id] = soFar ? addTally(soFar, next) : next;
    }
  }
  return merged;
}

interface Task {
  done: boolean;
  title: string;
  why: string;
  href: string;
  minutes: number;
}

function daysUntil(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86_400_000));
}

function NameForm() {
  const [value, setValue] = useState("");
  return (
    <form
      className="pt-name"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) setName(value);
      }}
    >
      <label htmlFor="pt-name">What should we call you?</label>
      <span>
        <input
          id="pt-name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="given-name"
          maxLength={40}
        />
        <button type="submit" className="pt-btn pt-btn-quiet">
          Save name
        </button>
      </span>
    </form>
  );
}

export default function Dashboard({ tests }: { tests: TestSummary[] }) {
  const state = usePortal();
  const ready = useReady();
  const today = dayKey();

  const tallies = mergeTallies(state.attempts);
  const weakest = weakestSection(tallies);
  const groups = SECTIONS.map((s) => {
    const value = accuracy(tallies[s.id]);
    const size = (EXAM.questions * s.share) / 100;
    const filled = Math.round((size * (value ?? 0)) / 100);
    return {
      id: s.id,
      label: s.name,
      href: `/portal/learn/${s.id}`,
      result: value === null ? "Not tried" : `${value}%`,
      marks: Array.from({ length: size }, (_, i): Mark => (i < filled ? "filled" : "blank")),
      right: value === null ? null : (size * value) / 100,
      size,
    };
  });
  const tried = groups.filter((g) => g.right !== null).length;
  const projected =
    tried < groups.length
      ? null
      : groups.reduce((sum, g) => sum + g.right! * EXAM.markCorrect + (g.size - g.right!) * EXAM.markWrong, 0);

  const isToday = (a: Attempt) => dayKey(new Date(a.finishedAt)) === today;
  const doneToday = state.attempts.filter(isToday);
  const beforeToday = state.attempts.filter((a) => !isToday(a));

  // Today's plan is worked out from what was known this morning, so finishing
  // a task ticks it off instead of replacing it with a different one.
  const hadDiagnostic = beforeToday.some((a) => a.testId === "diagnostic");
  const focus: SectionId = weakestSection(mergeTallies(beforeToday)) ?? "legal";
  const focusTests = tests.filter((t) => t.section === focus);
  const triedBefore = new Set(beforeToday.map((a) => a.testId));
  const drill = focusTests.find((t) => !triedBefore.has(t.id)) ?? focusTests[0];
  const reviewed = state.cardsReviewed[today] ?? 0;
  const dueCards = CARDS.filter((c) => isDue(state.cards[c.id])).length;
  const news = tests.find((t) => t.kind === "gk" && !triedBefore.has(t.id));

  const plan: Task[] = [];
  if (hadDiagnostic) {
    plan.push({
      done: doneToday.some((a) => a.testId === drill.id),
      title: `${SECTION_BY_ID[focus].short} drill: ${drill.title}`,
      why: `${SECTION_BY_ID[focus].name} is your weakest section so far.`,
      href: `/portal/test/${drill.id}`,
      minutes: drill.minutes,
    });
  } else {
    plan.push({
      done: doneToday.some((a) => a.testId === "diagnostic"),
      title: "Take the diagnostic",
      why: "It shows which section to work on first. The rest of your plan follows from it.",
      href: "/portal/test/diagnostic",
      minutes: 30,
    });
  }
  plan.push({
    done: state.notesRead[focus] === today,
    title: `Read: ${NOTES[focus].title}`,
    why: hadDiagnostic ? "The method behind today’s drill." : "Legal Reasoning is a quarter of the paper.",
    href: `/portal/learn/${focus}`,
    minutes: NOTES[focus].readMinutes,
  });
  if (dueCards > 0 || reviewed > 0) {
    plan.push({
      done: reviewed >= CARDS_PER_DAY || dueCards === 0,
      title: `Review ${CARDS_PER_DAY} flashcards`,
      why: reviewed > 0 ? `${reviewed} done today.` : "Maxims, articles and vocabulary.",
      href: "/portal/cards",
      minutes: 5,
    });
  }
  if (news) {
    plan.push({
      done: doneToday.some((a) => a.testId === news.id),
      title: news.title,
      why: news.blurb,
      href: `/portal/test/${news.id}`,
      minutes: news.minutes,
    });
  }

  const next = plan.find((t) => !t.done);
  const rest = plan.filter((t) => t !== next);
  const minutesLeft = plan.filter((t) => !t.done).reduce((sum, t) => sum + t.minutes, 0);
  const streak = currentStreak(state.activeDays);

  return (
    <>
      <div className="pt-bleed pt-today">
        <section className="pt-today-work">
          <h1>{ready && state.name ? `Today’s work, ${state.name}` : "Today’s work"}</h1>
          <p className="pt-lead">
            {next ? `About ${minutesLeft} minutes. ` : "You have finished today’s plan. "}
            {weakest ? `${SECTION_BY_ID[weakest].name} needs you most. ` : ""}
            {streak > 1 ? `${streak} days in a row.` : ""}
          </p>
          {ready && !state.name && <NameForm />}

          <div className="pt-day">
            {next && (
              <Link href={next.href} className="pt-next">
                <span>
                  <strong>{next.title}</strong>
                  <span>{next.why}</span>
                </span>
                <em>
                  {next.minutes} min
                  <i>
                    <ArrowRight size={22} aria-hidden />
                  </i>
                </em>
              </Link>
            )}
            <ul className="pt-plan">
              {rest.map((task) => (
                <li key={task.href} data-done={task.done || undefined}>
                  <Link href={task.href}>
                    <span className="pt-tick" aria-hidden>
                      {task.done && <Check size={14} strokeWidth={3} />}
                    </span>
                    <strong>{task.title}</strong>
                    <span>{task.done ? "Done" : `${task.minutes} min`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Tilt className="pt-today-sheet">
          <AnswerSheet label="Your exam so far" groups={groups} step={0.012}>
            <header>
              {projected === null ? (
                <>
                  <h2>Your {EXAM.name} sheet</h2>
                  <p>
                    {EXAM.questions} questions,{" "}
                    {tried === 0 ? "all blank. The diagnostic fills it in." : "and some sections still to try."}
                  </p>
                </>
              ) : (
                <>
                  <h2>
                    <CountUp value={projected} /> <small>out of {EXAM.questions}</small>
                  </h2>
                  <p>Your score if you attempted the whole paper at today’s accuracy.</p>
                </>
              )}
            </header>
          </AnswerSheet>
        </Tilt>
      </div>
      <p className="pt-bleed pt-count">
        <b>{ready ? <CountUp value={daysUntil(EXAM.expectedDate)} /> : "–"}</b>
        <span>
          <strong>days to {EXAM.name}</strong>
          Expected 5 December 2027. The Consortium has not announced the date.
        </span>
      </p>
    </>
  );
}
