"use client";

import { useState } from "react";
import { fmtDate, useStored } from "../air1/lib";
import Head from "../air1/sections/Head";
import { QUIZ } from "./quiz";
import type { Edition, Question } from "./editions";
import type { GkItem } from "./stories";

const marks = (right: number, wrong: number) => right - wrong * 0.25;

type Asked = Question & { source: [name: string, url: string] };
interface Paper { id: string; title: string; about: string; questions: Asked[] }

/** Up to 15 questions from a run of days, spread evenly so that every day is in it. */
function fromDays(id: string, title: string, days: Edition[]): Paper {
  const all = days.flatMap((d) => d.passage.questions.map((q, i) => ({ ...q, source: d.passage.source, i })));
  const questions = all.sort((a, b) => a.i - b.i).slice(0, 15);
  const span = days.length > 1 ? `${fmtDate(days[days.length - 1].date, false)} to ${fmtDate(days[0].date, false)}` : fmtDate(days[0].date, false);
  return { id: `${id}-${days[0].date}`, title, about: `Questions from the daily passages, ${span}.`, questions };
}

export default function Quiz({ editions, stories, readNews }: { editions: Edition[]; stories: GkItem[]; readNews: () => void }) {
  const [paper, setPaper] = useState<Paper | null>(null);
  const papers: Paper[] = [
    fromDays("week", "The last seven days", editions.slice(0, 7)),
    ...(editions.length > 10 ? [fromDays("month", "The last month", editions)] : []),
    { id: "first", title: "2026 in review", about: "The year’s bigger stories, and the law behind them.", questions: QUIZ.flatMap((q) => {
      const story = stories.find((s) => s.id === q.story);
      return story ? [{ ...q, source: story.source }] : [];
    }) },
  ];
  return (
    <section>
      <Head title="Quiz" lead={paper ? `${paper.title}. ${paper.questions.length} questions, marked like CLAT: 1 for a right answer, minus 0.25 for a wrong one.` : "Test a week at a time. Marked like CLAT: 1 for a right answer, minus 0.25 for a wrong one."} people={[7, 3]} />
      {paper ? <Round key={paper.id} paper={paper} readNews={readNews} close={() => setPaper(null)} /> : (
        <ul className="g-decks">
          {papers.map((p) => (
            <li key={p.id} className="a-panel">
              <h2>{p.title}</h2>
              <p className="a-sub">{p.about}</p>
              <button className="a-btn" aria-label={`Start: ${p.title}`} onClick={() => setPaper(p)}>Start {p.questions.length} questions</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Round({ paper, readNews, close }: { paper: Paper; readNews: () => void; close: () => void }) {
  const { questions } = paper;
  const [at, setAt] = useState(0);
  /** The option chosen for each question so far; null means skipped. */
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [best, setBest] = useStored<number | null>(`gk-quiz-best:${paper.id}`, null);
  const item = questions[at];
  const answered = picks.length > at;
  const pick = picks[at];
  const right = picks.filter((p, i) => p === questions[i].answer).length;
  const wrong = picks.filter((p, i) => p !== null && p !== questions[i].answer).length;

  const next = () => {
    if (at === questions.length - 1) setBest((b) => Math.max(b ?? -Infinity, marks(right, wrong)));
    setAt(at + 1);
  };
  const review = questions.filter((q, i) => picks[i] !== q.answer);

  return (
    <>
      {item ? (
        <div className="g-quiz a-panel">
          <p className="a-sub">Question {at + 1} of {questions.length}{best !== null && at === 0 && `. Your best is ${best} marks.`}</p>
          <h2>{item.q}</h2>
          <ol className="g-options">
            {item.options.map((o, i) => (
              <li key={o}>
                <button disabled={answered} onClick={() => setPicks([...picks, i])}
                  data-state={!answered ? undefined : i === item.answer ? "right" : i === pick ? "wrong" : "rest"}>
                  <span>{o}</span>
                  {answered && i === item.answer && <b>Right answer</b>}
                  {answered && i === pick && i !== item.answer && <b>Your answer</b>}
                </button>
              </li>
            ))}
          </ol>
          <div aria-live="polite">{answered && <p className="a-behind">{item.why} <a href={item.source[1]} target="_blank" rel="noopener noreferrer">{item.source[0]}</a></p>}</div>
          <div className="a-test-acts">
            {answered
              ? <button className="a-btn" onClick={next}>{at === questions.length - 1 ? "See my score" : "Next question"}</button>
              : <button className="a-btn a-btn-2" onClick={() => setPicks([...picks, null])}>Skip this one</button>}
          </div>
        </div>
      ) : (
        <div className="g-result">
          <div className="a-test a-panel a-dark" role="status">
            <p className="a-big">{marks(right, wrong)}<small> out of {questions.length}</small></p>
            <p>{right} right, {wrong} wrong, {questions.length - right - wrong} skipped. Best so far: {best ?? marks(right, wrong)}.</p>
            <div className="a-test-acts">
              <button className="a-btn" onClick={() => { setAt(0); setPicks([]); }}>Try again</button>
              <button className="a-link" onClick={close}>Choose another quiz</button>
              <button className="a-btn a-btn-2" onClick={readNews}>Read today’s capsule</button>
            </div>
          </div>
          {review.length > 0 && (
            <div className="a-panel">
              <h2>Look at these again</h2>
              <ul className="g-review">
                {review.map((q) => <li key={q.q}><h3>{q.q}</h3><p>{q.options[q.answer]}. {q.why}</p></li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  );
}
