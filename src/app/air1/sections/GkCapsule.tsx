"use client";

import { useEffect, useState } from "react";
import { GK, GK_CHECKED, GK_MONTHS, type GkItem, type GkMonth } from "../gk";
import { fmtDate, useStored } from "../lib";
import Head from "./Head";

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
  const stop = () => { window.speechSynthesis?.cancel(); setReading(null); };
  return { reading, canRead, read, stop };
}

function Test({ items, known, mark, close }: { items: GkItem[]; known: string[]; mark: (id: string, knew: boolean) => void; close: () => void }) {
  // The deck is fixed when the test starts, so marking a card does not reshuffle it.
  const [deck] = useState(() => { const left = items.filter((i) => !known.includes(i.id)); return left.length ? left : items; });
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [right, setRight] = useState(0);
  const card = deck[at];
  const next = (knew: boolean) => { mark(card.id, knew); setRight(right + Number(knew)); setOpen(false); setAt(at + 1); };

  if (!card) return (
    <div className="a-test a-panel a-dark" role="status">
      <p className="a-big">{right}<small> of {deck.length}</small></p>
      <p>{right === deck.length ? "You knew every one." : "Read the ones you missed, then try them again."}</p>
      <button className="a-btn" onClick={close}>Back to the capsule</button>
    </div>
  );
  return (
    <div className="a-test a-panel a-dark">
      <p className="a-sub">Question {at + 1} of {deck.length}</p>
      <h2>{card.q}</h2>
      <div aria-live="polite">{open && <><p className="a-test-answer">{card.a}</p><p className="a-sub">From: {card.title}</p></>}</div>
      <div className="a-test-acts">
        {open
          ? <><button className="a-btn" onClick={() => next(true)}>I knew it</button><button className="a-btn a-btn-2" onClick={() => next(false)}>Not yet</button></>
          : <button className="a-btn" onClick={() => setOpen(true)}>Show answer</button>}
        <button className="a-link" onClick={close}>Stop the test</button>
      </div>
    </div>
  );
}

export default function GkCapsule() {
  const [size, setSize] = useState<Size>("short");
  const [month, setMonth] = useState<GkMonth | "all">("all");
  const [testing, setTesting] = useState(false);
  const [known, setKnown] = useStored<string[]>("gk", []);
  const { reading, canRead, read, stop } = useReader();

  const pool = size === "short" ? GK.filter((i) => i.must) : GK;
  const items = month === "all" ? pool : pool.filter((i) => i.month === month);
  const done = items.filter((i) => known.includes(i.id)).length;
  const mark = (id: string, knew: boolean) => setKnown((k) => (knew ? [...new Set([...k, id])] : k.filter((x) => x !== id)));

  return (
    <section>
      <Head title="GK capsule" lead="The news CLAT could build a passage on, with the law behind it." people={[6, 3]} />
      {testing ? <Test items={items} known={known} mark={mark} close={() => setTesting(false)} /> : (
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
              <button className="a-btn" onClick={() => { stop(); setTesting(true); }}>Test me on these</button>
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
      )}
    </section>
  );
}
