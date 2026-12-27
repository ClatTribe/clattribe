"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { CARDS, DECKS, type DeckId } from "../content/cards";
import { dayKey, isDue, reviewCard, usePortal, useReady } from "../lib/store";
import { EASE, Tabs } from "./Motion";

export default function CardReview() {
  const ready = useReady();
  const { cards, cardsReviewed } = usePortal();
  const [deck, setDeck] = useState<DeckId>("maxims");
  const [shown, setShown] = useState(false);
  /** Which way the last card left: right if known, left if missed. */
  const [away, setAway] = useState(1);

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
    setAway(knewIt ? 1 : -1);
    setShown(false);
    reviewCard(card.id, knewIt);
  };

  return (
    <>
      <Tabs
        label="Deck"
        value={deck}
        onChange={(id) => {
          setDeck(id);
          setShown(false);
        }}
        tabs={DECKS.map((d) => ({
          id: d.id,
          label: d.name,
          count: ready ? CARDS.filter((c) => c.deck === d.id && isDue(cards[c.id])).length : undefined,
        }))}
      />

      <div className="pt-deck" data-left={Math.min(due.length, 3)}>
        <AnimatePresence initial={false} custom={away} mode="popLayout">
          {!card ? (
            <motion.div key={`${deck}-done`} className="pt-card-done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2>{info.name}: nothing due</h2>
              <p>Cards come back after 1, 3, 7, 16 and 35 days. Try another deck, or return tomorrow.</p>
            </motion.div>
          ) : (
            <motion.div
              key={card.id}
              className="pt-card"
              custom={away}
              variants={{
                enter: { y: 26, scale: 0.94, opacity: 0 },
                rest: { y: 0, scale: 1, opacity: 1 },
                leave: (side: number) => ({ x: side * 520, rotate: side * 14, opacity: 0 }),
              }}
              initial="enter"
              animate="rest"
              exit="leave"
              transition={{ duration: 0.5, ease: EASE }}
            >
              <motion.div
                className="pt-card-turn"
                animate={{ rotateY: shown ? 180 : 0 }}
                transition={{ duration: 0.65, ease: EASE }}
              >
                <div className="pt-card-front" inert={shown}>
                  <p>{info.prompt}</p>
                  <h2>{card.front}</h2>
                  <button className="pt-btn" onClick={() => setShown(true)}>
                    Show the answer
                  </button>
                </div>
                <div className="pt-card-back" inert={!shown} aria-live="polite">
                  {shown && (
                    <>
                      <p>{card.front}</p>
                      <h2>{card.back}</h2>
                      {card.note && <p>{card.note}</p>}
                      <div className="pt-actions">
                        <button className="pt-btn" onClick={() => answer(true)}>
                          I knew it
                        </button>
                        <button className="pt-btn pt-btn-quiet" onClick={() => answer(false)}>
                          I missed it
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="pt-muted">{ready ? `${cardsReviewed[dayKey()] ?? 0} reviewed today.` : " "}</p>
    </>
  );
}
