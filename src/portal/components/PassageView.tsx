"use client";

import { useState } from "react";
import type { Passage } from "../content/types";

const SENTENCE = /[^.!?]+(?:[.!?]+[”’'")\]]*|$)\s*/g;
const ENDS_IN_ABBREVIATION = /(?:\b(?:v|vs|Dr|Mr|Mrs|Ms|Art|No|Retd|Sec|[A-Za-z])\.\)?|\(\w+)\s*$/;

/** Split a paragraph into sentences, keeping "Dr." and "Prakash Singh v. Union" whole. */
export function splitSentences(paragraph: string): string[] {
  const sentences: string[] = [];
  for (const piece of paragraph.match(SENTENCE) ?? [paragraph]) {
    const previous = sentences.at(-1);
    if (previous !== undefined && ENDS_IN_ABBREVIATION.test(previous)) {
      sentences[sentences.length - 1] = previous + piece;
    } else {
      sentences.push(piece);
    }
  }
  return sentences;
}

export default function PassageView({ passage, highlightable = false }: { passage: Passage; highlightable?: boolean }) {
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (key: string) => {
    // Dragging to select text should not also mark the sentence.
    if (window.getSelection()?.toString()) return;
    setMarked((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  };

  return (
    <article className="pt-passage">
      <h2>{passage.title}</h2>
      {passage.body.map((paragraph, p) => (
        <p key={p}>
          {highlightable
            ? splitSentences(paragraph).map((sentence, s) => {
                const key = `${p}-${s}`;
                return (
                  <span
                    key={s}
                    className="pt-sentence"
                    data-marked={marked.has(key) || undefined}
                    onClick={() => toggle(key)}
                  >
                    {sentence}
                  </span>
                );
              })
            : paragraph}
        </p>
      ))}
      {passage.table && (
        <div className="pt-scroll">
          <table className="pt-data">
            <thead>
              <tr>
                {passage.table.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {passage.table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={i}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {passage.sources && (
        <p className="pt-source">
          Facts from{" "}
          {passage.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
          .
        </p>
      )}
    </article>
  );
}
