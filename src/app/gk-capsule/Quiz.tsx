"use client";

import { useState } from "react";
import { useStored } from "../air1/lib";
import Head from "../air1/sections/Head";
import { QUIZ } from "./quiz";
import { GK } from "./stories";

const marks = (right: number, wrong: number) => right - wrong * 0.25;

export default function Quiz({ readNews }: { readNews: () => void }) {
  const [at, setAt] = useState(0);
  /** The option chosen for each question so far; null means skipped. */
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [best, setBest] = useStored<number | null>("gk-quiz-best", null);
  const item = QUIZ[at];
  const answered = picks.length > at;
  const pick = picks[at];
  const right = picks.filter((p, i) => p === QUIZ[i].answer).length;
  const wrong = picks.filter((p, i) => p !== null && p !== QUIZ[i].answer).length;

  const next = () => {
    if (at === QUIZ.length - 1) setBest((b) => Math.max(b ?? -Infinity, marks(right, wrong)));
    setAt(at + 1);
  };
  const story = item && GK.find((s) => s.id === item.story);
  const review = QUIZ.filter((q, i) => picks[i] !== q.answer);

  return (
    <section>
      <Head title="Quiz" lead={`${QUIZ.length} questions from the capsule, marked like CLAT: 1 for a right answer, minus 0.25 for a wrong one.`} people={[7, 3]} />
      {item && story ? (
        <div className="g-quiz a-panel">
          <p className="a-sub">Question {at + 1} of {QUIZ.length}{best !== null && at === 0 && `. Your best is ${best} marks.`}</p>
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
          <div aria-live="polite">{answered && <p className="a-behind">{item.why} <a href={story.source[1]} target="_blank" rel="noopener noreferrer">{story.source[0]}</a></p>}</div>
          <div className="a-test-acts">
            {answered
              ? <button className="a-btn" onClick={next}>{at === QUIZ.length - 1 ? "See my score" : "Next question"}</button>
              : <button className="a-btn a-btn-2" onClick={() => setPicks([...picks, null])}>Skip this one</button>}
          </div>
        </div>
      ) : (
        <div className="g-result">
          <div className="a-test a-panel a-dark" role="status">
            <p className="a-big">{marks(right, wrong)}<small> out of {QUIZ.length}</small></p>
            <p>{right} right, {wrong} wrong, {QUIZ.length - right - wrong} skipped. Best so far: {best ?? marks(right, wrong)}.</p>
            <div className="a-test-acts">
              <button className="a-btn" onClick={() => { setAt(0); setPicks([]); }}>Try again</button>
              <button className="a-btn a-btn-2" onClick={readNews}>Read the news</button>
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
    </section>
  );
}
