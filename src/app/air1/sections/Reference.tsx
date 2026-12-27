"use client";

import { useState } from "react";
import { FAQS, SHEETS } from "../data";
import Head from "./Head";

export function Sheets() {
  const [sheet, setSheet] = useState(0);
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<number[]>([]);
  const s = SHEETS[sheet];
  return (
    <section>
      <Head title="Cheat sheets" lead="Quick revision for the bus ride. Turn on self-test to hide the answers." people={[5, 8]} />
      <div className="a-filters" role="group" aria-label="Choose a sheet">
        {SHEETS.map((x, i) => <button key={x.title} aria-pressed={i === sheet} onClick={() => { setSheet(i); setShown([]); }}>{x.title}</button>)}
      </div>
      <div className="a-sheethead">
        <p>{s.intro}</p>
        <label className="a-check"><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown([]); }} /> Self-test</label>
      </div>
      <dl className="a-sheet a-panel">
        {s.items.map(([term, text], i) => (
          <div key={term}><dt>{term}</dt>
            <dd>{hide && !shown.includes(i) ? <button className="a-link" onClick={() => setShown([...shown, i])}>Show answer</button> : text}</dd></div>
        ))}
      </dl>
    </section>
  );
}

export function Faqs() {
  return (
    <section>
      <Head title="Questions students ask" people={[7, 3]} />
      <div className="a-faqs a-panel">
        {FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </section>
  );
}
