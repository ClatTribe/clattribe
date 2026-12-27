"use client";

import { useMemo, useState } from "react";
import { CARDS, DECKS, type DeckId } from "../content/cards";
import { dayKey, isDue, reviewCard, usePortal, useReady } from "../lib/store";

export default function CardReview() {
  const ready = useReady();
  const { cards, cardsReviewed } = usePortal();
  const [deck, setDeck] = useState<DeckId>("maxims");
  const [shown, setShown] = useState(false);

  // Overdue cards first, then new ones, in a steady order.
  const due = useMemo(
    () =>
      CARDS.filter((c) => c.deck === deck && isDue(cards[c.id])).sort((a, b) =>
        (cards[a.id]?.dueOn ?? "9999").localeCompare(cards[b.id]?.dueOn ?? "9999"),
      ),
    [cards, deck],
  );
  const card = due[0];
  const info = DECKS.find((d) => d.id === deck)!;

  const answer = (knewIt: boolean) => {
    setShown(false);
    reviewCard(card.id, knewIt);
  };

  return (
    <>
      <div className="pt-filter" role="group" aria-label="Deck">
        {DECKS.map((d) => (
          <button
            key={d.id}
            aria-pressed={d.id === deck}
            onClick={() => {
              setDeck(d.id);
              setShown(false);
            }}
          >
            {d.name} {ready ? CARDS.filter((c) => c.deck === d.id && isDue(cards[c.id])).length : ""}
          </button>
        ))}
      </div>

      {!card ? (
        <div className="pt-card pt-card-done">
          <h2>{info.name}: nothing due</h2>
          <p>Cards come back after 1, 3, 7, 16 and 35 days. Try another deck, or return tomorrow.</p>
        </div>
      ) : (
        <div className="pt-card" key={card.id}>
          <p className="pt-muted">{info.prompt}</p>
          <h2>{card.front}</h2>
          <div aria-live="polite" className="pt-card-back">
            {shown && (
              <>
                <p>{card.back}</p>
                {card.note && <p className="pt-muted">{card.note}</p>}
              </>
            )}
          </div>
          <div className="pt-actions">
            {shown ? (
              <>
                <button className="pt-btn" onClick={() => answer(true)}>
                  I knew it
                </button>
                <button className="pt-btn pt-btn-quiet" onClick={() => answer(false)}>
                  I missed it
                </button>
              </>
            ) : (
              <button className="pt-btn" onClick={() => setShown(true)}>
                Show the answer
              </button>
            )}
          </div>
        </div>
      )}
      <p className="pt-muted">{ready ? `${cardsReviewed[dayKey()] ?? 0} reviewed today.` : " "}</p>
    </>
  );
}
