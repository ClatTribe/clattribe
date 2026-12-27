"use client";

import { useState } from "react";
import { PAPERS } from "../data";
import { dayOf, fmtDate, useStored } from "../lib";
import Head from "./Head";

interface Mock { id: string; name: string; date: string; score: number }
const W = 640, H = 220, L = 36, R = 44, T = 16, B = 28;

function Trend({ mocks }: { mocks: Mock[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const lo = Math.max(-30, Math.floor((Math.min(...mocks.map((m) => m.score)) - 5) / 10) * 10);
  const hi = Math.min(120, Math.max(lo + 20, Math.ceil((Math.max(...mocks.map((m) => m.score)) + 5) / 10) * 10));
  const x = (i: number) => L + (i * (W - L - R)) / (mocks.length - 1);
  const y = (v: number) => T + ((hi - v) * (H - T - B)) / (hi - lo);
  const last = mocks.length - 1;
  const h = hover ?? last;
  return (
    <figure className="a-trend a-panel">
      <figcaption>{mocks[h].name}, {fmtDate(mocks[h].date)}: <b>{mocks[h].score}</b></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mock scores from ${mocks[0].score} to ${mocks[last].score} over ${mocks.length} mocks`} onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          const p = ((e.clientX - b.left) / b.width) * W;
          setHover(Math.min(last, Math.max(0, Math.round(((p - L) / (W - L - R)) * last))));
        }}>
        {[lo, (lo + hi) / 2, hi].map((v) => (
          <g key={v}><line className="g" x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>
        ))}
        <line className="c" x1={x(h)} x2={x(h)} y1={T} y2={H - B} />
        <polyline points={mocks.map((m, i) => `${x(i)},${y(m.score)}`).join(" ")} />
        {mocks.map((m, i) => <circle key={m.id} cx={x(i)} cy={y(m.score)} r={i === h ? 6 : 4} />)}
        <text x={x(0)} y={H - 6}>{fmtDate(mocks[0].date, false)}</text>
        <text x={x(last)} y={H - 6} textAnchor="end">{fmtDate(mocks[last].date, false)}</text>
      </svg>
    </figure>
  );
}

export default function Papers({ today }: { today: number }) {
  const [mocks, setMocks] = useStored<Mock[]>("mocks", []);
  const [name, setName] = useState("");
  const [score, setScore] = useState("");
  const [date, setDate] = useState("");
  const max = new Date(today).toISOString().slice(0, 10);
  const sorted = [...mocks].sort((a, b) => dayOf(a.date) - dayOf(b.date));
  const best = sorted.length ? Math.max(...sorted.map((m) => m.score)) : 0;

  return (
    <section>
      <Head title="Past papers and your mock scores" lead="Sit each paper in one 120-minute stretch, then log the score to watch your trend." people={[9, 4]} />

      <ul className="a-papers a-panel">
        {PAPERS.map((p) => (
          <li key={p.year}>
            <div><h2>CLAT {p.year}</h2><p className="a-sub">Held {p.held}. {p.questions} questions, {p.pages} pages, {p.mb} MB PDF.</p></div>
            <a className="a-btn a-btn-2" href={`/CLAT%20${p.year}.pdf`} target="_blank" rel="noopener">Open paper</a>
            <button className="a-link" onClick={() => { setName(`CLAT ${p.year}`); document.getElementById("mock-score")?.focus(); }}>Log score</button>
          </li>
        ))}
      </ul>
      <div className="a-prose"><p>Papers from 2021 to 2023 had 150 questions. Solve them for practice, but compare your scores only across 120-question papers.</p></div>

      <h2>Your mock log</h2>
      <form className="a-controls" onSubmit={(e) => {
        e.preventDefault();
        setMocks([...mocks, { id: `${Date.now()}`, name: name.trim() || "Mock", date: date || max, score: Number(score) }]);
        setName(""); setScore(""); setDate("");
      }}>
        <label className="a-field"><span>Paper or mock name</span><input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Mock 1" /></label>
        <label className="a-field a-small"><span>Net score</span><input id="mock-score" type="number" required min={-30} max={120} step={0.25} value={score} onChange={(e) => setScore(e.target.value)} placeholder="84.5" /></label>
        <label className="a-field"><span>Date taken</span><input type="date" max={max} value={date || max} onChange={(e) => setDate(e.target.value)} /></label>
        <button className="a-btn">Add score</button>
      </form>

      {sorted.length === 0 && <p>Add your first score to start the log. It stays in this browser only.</p>}
      {sorted.length === 1 && <p>One more score and your trend line will appear here.</p>}
      {sorted.length > 1 && <Trend mocks={sorted} />}
      {sorted.length > 0 && (
        <table className="a-table">
          <thead><tr><th scope="col">Mock</th><th scope="col">Date</th><th scope="col" className="a-num">Score</th><th scope="col"><span className="a-sr">Remove</span></th></tr></thead>
          <tbody>{[...sorted].reverse().map((m) => (
            <tr key={m.id}><th scope="row">{m.name}{m.score === best && sorted.length > 1 ? <small>Your best</small> : null}</th><td>{fmtDate(m.date)}</td><td className="a-num">{m.score}</td>
              <td><button className="a-link" onClick={() => setMocks(mocks.filter((x) => x.id !== m.id))} aria-label={`Delete ${m.name}`}>Delete</button></td></tr>
          ))}</tbody>
        </table>
      )}
    </section>
  );
}
