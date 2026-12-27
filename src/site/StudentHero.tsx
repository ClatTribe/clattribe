"use client";
import { useRef, useState } from "react";
import { studentVideos } from "./data";

const videoOf = (name: string) => studentVideos.find((v) => v.name === name)!.url;

/* Ranks and law schools are as the students state them in their own videos. */
const students = [
  { name: "Leon", title: "Leon, All India Rank 349 in CLAT 2026", detail: "“After every mock I took at CLATutor, I made sure to analyze my mistakes.”", w: 812, h: 628 },
  { name: "Pavan", title: "Pavan", detail: "NLSIU Bangalore", w: 794, h: 663 },
  { name: "Avantika", title: "Avantika", detail: "NLSIU Bangalore", w: 890, h: 714 },
  { name: "Subhan", title: "Subhan", detail: "NLSIU Bangalore", w: 945, h: 711 },
];

/** Four students in colour panels. Each opens that student's own video. */
export default function StudentHero() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const open = (name: string) => {
    setFailed(false);
    setPlaying(name);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul className="ct-panels">
        {students.map((s) => (
          <li key={s.name} className={`ct-panel ct-panel-${s.name.toLowerCase()}`}>
            <button type="button" onClick={() => open(s.name)} aria-label={`Play ${s.name}’s video. ${s.title}. ${s.detail}`}>
              <span className="ct-panel-view">
                {s.name === "Leon" && <span className="ct-panel-rank" aria-hidden="true">349</span>}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/students/${s.name.toLowerCase()}.webp`} alt="" width={s.w} height={s.h} fetchPriority="high" />
              </span>
              <span className="ct-panel-foot">
                <span>
                  <strong>{s.title}</strong>
                  <span>{s.detail}</span>
                </span>
                <span className="ct-panel-play">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="ct-player"
        aria-label={playing ? `${playing}’s video` : undefined}
        onClose={() => setPlaying(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        {playing && (
          <div>
            {failed ? (
              // The videos are hosted on clatutor.com, so that site can refuse or be down.
              <p>
                The video could not play here. <a href={videoOf(playing)} target="_blank" rel="noopener">Open it on clatutor.com</a>.
              </p>
            ) : (
              <video src={videoOf(playing)} controls autoPlay playsInline onError={() => setFailed(true)} />
            )}
            <button type="button" className="ct-button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
        )}
      </dialog>
    </>
  );
}
