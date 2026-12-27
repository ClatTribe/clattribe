"use client";

import Link from "next/link";
import { useRef } from "react";
import { SECTIONS, SECTION_BY_ID } from "../content/exam";
import type { Question } from "../content/types";
import { accuracy, formatMarks, sumTallies } from "../lib/scoring";
import { clearProgress, usePortal, useReady } from "../lib/store";
import { mergeTallies } from "./Dashboard";
import { CountUp } from "./Motion";

export interface ProgressTest {
  id: string;
  title: string;
  questions: Omit<Question, "passage">[];
}

const percent = (n: number) => `${Math.round(n)}%`;
const DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function Progress({ tests }: { tests: ProgressTest[] }) {
  const ready = useReady();
  const { attempts } = usePortal();
  const dialog = useRef<HTMLDialogElement>(null);

  if (!ready) return <p className="pt-empty">Loading your progress.</p>;
  if (attempts.length === 0) {
    return (
      <div className="pt-empty">
        <h1>Progress</h1>
        <p>Your results and mistakes collect here. Start with the diagnostic.</p>
        <Link className="pt-btn" href="/portal/test/diagnostic">
          Take the diagnostic
        </Link>
      </div>
    );
  }

  const testById = new Map(tests.map((t) => [t.id, t]));
  const tallies = mergeTallies(attempts);
  // Only the latest attempt counts, so a mistake leaves the list once it is put right.
  const latest = new Map(attempts.map((a) => [a.testId, a]));
  const mistakes = [...latest.values()].flatMap((a) =>
    (testById.get(a.testId)?.questions ?? [])
      .filter((q) => a.answers[q.id] !== undefined && a.answers[q.id] !== q.correct)
      .map((q) => ({ q, chosen: a.answers[q.id], test: testById.get(a.testId)! })),
  );

  return (
    <>
      <header className="pt-bleed pt-head">
        <h1>Progress</h1>
      </header>
      <section>
        <h2>Accuracy by section</h2>
        <table className="pt-table">
          <thead>
            <tr>
              <th scope="col">Section</th>
              <th scope="col">Attempted</th>
              <th scope="col">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {SECTIONS.map((s) => {
              const tally = tallies[s.id];
              const value = accuracy(tally);
              return (
                <tr key={s.id}>
                  <th scope="row">{s.name}</th>
                  <td>{tally ? tally.correct + tally.wrong : 0}</td>
                  <td>
                    <div className="pt-meter">
                      <span className="pt-bar" data-empty={value === null || undefined}>
                        <i style={{ width: `${value ?? 0}%` }} />
                      </span>
                      <b>{value === null ? "Not tried" : <CountUp value={value} format={percent} />}</b>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="pt-block">
        <div className="pt-block-head">
          <h2>Mistakes to fix</h2>
          <p>
            {mistakes.length === 0
              ? "None left. Retake a test or try a new one."
              : "A mistake leaves this list when you retake the test and get it right."}
          </p>
        </div>
        {mistakes.map(({ q, chosen, test }) => (
          <details className="pt-details" key={q.id}>
            <summary>
              <span>{q.text}</span>
              <small>
                {SECTION_BY_ID[q.section].short}, {test.title}
              </small>
            </summary>
            <p>
              <b>You chose:</b> {q.options[chosen]}
            </p>
            <p>
              <b>Right answer:</b> {q.options[q.correct]}
            </p>
            <p className="pt-why">{q.explanation}</p>
            <Link href={`/portal/report/${test.id}`}>See it with the passage</Link>
          </details>
        ))}
      </section>

      <section className="pt-block">
        <h2>Tests taken</h2>
        <ul className="pt-list">
          {[...attempts].reverse().map((a) => {
            const total = sumTallies(Object.values(a.tallies));
            const isLatest = latest.get(a.testId) === a;
            const row = (
              <>
                <span className="pt-row-main">
                  <strong>{testById.get(a.testId)?.title ?? "Removed test"}</strong>
                  <span>{DATE.format(a.finishedAt)}</span>
                </span>
                <span className="pt-row-state">
                  {formatMarks(total.marks)} / {total.total}
                </span>
              </>
            );
            return (
              <li key={a.id}>
                {isLatest && testById.has(a.testId) ? (
                  <Link className="pt-row" href={`/portal/report/${a.testId}`}>
                    {row}
                  </Link>
                ) : (
                  <div className="pt-row">{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <button className="pt-btn pt-btn-quiet" onClick={() => dialog.current?.showModal()}>
        Clear my progress
      </button>
      <dialog ref={dialog} className="pt-dialog" aria-labelledby="pt-clear-title">
        <h2 id="pt-clear-title">Clear your progress?</h2>
        <p>Every result, flashcard and unfinished test in this browser will be deleted. This cannot be undone.</p>
        <div className="pt-actions">
          <button
            className="pt-btn"
            onClick={() => {
              dialog.current?.close();
              clearProgress();
            }}
          >
            Clear progress
          </button>
          <button className="pt-btn pt-btn-quiet" onClick={() => dialog.current?.close()}>
            Keep it
          </button>
        </div>
      </dialog>
    </>
  );
}
