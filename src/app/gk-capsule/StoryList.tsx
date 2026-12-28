"use client";

import { useEffect, useState } from "react";
import { fmtDate } from "../air1/lib";
import type { GkItem } from "./stories";

/** Reads stories aloud, one after another, with the browser's own voice. */
export function useReader() {
  const [reading, setReading] = useState<string | null>(null);
  const [canRead, setCanRead] = useState(false);
  useEffect(() => {
    // The server cannot know whether this browser has a voice.
    setCanRead("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);
  /** Starts reading, or stops if this is what is being read. The key names what was asked for. */
  const read = (key: string, items: GkItem[]) => {
    speechSynthesis.cancel();
    if (reading === key) return setReading(null);
    const stop = () => setReading((r) => (r === key ? null : r));
    items.forEach((item, i) => {
      const u = new SpeechSynthesisUtterance(`${item.title}. ${item.what} ${item.behind}`);
      u.lang = "en-IN";
      u.onerror = stop;
      if (i === items.length - 1) u.onend = stop;
      speechSynthesis.speak(u);
    });
    setReading(key);
  };
  return { reading, canRead, read };
}

export type SetKnown = (f: (k: string[]) => string[]) => void;

export default function StoryList({ items, known, setKnown, reader }: { items: GkItem[]; known: string[]; setKnown: SetKnown; reader: ReturnType<typeof useReader> }) {
  const { reading, canRead, read } = reader;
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
              {canRead && <button className="a-link" onClick={() => read(i.id, [i])}>{reading === i.id ? "Stop reading" : "Read aloud"}</button>}
              <a href={i.source[1]} target="_blank" rel="noopener noreferrer">{i.source[0]}</a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
