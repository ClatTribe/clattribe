"use client";

import { SECTIONS, type SectionId } from "../data";
import { fmtRank, rankFromMarks, useStored } from "../lib";

import CountUp from "./CountUp";
import Head from "./Head";

type Row = { attempts: number; accuracy: number };
const START: Record<SectionId, Row> = {
  english: { attempts: 24, accuracy: 95 },
  gk: { attempts: 28, accuracy: 90 },
  legal: { attempts: 29, accuracy: 90 },
  logical: { attempts: 26, accuracy: 95 },
  quant: { attempts: 11, accuracy: 90 },
};
const net = (r: Row) => {
  const right = Math.round((r.attempts * r.accuracy) / 100);
  return right - (r.attempts - right) * 0.25;
};

export default function ScorePlanner({ useRank: applyRank }: { useRank: (r: number) => void }) {
  const [plan, setPlan] = useStored("score", START);
  const set = (id: SectionId, patch: Partial<Row>) => setPlan({ ...plan, [id]: { ...plan[id], ...patch } });
  const total = SECTIONS.reduce((n, s) => n + net(plan[s.id]), 0);
  const est = rankFromMarks(total);
  const text = est.bound === "better" ? `better than ${fmtRank(est.rank)}` : est.bound === "worse" ? `past ${fmtRank(est.rank)}` : `around ${fmtRank(est.rank)}`;

  return (
    <section>
      <Head title="Plan the score behind your rank" lead="Set how many questions you will attempt in each section and how many you usually get right." people={[2, 6]} />
      <div className="a-planner">
        <div className="a-rows a-panel">
          {SECTIONS.map((s) => {
            const r = plan[s.id];
            return (
              <fieldset key={s.id}>
                <legend>{s.name}</legend>
                <output>{net(r)} of {s.questions}</output>
                <label><span>Attempt {r.attempts}</span>
                  <input type="range" min={0} max={s.questions} value={r.attempts} onChange={(e) => set(s.id, { attempts: Number(e.target.value) })} /></label>
                <label><span>{r.accuracy}% right</span>
                  <input type="range" min={0} max={100} step={5} value={r.accuracy} onChange={(e) => set(s.id, { accuracy: Number(e.target.value) })} /></label>
              </fieldset>
            );
          })}
        </div>
        <div className="a-total a-panel a-dark" aria-live="polite">
          <p className="a-big"><CountUp value={total} decimals={2} /></p>
          <p>marks out of 120</p>
          <p>In CLAT 2027 that was a rank {text}.</p>
          {est.bound !== "worse" && <button className="a-btn" onClick={() => applyRank(est.rank)}>See NLUs for rank {fmtRank(est.rank)}</button>}
          <button className="a-link" onClick={() => setPlan(START)}>Reset</button>
        </div>
      </div>
      <div className="a-prose">
        <p>A right answer earns 1 mark and a wrong one costs 0.25. Section sizes follow the CLAT 2026 paper.</p>
        <p>The rank is a rough guide built from scorecards students shared after CLAT 2027. That paper scored high, and its ranks are being challenged in court, so a harder paper would need fewer marks for the same rank.</p>
      </div>
    </section>
  );
}
