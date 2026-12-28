"use client";

import { useState } from "react";
import type { Card, Progress } from "./progress";

/** Cards from earlier capsules that are due today. Each comes back after a longer gap every time it is known. */
export default function Revise({ progress, next }: { progress: Progress; next: React.ReactNode }) {
  // The round is fixed when it opens, because answering a card takes it off today's list.
  const [round, setRound] = useState<Card[] | null>(null);
  const [at, setAt] = useState(0);
  const [knew, setKnew] = useState(0);
  const [open, setOpen] = useState(false);
  const { due } = progress;
  const card = round?.[at];

  if (!round) return (
    <div className="a-test a-panel a-dark">
      <h2>{due.length ? `${due.length} ${due.length === 1 ? "card is" : "cards are"} due today` : "Nothing to revise today"}</h2>
      <p>{due.length
        ? "They come from capsules you have read and questions you missed. A card you know comes back after 3 days, then 7, then 16. A card you miss comes back tomorrow."
        : "Finish a capsule and its cards start coming back tomorrow, a few at a time, so that you still know them in December."}</p>
      <div className="a-test-acts">{due.length ? <button className="a-btn" onClick={() => { setRound(due); setAt(0); setKnew(0); }}>Start revising</button> : next}</div>
    </div>
  );
  if (!card) return (
    <div className="a-test a-panel a-dark" role="status">
      <h2>Revision done for today</h2>
      <p>You knew {knew} of {round.length}.{knew < round.length && " The rest come back tomorrow."}</p>
      <div className="a-test-acts">{next}</div>
    </div>
  );
  const answer = (right: boolean) => {
    progress.answer(card.id, right);
    if (right) setKnew(knew + 1);
    setOpen(false);
    setAt(at + 1);
  };
  return (
    <div className="a-test a-panel a-dark">
      <p className="a-sub">{at + 1} of {round.length}</p>
      <h2>{card.front}</h2>
      <div aria-live="polite">{open && <><p className="a-test-answer">{card.back}</p>{card.note && <p className="a-sub">From: {card.note}</p>}</>}</div>
      <div className="a-test-acts">
        {open
          ? <><button className="a-btn" onClick={() => answer(true)}>I knew it</button><button className="a-btn a-btn-2" onClick={() => answer(false)}>Not yet</button></>
          : <button className="a-btn" onClick={() => setOpen(true)}>Show answer</button>}
      </div>
    </div>
  );
}
