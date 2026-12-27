"use client";
import { useId, useState } from "react";
import type { Question } from "./data";

const letters = ["a", "b", "c", "d"];

/* A CLAT-style question. Answering it runs a highlighter over the words that decide it. */
export default function PassageQuestion({ title, question }: { title: string; question: Question }) {
  const [picked, setPicked] = useState<number | null>(null);
  const askId = useId();
  const answered = picked !== null;
  const right = picked === question.answer;

  return (
    <div className={answered ? "ct-sheet is-answered" : "ct-sheet"}>
      <h3 className="ct-sheet-title">{title}</h3>
      <p className="ct-passage">
        {question.passage.map((part, i) =>
          part.key ? <mark key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>,
        )}
      </p>
      <p className="ct-ask" id={askId}>{question.ask}</p>
      <div className="ct-options" role="group" aria-labelledby={askId}>
        {question.options.map((option, i) => {
          const state =
            picked === i ? (right ? " is-right" : " is-wrong") : "";
          return (
            <button
              key={option.text}
              type="button"
              className={`ct-option${state}`}
              aria-pressed={picked === i}
              onClick={() => setPicked(i)}
            >
              <span className="ct-option-letter">({letters[i]})</span>
              <span>{option.text}</span>
            </button>
          );
        })}
      </div>
      <div className="ct-note" aria-live="polite">
        {answered ? (
          <p className={right ? "is-right" : "is-wrong"}>
            <strong>{right ? "Correct." : "Not this one."}</strong> {question.options[picked].note}
            {!right && " Read the highlighted words and try again."}
          </p>
        ) : (
          <p>Pick an answer to see which words in the passage decide it.</p>
        )}
      </div>
    </div>
  );
}
