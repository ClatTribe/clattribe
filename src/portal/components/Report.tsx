"use client";

import Link from "next/link";
import { useState } from "react";
import { SECTIONS, SECTION_BY_ID } from "../content/exam";
import type { PortalTest, Question } from "../content/types";
import { accuracy, formatClock, formatMarks, sumTallies, weakestSection } from "../lib/scoring";
import { usePortal, useReady, type Attempt } from "../lib/store";
import Bubbles from "./Bubbles";
import PassageView from "./PassageView";

const LETTERS = ["A", "B", "C", "D"];
type Filter = "wrong" | "blank" | "all";

function statusOf(q: Question, attempt: Attempt): "right" | "wrong" | "blank" {
  const chosen = attempt.answers[q.id];
  if (chosen === undefined) return "blank";
  return chosen === q.correct ? "right" : "wrong";
}

function advice(attempt: Attempt, test: PortalTest): string {
  const total = sumTallies(Object.values(attempt.tallies));
  const attempted = total.correct + total.wrong;
  if (attempted === 0) return "You left every question blank, so there is nothing to analyse yet.";
  const lost = total.wrong * 0.25;
  const parts: string[] = [];
  if (total.wrong > 0) {
    parts.push(
      `${total.wrong} wrong ${total.wrong === 1 ? "answer" : "answers"} cost you ${formatMarks(lost)} in negative marking.`,
    );
  } else {
    parts.push("No negative marking at all.");
  }
  const weakest = weakestSection(attempt.tallies);
  if (!test.section && weakest && (accuracy(attempt.tallies[weakest]) ?? 100) < 100) {
    parts.push(`${SECTION_BY_ID[weakest].name} had your lowest accuracy, so start there.`);
  }
  return parts.join(" ");
}

export default function Report({ test }: { test: PortalTest }) {
  const ready = useReady();
  const { attempts } = usePortal();
  const [filter, setFilter] = useState<Filter | null>(null);
  const history = attempts.filter((a) => a.testId === test.id);
  const attempt = history.at(-1);

  if (!ready) return <p className="pt-empty">Loading your result.</p>;
  if (!attempt) {
    return (
      <div className="pt-empty">
        <h1>No result yet</h1>
        <p>You have not finished “{test.title}” in this browser.</p>
        <Link className="pt-btn" href={`/portal/test/${test.id}`}>
          Take it now
        </Link>
      </div>
    );
  }

  const total = sumTallies(Object.values(attempt.tallies));
  const active: Filter = filter ?? (total.wrong > 0 ? "wrong" : total.blank > 0 ? "blank" : "all");
  const shown = test.questions.filter((q) => active === "all" || statusOf(q, attempt) === active);
  const previous = history.at(-2);
  const change = previous && total.marks - sumTallies(Object.values(previous.tallies)).marks;

  return (
    <>
      <section className="pt-result">
        <div className="pt-score">
          <h1>{test.title}</h1>
          <p>
            <b>{formatMarks(total.marks)}</b> out of {total.total}
          </p>
          {change !== undefined && (
            <p className="pt-muted">
              {change === 0
                ? "Same as last time."
                : `${formatMarks(Math.abs(change))} ${change > 0 ? "more" : "less"} than last time.`}
            </p>
          )}
        </div>
        <div>
          <p>{advice(attempt, test)}</p>
          <p className="pt-muted">
            {formatClock(attempt.secondsUsed)} used of {test.minutes}:00. Accuracy {accuracy(total) ?? 0}%.
          </p>
          <div className="pt-actions">
            <Link className="pt-btn" href="/portal">
              Back to today’s plan
            </Link>
            <Link className="pt-btn pt-btn-quiet" href={`/portal/test/${test.id}`}>
              Take it again
            </Link>
          </div>
        </div>
      </section>

      <section className="pt-block">
        <h2>By section</h2>
        <ul className="pt-omr-rows">
          {SECTIONS.filter((s) => attempt.tallies[s.id]).map((s) => {
            const tally = attempt.tallies[s.id]!;
            return (
              <li key={s.id}>
                <span>{s.name}</span>
                <Bubbles tally={tally} />
                <b>
                  {formatMarks(tally.marks)} / {tally.total}
                </b>
              </li>
            );
          })}
        </ul>
        <p className="pt-legend">
          <i data-mark="right" /> Right <i data-mark="wrong" /> Wrong <i data-mark="blank" /> Blank
        </p>
      </section>

      <section className="pt-block">
        <div className="pt-block-head">
          <h2>Review</h2>
          <div className="pt-filter" role="group" aria-label="Show">
            {(
              [
                ["wrong", `Wrong ${total.wrong}`],
                ["blank", `Blank ${total.blank}`],
                ["all", `All ${total.total}`],
              ] as const
            ).map(([key, label]) => (
              <button key={key} aria-pressed={active === key} onClick={() => setFilter(key)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {shown.length === 0 && <p className="pt-muted">Nothing here.</p>}
        <ol className="pt-review">
          {shown.map((q, i) => {
            const status = statusOf(q, attempt);
            const chosen = attempt.answers[q.id];
            const seconds = attempt.secondsByQuestion[q.id];
            const startsPassage = q.passage && q.passage.id !== shown[i - 1]?.passage?.id;
            return (
              <li key={q.id}>
                {startsPassage && (
                  <details className="pt-details">
                    <summary>Passage: {q.passage!.title}</summary>
                    <PassageView passage={q.passage!} />
                  </details>
                )}
                <p className="pt-qnum">
                  Question {test.questions.indexOf(q) + 1}, {SECTION_BY_ID[q.section].short}
                  {seconds !== undefined && `, ${Math.round(seconds)} s`}
                </p>
                <h3>{q.text}</h3>
                <ul className="pt-answers">
                  {q.options.map((option, o) => (
                    <li key={o} data-right={o === q.correct || undefined} data-wrong={(o === chosen && status === "wrong") || undefined}>
                      <i className="pt-omr">{LETTERS[o]}</i>
                      <span>
                        {option}
                        {o === q.correct && <em>Right answer</em>}
                        {o === chosen && status === "wrong" && <em>Your answer</em>}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="pt-why">{q.explanation}</p>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
