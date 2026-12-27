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

  const doneCount = plan.filter((t) => t.done).length;
  const streak = currentStreak(state.activeDays);

  return (
    <>
      <section className="pt-hero">
        <div>
          <h1>{ready && state.name ? `Today’s work, ${state.name}` : "Today’s work"}</h1>
          <p>
            {doneCount === plan.length
              ? "You have finished today’s plan."
              : `${plan.length - doneCount} ${plan.length - doneCount === 1 ? "task" : "tasks"} left, about ${plan
                  .filter((t) => !t.done)
                  .reduce((sum, t) => sum + t.minutes, 0)} minutes.`}
          </p>
          {ready && !state.name && <NameForm />}
        </div>
        <dl className="pt-count">
          <div>
            <dt>days to {EXAM.name}</dt>
            <dd>{ready ? daysUntil(EXAM.expectedDate) : "–"}</dd>
          </div>
          <p>Expected 5 December 2027. The Consortium has not announced the date.</p>
        </dl>
      </section>

      <ol className="pt-plan">
        {plan.map((task) => (
          <li key={task.href} data-done={task.done || undefined}>
            <Link href={task.href}>
              <span className="pt-tick" aria-hidden>
                {task.done && <Check size={14} strokeWidth={3} />}
              </span>
              <span className="pt-row-main">
                <strong>{task.title}</strong>
                <span>{task.why}</span>
              </span>
              <span className="pt-row-state">
                {task.done ? "Done" : `${task.minutes} min`}
                <ArrowRight size={16} aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <section className="pt-block">
        <div className="pt-block-head">
          <h2>Where you stand</h2>
          <p>
            {streak > 0 ? `${streak}-day streak. ` : ""}
            {weakest
              ? `Accuracy on the questions you attempted. Work on ${SECTION_BY_ID[weakest].name} next.`
              : "Finish a test and your accuracy in each section shows here."}
          </p>
        </div>
        <table className="pt-table">
          <thead>
            <tr>
              <th scope="col">Section</th>
              <th scope="col">In the exam</th>
              <th scope="col">Your accuracy</th>
            </tr>
          </thead>
          <tbody>
            {SECTIONS.map((s) => {
              const value = accuracy(tallies[s.id]);
              return (
                <tr key={s.id}>
                  <th scope="row">
                    <Link href={`/portal/learn/${s.id}`}>{s.name}</Link>
                  </th>
                  <td>{s.range} questions</td>
                  <td>
                    <span className="pt-bar" data-empty={value === null || undefined}>
                      <i style={{ width: `${value ?? 0}%` }} />
                    </span>
                    <b>{value === null ? "Not tried" : `${value}%`}</b>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}
