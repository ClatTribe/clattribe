"use client";

import { useEffect, useRef, useState } from "react";
import { fmtDate } from "../air1/lib";
import type { GkItem } from "./stories";

/** Plays the recordings of stories, one after another. Takes the file name of each, by story id; some stories have none. */
export function useReader(recorded: Record<string, string>) {
  const [reading, setReading] = useState<string | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => player.current?.pause(), []);

  const stop = () => {
    player.current?.pause();
    setReading(null);
  };
  /** Starts playing, or stops if this is what is being played. The key names what was asked for. */
  const read = (key: string, items: GkItem[]) => {
    if (reading === key) return stop();
    // One player for the whole list: phones only let the one that was tapped carry on to the next story.
    const audio = (player.current ??= new Audio());
    const queue = items.filter((i) => recorded[i.id]);
    const next = () => {
      const item = queue.shift();
      if (!item) return stop();
      audio.src = `/gk-audio/${recorded[item.id]}`;
      // Tapping another story interrupts this one, which is not a failure.
      audio.play().catch((error: Error) => error.name !== "AbortError" && stop());
    };
    audio.onended = next;
    audio.onerror = stop;
    setReading(key);
    next();
  };
  return { reading, read, stop, has: (item: GkItem) => item.id in recorded };
}

export type SetKnown = (f: (k: string[]) => string[]) => void;

export default function StoryList({ items, known, setKnown, reader }: { items: GkItem[]; known: string[]; setKnown: SetKnown; reader: ReturnType<typeof useReader> }) {
  const { reading, read, has } = reader;
  const mark = (id: string, knew: boolean) => setKnown((k) => (knew ? [...new Set([...k, id])] : k.filter((x) => x !== id)));
  const thisYear = items[0]?.date.slice(0, 4);
  return (
    <div className="a-panel a-stories">
      {items.map((i) => (
        <article key={i.id} data-known={known.includes(i.id) || undefined}>
          <p className="a-story-meta"><time dateTime={i.date}>{fmtDate(i.date, !i.date.startsWith(thisYear))}</time><span className="a-tag">{i.topic}</span></p>
          <div>
            <h2>{i.title}</h2>
            <p>{i.what}</p>
            <p className="a-behind"><b>Behind it</b> {i.behind}</p>
            <div className="a-story-acts">
              <label className="a-check"><input type="checkbox" checked={known.includes(i.id)} onChange={(e) => mark(i.id, e.target.checked)} /> I know this</label>
              {has(i) && <button className="a-link" onClick={() => read(i.id, [i])}>{reading === i.id ? "Stop" : "Listen"}</button>}
              <a href={i.source[1]} target="_blank" rel="noopener noreferrer">{i.source[0]}</a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
