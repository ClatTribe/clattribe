"use client";

import { useEffect, useRef, useState } from "react";
import Head from "./Head";

/** Descriptions say what is actually in each recording; `secs` is its real length. */
const NOTES = [
  { file: "CLAT - Parental expectations.m4a", secs: 81, title: "Managing parental expectations",
    text: "Their worry is a messy kind of love. How to thank them, and still leave their hopes at the door of your study room.",
    tags: ["Family pressure", "Self-worth", "Boundaries"] },
  { file: "CLAT - One week before exam.m4a", secs: 82, title: "One week before D-Day",
    text: "The work is done. What to do about low mocks, sleep and panic in the last seven days.",
    tags: ["Anxiety", "Last week", "Breathing"] },
  { file: "CLAT - Exam day.m4a", secs: 74, title: "From home to exam hall",
    text: "For the morning itself. Shut out the noise, and stay calm when the first passage looks impossible.",
    tags: ["Exam day", "Nerves", "Focus"] },
];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function MindJournals() {
  const audio = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const a = audio.current;
    return () => a?.pause();
  }, []);

  const toggle = (i: number) => {
    const a = audio.current;
    if (!a) return;
    if (current === i && playing) return a.pause();
    if (current !== i) {
      a.src = `/audio/${encodeURIComponent(NOTES[i].file)}`;
      setCurrent(i);
      setAt(0);
    }
    setFailed(false);
    // Switching notes interrupts the last play() on purpose, which is not a failure.
    a.play().catch((e: Error) => { if (e.name !== "AbortError") setFailed(true); });
  };
  const seek = (to: number) => {
    if (audio.current) audio.current.currentTime = to;
    setAt(to);
  };

  return (
    <section>
      <Head title="Mind Journals" lead="Three short voice notes for the days when the pressure gets loud." people={[7, 5]} />
      <audio ref={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => setAt(0)} onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)} />
      <ul className="a-notes">
        {NOTES.map((n, i) => {
          const on = current === i;
          return (
            <li key={n.file} className={on ? "a-panel a-dark" : "a-panel"}>
              <button className="a-play" onClick={() => toggle(i)} aria-label={`${on && playing ? "Pause" : "Play"}: ${n.title}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={on && playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
              </button>
              <div>
                <h2>{n.title}</h2>
                <p>{n.text}</p>
                {on
                  ? <input type="range" min={0} max={n.secs} value={Math.min(at, n.secs)} onChange={(e) => seek(Number(e.target.value))}
                      aria-label={`Position in ${n.title}`} aria-valuetext={`${clock(at)} of ${clock(n.secs)}`} />
                  : <div className="a-note-tags">{n.tags.map((t) => <span key={t} className="a-tag">{t}</span>)}</div>}
              </div>
              <span className="a-clock">{on ? `${clock(at)} / ${clock(n.secs)}` : clock(n.secs)}</span>
            </li>
          );
        })}
      </ul>
      {failed && <p className="a-notice" role="alert">This voice note would not play. Check your connection and press play again.</p>}
    </section>
  );
}
