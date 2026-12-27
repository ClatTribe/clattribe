"use client";

import { CLAT_2028_EXPECTED, SECTIONS, type SectionId } from "../data";
import { dayOf, daysBetween, fmtDate, useStored } from "../lib";
import Head from "./Head";

const DAY = 86_400_000;
const PHASES = [
  { name: "Build the base", share: 0.35, text: "Read an editorial every day, learn the Constitution basics, and revise Class 10 maths. Learn each question type without a timer." },
  { name: "Practise by section", share: 0.3, text: "Timed sets for each section, five days a week. Start revising the year's current affairs month by month." },
  { name: "Sit full mocks", share: 0.25, text: "One full mock a week, moving to two. Spend as long reviewing each mock as you spent writing it." },
  { name: "Revise and rest", share: 0.1, text: "Redo your mistakes, revise current affairs, and sit mocks at the exam's time of day. Nothing new in the last week." },
];
const WEEK = [
  "Read 5 editorials and sum up each in three lines",
  "Finish this week's current affairs notes",
  "Solve 6 legal reasoning passages",
  "Solve 5 logical reasoning passages",
  "Do 3 data interpretation sets",
  "Review every wrong answer from the week",
];

export default function StudyPlan({ today }: { today: number }) {
  const [hours, setHours] = useStored("hours", 12);
  const [weak, setWeak] = useStored<SectionId>("weak", "legal");
  const [done, setDone] = useStored<Record<string, number[]>>("weeks", {});

  const total = Math.max(0, daysBetween(today, CLAT_2028_EXPECTED));
  const weights = SECTIONS.map((s) => ({ ...s, w: s.questions * (s.id === weak ? 1.6 : 1) }));
  const sum = weights.reduce((n, s) => n + s.w, 0);
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
  const ticks = done[monday] ?? [];
  const toggle = (i: number) => setDone({ ...done, [monday]: ticks.includes(i) ? ticks.filter((x) => x !== i) : [...ticks, i] });

  let used = 0;
  const phases = PHASES.map((p) => {
    const from = today + Math.round(total * used) * DAY;
    used += p.share;
    return { ...p, from, to: today + Math.round(total * used) * DAY - DAY };
  });

  return (
    <section>
      <Head title="Your plan for CLAT 2028" lead={<>It starts today and works back from {fmtDate(dayOf(CLAT_2028_EXPECTED))}, the expected exam date.</>} people={[4, 3]} />

      <ol className="a-phases">
        {phases.map((p) => (
          <li key={p.name} style={{ flexGrow: p.share }}>
            <h2>{p.name}</h2><p className="a-sub">{fmtDate(p.from, false)} to {fmtDate(p.to, false)}</p><p>{p.text}</p>
          </li>
        ))}
      </ol>

      <div className="a-two">
        <div className="a-panel">
          <h2>Your week by section</h2>
          <label className="a-field a-wide"><span>{hours} hours a week outside school</span>
            <input type="range" min={4} max={40} value={hours} onChange={(e) => setHours(Number(e.target.value))} /></label>
          <label className="a-field a-wide"><span>Section that needs the most work</span>
            <select value={weak} onChange={(e) => setWeak(e.target.value as SectionId)}>
              {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></label>
          <dl className="a-hours">
            {weights.map((s) => {
              const h = (hours * s.w) / sum;
              return <div key={s.id}><dt>{s.name}</dt><dd>{h.toFixed(1)} h</dd><span aria-hidden="true" style={{ width: `${(s.w / sum) * 250}%` }} /></div>;
            })}
          </dl>
        </div>
        <div className="a-panel">
          <h2>This week</h2>
          <p className="a-sub">Week of {fmtDate(monday)}. {ticks.length} of {WEEK.length} done.</p>
          <ul className="a-ticks">
            {WEEK.map((t, i) => (
              <li key={t}><label><input type="checkbox" checked={ticks.includes(i)} onChange={() => toggle(i)} /><span>{t}</span></label></li>
            ))}
          </ul>
          <p className="a-sub">The list clears every Monday. Your ticks stay in this browser.</p>
        </div>
      </div>
    </section>
  );
}
