"use client";

import { useEffect, useRef, useState } from "react";
import { CLAT_2028_EXPECTED, SECTIONS } from "../data";
import { fmtDate, useStored } from "../lib";
import type { TabId } from "../CommandCentre";
import Head from "./Head";

const STEPS: { title: string; text: string; tab: TabId; open: string }[] = [
  { title: "Read one real paper", text: "Go through CLAT 2026 without a timer. You only want to see what the exam looks like.", tab: "papers", open: "Open papers" },
  { title: "Pick a rank to aim for", text: "Type a rank and see which National Law Universities it would have reached.", tab: "predictor", open: "Open rank predictor" },
  { title: "Turn that rank into marks", text: "Set how many questions you will attempt in each section to get there.", tab: "score", open: "Open score planner" },
  { title: "Start the GK habit", text: "Read the ten-minute capsule and test yourself on it.", tab: "gk", open: "Open GK capsule" },
  { title: "Learn ten legal maxims", text: "They come up in legal reasoning. Then switch on self-test.", tab: "sheets", open: "Open cheat sheets" },
  { title: "Fix your weekly hours", text: "Choose the hours you can really give, and your weakest section.", tab: "plan", open: "Open study plan" },
  { title: "Note the form dates", text: "Save the other law exams to your calendar as well as CLAT.", tab: "forms", open: "Open dates" },
];

const TALKS = [
  { file: "CLAT - Parental expectations.m4a", title: "When your parents' hopes feel heavy", text: "For the days when the pressure is at home.", secs: 81 },
  { file: "CLAT - One week before exam.m4a", title: "One week before the exam", text: "What to do, and what to leave alone.", secs: 82 },
  { file: "CLAT - Exam day.m4a", title: "On the morning of the exam", text: "Play it on the way to the centre.", secs: 74 },
];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Talks() {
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
      a.src = `/audio/${encodeURIComponent(TALKS[i].file)}`;
      setCurrent(i);
      setAt(0);
    }
    setFailed(false);
    // Switching talks interrupts the last play() on purpose, which is not a failure.
    a.play().catch((e: Error) => { if (e.name !== "AbortError") setFailed(true); });
  };

  return (
    <div className="a-talks a-panel a-dark">
      <h2>Listen when it gets hard</h2>
      <p className="a-sub">Three short talks from a mentor.</p>
      <audio ref={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => setAt(0)} onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)} />
      <ul>
        {TALKS.map((t, i) => {
          const on = current === i;
          return (
            <li key={t.file}>
              <button className="a-play" onClick={() => toggle(i)} aria-label={`${on && playing ? "Pause" : "Play"}: ${t.title}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={on && playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
              </button>
              <div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <span className="a-track" aria-hidden="true"><i style={{ transform: `scaleX(${on ? Math.min(1, at / t.secs) : 0})` }} /></span>
              </div>
              <span className="a-clock">{clock(on && at ? at : t.secs)}</span>
            </li>
          );
        })}
      </ul>
      {failed && <p role="alert">This talk would not play. Check your connection and press play again.</p>}
    </div>
  );
}

export default function StarterKit({ go }: { go: (t: TabId) => void }) {
  const [done, setDone] = useStored<string[]>("starter", []);
  const count = STEPS.filter((s) => done.includes(s.tab)).length;
  return (
    <section>
      <Head title="New to CLAT? Start here" lead="Seven small jobs for your first week. Each one opens the right tool." people={[7, 5]} />
      <div className="a-kit">
        <div className="a-panel">
          <div className="a-kit-head">
            <h2>Your first week</h2>
            <p>{count === STEPS.length ? "All done. Follow your study plan from here." : `${count} of ${STEPS.length} done`}</p>
          </div>
          <ol className="a-steps">
            {STEPS.map((s) => (
              <li key={s.tab} data-done={done.includes(s.tab) || undefined}>
                <input type="checkbox" aria-label={`Done: ${s.title}`} checked={done.includes(s.tab)}
                  onChange={(e) => setDone(e.target.checked ? [...done, s.tab] : done.filter((x) => x !== s.tab))} />
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <button className="a-btn a-btn-2" onClick={() => go(s.tab)}>{s.open}</button>
              </li>
            ))}
          </ol>
        </div>
        <div className="a-kit-side">
          <div className="a-panel">
            <h2>The exam in one minute</h2>
            <p className="a-sub">120 questions in 120 minutes, all from passages. A right answer earns 1 mark and a wrong one loses 0.25. CLAT 2028 is expected on {fmtDate(CLAT_2028_EXPECTED)}.</p>
            <dl className="a-hours">
              {SECTIONS.map((s) => (
                <div key={s.id}><dt>{s.name}</dt><dd>{s.questions}</dd><span style={{ width: `${(s.questions / 30) * 100}%` }} /></div>
              ))}
            </dl>
          </div>
          <Talks />
        </div>
      </div>
    </section>
  );
}
