"use client";

import { useEffect, useState } from "react";
import { GK, GK_CHECKED, GK_MONTHS, type GkItem, type GkMonth } from "./stories";
import { fmtDate } from "../air1/lib";
import Head from "../air1/sections/Head";

type Size = "short" | "full";

/** Reads an item aloud with the browser's own voice. */
function useReader() {
  const [reading, setReading] = useState<string | null>(null);
  const [canRead, setCanRead] = useState(false);
  useEffect(() => {
    // The server cannot know whether this browser has a voice.
    setCanRead("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);
  const read = (item: GkItem) => {
    speechSynthesis.cancel();
    if (reading === item.id) return setReading(null);
    const u = new SpeechSynthesisUtterance(`${item.title}. ${item.what} ${item.behind}`);
    u.lang = "en-IN";
    u.onend = u.onerror = () => setReading((r) => (r === item.id ? null : r));
    speechSynthesis.speak(u);
    setReading(item.id);
  };
  return { reading, canRead, read };
}

export default function News({ known, setKnown, practise }: { known: string[]; setKnown: (f: (k: string[]) => string[]) => void; practise: () => void }) {
  const [size, setSize] = useState<Size>("short");
  const [month, setMonth] = useState<GkMonth | "all">("all");
  const { reading, canRead, read } = useReader();

  const pool = size === "short" ? GK.filter((i) => i.must) : GK;
  const items = month === "all" ? pool : pool.filter((i) => i.month === month);
  const done = items.filter((i) => known.includes(i.id)).length;
  const mark = (id: string, knew: boolean) => setKnown((k) => (knew ? [...new Set([...k, id])] : k.filter((x) => x !== id)));

  return (
    <section>
      <Head title="The news, with the law behind it" lead="Stories CLAT could build a passage on. Read them in ten minutes, or take the full capsule." people={[6, 3]} />
      <div className="a-gk">
        <aside className="a-gk-side">
          <fieldset className="a-seg">
            <legend>How long have you got?</legend>
            <div>
              {([["short", "10 minutes"], ["full", "Full capsule"]] as const).map(([id, label]) => (
                <label key={id}><input type="radio" name="gk-size" checked={size === id} onChange={() => { setSize(id); setMonth("all"); }} /><span>{label}</span></label>
              ))}
            </div>
          </fieldset>
          <div className="a-answer a-dark" role="status">
            <p className="a-reach"><strong>{done}</strong><span>of {items.length} stories<br />you know</span></p>
            <button className="a-btn" onClick={practise}>Practise with flashcards</button>
          </div>
          <p className="a-notice">Checked on {fmtDate(GK_CHECKED)}. CLAT 2028 will lean on news from 2027, so treat this as your starting base.</p>
        </aside>
        <div>
          <div className="a-filters a-gk-months" role="group" aria-label="Choose a month">
            {([["all", "All"], ...GK_MONTHS] as const).filter(([id]) => id === "all" || pool.some((i) => i.month === id)).map(([id, label]) => (
              <button key={id} aria-pressed={month === id} onClick={() => setMonth(id)}>{label}</button>
            ))}
          </div>
          <div className="a-panel a-stories">
            {items.map((i) => (
              <article key={i.id} data-known={known.includes(i.id) || undefined}>
                <p className="a-story-meta"><time dateTime={i.date}>{fmtDate(i.date, !i.date.startsWith("2026"))}</time><span className="a-tag">{i.topic}</span></p>
                <div>
                  <h2>{i.title}</h2>
                  <p>{i.what}</p>
                  <p className="a-behind"><b>Behind it</b> {i.behind}</p>
                  <div className="a-story-acts">
                    <label className="a-check"><input type="checkbox" checked={known.includes(i.id)} onChange={(e) => mark(i.id, e.target.checked)} /> I know this</label>
                    {canRead && <button className="a-link" onClick={() => read(i)}>{reading === i.id ? "Stop reading" : "Read aloud"}</button>}
                    <a href={i.source[1]} target="_blank" rel="noopener noreferrer">{i.source[0]}</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
