"use client";

import { useState } from "react";
import Head from "../air1/sections/Head";
import { TOPICS } from "./static";
import type { SetKnown } from "./StoryList";
import type { Card } from "./progress";
import type { GkItem } from "./stories";

const STATIC_DECKS: { id: string; title: string; cards: Card[] }[] =
  TOPICS.map((t) => ({
    id: t.id, title: t.title,
    cards: t.items.map(([term, text]) => ({ id: `${t.id}:${term}`, front: t.ask(term), back: text })),
  }));

/** The newest stories are one deck, so that the news deck never grows too long to finish. */
const NEWEST = 40;
const newsDeck = (stories: GkItem[]) => ({ id: "news", title: "News", cards: stories.slice(0, NEWEST).map((s) => ({ id: s.id, front: s.q, back: s.a, note: s.title })) });

function Round({ cards, setKnown, onMissed, close }: { cards: Card[]; setKnown: SetKnown; onMissed: (card: Card) => void; close: () => void }) {
  // A missed card goes to the back of the queue, so the round ends when every card is known.
  const [queue, setQueue] = useState(cards);
  const [open, setOpen] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const card = queue[0];

  const answer = (knew: boolean) => {
    setKnown((k) => (knew ? [...new Set([...k, card.id])] : k.filter((x) => x !== card.id)));
    if (!knew) {
      setMissed((m) => [...new Set([...m, card.id])]);
      onMissed(card);
    }
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), card]);
    setOpen(false);
  };

  if (!card) return (
    <div className="a-test a-panel a-dark" role="status">
      <h2>You got through all {cards.length}</h2>
      <p>{missed.length ? `${missed.length} took more than one try. They will be in your revision tomorrow.` : "You knew every one the first time."}</p>
      <button className="a-btn" onClick={close}>Choose another set</button>
    </div>
  );
  return (
    <div className="a-test a-panel a-dark">
      <p className="a-sub">{queue.length} {queue.length === 1 ? "card" : "cards"} left</p>
      <h2>{card.front}</h2>
      <div aria-live="polite">{open && <><p className="a-test-answer">{card.back}</p>{card.note && <p className="a-sub">From: {card.note}</p>}</>}</div>
      <div className="a-test-acts">
        {open
          ? <><button className="a-btn" onClick={() => answer(true)}>I knew it</button><button className="a-btn a-btn-2" onClick={() => answer(false)}>Not yet</button></>
          : <button className="a-btn" onClick={() => setOpen(true)}>Show answer</button>}
        <button className="a-link" onClick={close}>Stop</button>
      </div>
    </div>
  );
}

export default function Flashcards({ stories, known, setKnown, missed }: { stories: GkItem[]; known: string[]; setKnown: SetKnown; missed: (card: Card) => void }) {
  const [round, setRound] = useState<Card[] | null>(null);
  return (
    <section>
      <Head title="Flashcards" lead="Say the answer before you look. Cards you miss come round again." people={[5, 8]} />
      {round ? <Round cards={round} setKnown={setKnown} onMissed={missed} close={() => setRound(null)} /> : (
        <ul className="g-decks">
          {[newsDeck(stories), ...STATIC_DECKS].map((d) => {
            const left = d.cards.filter((c) => !known.includes(c.id));
            const done = d.cards.length - left.length;
            return (
              <li key={d.id} className="a-panel">
                <h2>{d.title}</h2>
                <p className="a-sub">{done} of {d.cards.length} known</p>
                <span className="g-bar" aria-hidden="true"><i style={{ width: `${(done / d.cards.length) * 100}%` }} /></span>
                <button className={left.length ? "a-btn" : "a-btn a-btn-2"} aria-label={`${left.length ? "Start" : "Repeat"} ${d.title}`}
                  onClick={() => setRound(left.length ? left : d.cards)}>{left.length ? "Start" : "Repeat"}</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
