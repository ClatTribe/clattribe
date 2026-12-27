"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Flag, X } from "lucide-react";
import { SECTION_BY_ID } from "../content/exam";
import type { PortalTest } from "../content/types";
import { formatClock, scoreBySection } from "../lib/scoring";
import { getDraft, recordAttempt, saveDraft, usePortal, useReady, type Draft } from "../lib/store";
import { EASE } from "./Motion";
import PassageView from "./PassageView";

const LETTERS = ["A", "B", "C", "D"];
const SAVE_EVERY_SECONDS = 5;

function newDraft(test: PortalTest): Draft {
  return {
    testId: test.id,
    startedAt: Date.now(),
    secondsLeft: test.minutes * 60,
    answers: {},
    marked: [],
    secondsByQuestion: {},
    index: 0,
  };
}

export default function TestRunner({ test }: { test: PortalTest }) {
  const ready = useReady();
  const { attempts } = usePortal();
  const [draft, setDraft] = useState<Draft | null>(null);

  if (draft) return <Running test={test} initial={draft} />;

  const saved = ready ? getDraft(test.id) : undefined;
  const taken = attempts.some((a) => a.testId === test.id);
  const sections = [...new Set(test.questions.map((q) => q.section))];

  return (
    <main className="pt-intro">
      <Link href="/portal/practice" className="pt-back">
        <ArrowLeft size={16} aria-hidden /> Practice
      </Link>
      <h1>{test.title}</h1>
      <p>{test.blurb}</p>
      <dl className="pt-facts">
        <div>
          <dt>Questions</dt>
          <dd>{test.questions.length}</dd>
        </div>
        <div>
          <dt>Minutes</dt>
          <dd>{test.minutes}</dd>
        </div>
        <div>
          <dt>Right answer</dt>
          <dd>+1</dd>
        </div>
        <div>
          <dt>Wrong answer</dt>
          <dd>−0.25</dd>
        </div>
      </dl>
      {sections.length > 1 && (
        <p>
          {sections
            .map((id) => `${SECTION_BY_ID[id].short} ${test.questions.filter((q) => q.section === id).length}`)
            .join(", ")}
          . Move between sections in any order, as in the exam.
        </p>
      )}
      <p>
        Click a sentence in a passage to highlight it. If you close the page, the clock stops and your answers are kept.
      </p>
      <div className="pt-actions">
        {saved ? (
          <>
            <button className="pt-btn" onClick={() => setDraft(saved)}>
              Resume with {formatClock(saved.secondsLeft)} left
            </button>
            <button className="pt-btn pt-btn-quiet" onClick={() => setDraft(newDraft(test))}>
              Start again
            </button>
          </>
        ) : (
          <button className="pt-btn" disabled={!ready} onClick={() => setDraft(newDraft(test))}>
            Start the clock
          </button>
        )}
        {taken && (
          <Link className="pt-btn pt-btn-quiet" href={`/portal/report/${test.id}`}>
            See last result
          </Link>
        )}
      </div>
    </main>
  );
}

