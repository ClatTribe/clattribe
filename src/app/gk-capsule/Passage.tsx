"use client";

import { useRef, useState } from "react";
import { fmtDate } from "../air1/lib";
import type { Edition } from "./editions";
import type { Picks } from "./progress";

const marks = (picks: Picks, edition: Edition) =>
  edition.passage.questions.reduce((sum, q, i) => sum + (picks[i] === q.answer ? 1 : picks[i] === null ? 0 : -0.25), 0);

/** A result to send to friends. Yellow is right, black is wrong, white was left blank. */
function shareText(edition: Edition, picks: Picks, streak: number) {
  const row = edition.passage.questions.map((q, i) => (picks[i] === q.answer ? "🟨" : picks[i] === null ? "⬜" : "⬛")).join("");
  const right = edition.passage.questions.filter((q, i) => picks[i] === q.answer).length;
  return [
    `CLATutor GK capsule, ${fmtDate(edition.date, false)}`,
    `${row} ${right} out of ${picks.length}${streak > 1 ? `, ${streak} days in a row` : ""}`,
    `“${edition.passage.title}”. Can you beat it?`,
    "https://clattribe.vercel.app/gk-capsule",
  ].join("\n");
}

/** The day's passage and its five questions, answered together and marked like CLAT. */
export default function Passage({ edition, done, streak, onFinish, next }: {
  edition: Edition;
  done?: Picks;
  streak: number;
  onFinish: (picks: Picks) => void;
  next: React.ReactNode;
}) {
  const { passage } = edition;
  const [picks, setPicks] = useState<Picks>(() => passage.questions.map(() => null));
  const result = useRef<HTMLDivElement>(null);
  const shown = done ?? picks;
  const left = picks.filter((p) => p === null).length;

  const check = () => {
    onFinish(picks);
    requestAnimationFrame(() => {
      result.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      result.current?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="g-passage">
      <div ref={result} tabIndex={-1} className="g-score-wrap">
        {done && (
          <div className="g-score a-panel a-dark" role="status">
            <p className="a-big">{marks(done, edition)}<small> out of {passage.questions.length}</small></p>
            <div>
              <p>The marking is the same as CLAT: 1 for a right answer, minus 0.25 for a wrong one. {done.some((p, i) => p !== passage.questions[i].answer) ? "The ones you missed will come back in your revision." : "You got every one."}</p>
              <div className="a-test-acts">
                {next}
                <a className="a-btn a-btn-2" href={`https://wa.me/?text=${encodeURIComponent(shareText(edition, done, streak))}`} target="_blank" rel="noopener noreferrer">Challenge a friend</a>
              </div>
            </div>
          </div>
        )}
      </div>
      <article className="a-panel g-text">
        <h2>{passage.title}</h2>
        {passage.text.map((t) => <p key={t}>{t}</p>)}
        <p className="a-sub">Written by CLATutor from <a href={passage.source[1]} target="_blank" rel="noopener noreferrer">{passage.source[0]}</a></p>
      </article>
      <ol className="g-asks">
        {passage.questions.map((item, n) => (
          <li key={item.q} className="a-panel">
            <h3 id={`gk-q${n}`}><span>{n + 1}</span>{item.q}</h3>
            <div className="g-options" role="group" aria-labelledby={`gk-q${n}`}>
              {item.options.map((o, i) => {
                const picked = shown[n] === i;
                return (
                  <button key={o} disabled={!!done} aria-pressed={picked}
                    onClick={() => setPicks((all) => all.map((p, at) => (at === n ? (p === i ? null : i) : p)))}
                    data-state={!done ? (picked ? "picked" : undefined) : i === item.answer ? "right" : picked ? "wrong" : "rest"}>
                    <span>{o}</span>
                    {done && i === item.answer && <b>Right answer</b>}
                    {done && picked && i !== item.answer && <b>Your answer</b>}
                  </button>
                );
              })}
            </div>
            {done && <p className="a-behind">{item.why}</p>}
          </li>
        ))}
      </ol>
      {!done && (
        <div className="g-check">
          <button className="a-btn" disabled={left === passage.questions.length} onClick={check}>Check my answers</button>
          <p className="a-sub">{left === passage.questions.length ? "Answer at least one question first." : left ? `${left} left blank. A blank costs nothing.` : "All five answered."}</p>
        </div>
      )}
    </div>
  );
}