function Running({ test, initial }: { test: PortalTest; initial: Draft }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const finished = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const questionPane = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  /** 1 when moving forward through the paper, -1 when moving back. */
  const [direction, setDirection] = useState(1);

  const question = test.questions[draft.index];
  const chosen = draft.answers[question.id];
  const answered = Object.keys(draft.answers).length;
  const isLast = draft.index === test.questions.length - 1;

  const finish = useCallback(
    (d: Draft) => {
      if (finished.current) return;
      finished.current = true;
      recordAttempt({
        id: `${test.id}-${d.startedAt}`,
        testId: test.id,
        finishedAt: Date.now(),
        secondsUsed: Math.round(test.minutes * 60 - d.secondsLeft),
        answers: d.answers,
        secondsByQuestion: d.secondsByQuestion,
        tallies: scoreBySection(test.questions, d.answers),
      });
      router.replace(`/portal/report/${test.id}`);
    },
    [router, test],
  );

  // Measure real elapsed time: browsers slow timers down in background tabs.
  useEffect(() => {
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = (now - last) / 1000;
      last = now;
      setDraft((d) => {
        const id = test.questions[d.index].id;
        return {
          ...d,
          secondsLeft: Math.max(0, d.secondsLeft - elapsed),
          secondsByQuestion: { ...d.secondsByQuestion, [id]: (d.secondsByQuestion[id] ?? 0) + elapsed },
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [test]);

  const latest = useRef(draft);
  useEffect(() => {
    latest.current = draft;
    if (draft.secondsLeft <= 0) finish(draft);
  }, [draft, finish]);

  const saveSlot = Math.floor(draft.secondsLeft / SAVE_EVERY_SECONDS);
  useEffect(() => {
    if (!finished.current) saveDraft(latest.current);
  }, [saveSlot, draft.answers, draft.marked, draft.index]);

  // On a phone the answer sheet scrolls sideways: keep the current question in view.
  useEffect(() => {
    const strip = sheet.current;
    const bubble = strip?.children[draft.index] as HTMLElement | undefined;
    if (strip && bubble) strip.scrollTo({ left: bubble.offsetLeft - strip.clientWidth / 2 });
  }, [draft.index]);

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= test.questions.length) return;
      setDirection(index < latest.current.index ? -1 : 1);
      setDraft((d) => ({ ...d, index }));
      questionPane.current?.scrollTo({ top: 0 });
    },
    [test],
  );

  const choose = useCallback(
    (option: number) =>
      setDraft((d) => {
        const id = test.questions[d.index].id;
        const answers = { ...d.answers };
        if (answers[id] === option) delete answers[id];
        else answers[id] = option;
        return { ...d, answers };
      }),
    [test],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialog.current?.open || e.metaKey || e.ctrlKey || e.altKey) return;
      const option = LETTERS.indexOf(e.key.toUpperCase());
      if (option >= 0) choose(option);
      else if (e.key === "ArrowRight") goTo(latest.current.index + 1);
      else if (e.key === "ArrowLeft") goTo(latest.current.index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, goTo]);

  const toggleMark = () =>
    setDraft((d) => ({
      ...d,
      marked: d.marked.includes(question.id) ? d.marked.filter((id) => id !== question.id) : [...d.marked, question.id],
    }));

  const low = draft.secondsLeft < 60;
  const isMarked = draft.marked.includes(question.id);

  return (
    <div className="pt-run" data-passage={question.passage ? "yes" : "no"}>
      <header className="pt-run-top">
        <Link href="/portal/practice" className="pt-icon" aria-label="Leave the test. Your answers are kept.">
          <X size={20} aria-hidden />
        </Link>
        <strong>{SECTION_BY_ID[question.section].name}</strong>
        <span className="pt-clock" data-low={low || undefined} role="timer" aria-label="Time left">
          {formatClock(draft.secondsLeft)}
        </span>
        <button className="pt-btn" onClick={() => dialog.current?.showModal()}>
          Finish
        </button>
        <i className="pt-run-bar" style={{ transform: `scaleX(${answered / test.questions.length})` }} />
      </header>

      {question.passage && (
        <div className="pt-run-passage pt-paper" key={question.passage.id} tabIndex={0} aria-label="Passage">
          <PassageView passage={question.passage} highlightable />
        </div>
      )}

      <div className="pt-run-question pt-paper" ref={questionPane}>
        <motion.div
          key={question.id}
          initial={{ x: direction * 48, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <p className="pt-qnum">
            Question {draft.index + 1} of {test.questions.length}
          </p>
          <h1 className="pt-qtext" id="pt-question">
            {question.text}
          </h1>
          <div role="radiogroup" aria-labelledby="pt-question" className="pt-options">
            {question.options.map((option, i) => (
              <button key={i} role="radio" aria-checked={chosen === i} onClick={() => choose(i)}>
                <i className="pt-omr" aria-hidden>
                  {LETTERS[i]}
                </i>
                <span>{option}</span>
              </button>
            ))}
          </div>
        </motion.div>
        <div className="pt-run-nav">
          <button className="pt-btn pt-btn-quiet" onClick={() => goTo(draft.index - 1)} disabled={draft.index === 0}>
            <ArrowLeft size={16} aria-hidden /> Back
          </button>
          <button className="pt-btn pt-btn-quiet" aria-pressed={isMarked} onClick={toggleMark}>
            <Flag size={16} aria-hidden fill={isMarked ? "currentColor" : "none"} /> {isMarked ? "Marked" : "Mark"}
          </button>
          {isLast ? (
            <button className="pt-btn" onClick={() => dialog.current?.showModal()}>
              Finish
            </button>
          ) : (
            <button className="pt-btn" onClick={() => goTo(draft.index + 1)}>
              Next <ArrowRight size={16} aria-hidden />
            </button>
          )}
        </div>
      </div>

      <nav className="pt-sheet" ref={sheet} aria-label="Answer sheet">
        {test.questions.map((q, i) => (
          <button
            key={q.id}
            onClick={() => goTo(i)}
            aria-current={i === draft.index ? "true" : undefined}
            aria-label={`Question ${i + 1}, ${draft.answers[q.id] === undefined ? "not answered" : "answered"}${
              draft.marked.includes(q.id) ? ", marked" : ""
            }`}
            data-answered={draft.answers[q.id] !== undefined || undefined}
            data-marked={draft.marked.includes(q.id) || undefined}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      <dialog ref={dialog} className="pt-dialog" aria-labelledby="pt-finish-title">
        <h2 id="pt-finish-title">Finish this test?</h2>
        <p>
          You have answered {answered} of {test.questions.length}
          {draft.marked.length > 0 && ` and marked ${draft.marked.length} to come back to`}. Blank answers cost nothing.
        </p>
        <div className="pt-actions">
          <button className="pt-btn" onClick={() => finish(latest.current)}>
            Finish and see result
          </button>
          <button className="pt-btn pt-btn-quiet" onClick={() => dialog.current?.close()}>
            Keep going
          </button>
        </div>
      </dialog>
    </div>
  );
}
