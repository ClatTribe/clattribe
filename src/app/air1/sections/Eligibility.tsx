"use client";

import { useState } from "react";
import { ELIGIBILITY, type Category } from "../data";
import CategoryPicker from "./CategoryPicker";
import Head from "./Head";

export default function Eligibility({ category, setCategory }: { category: Category; setCategory: (c: Category) => void }) {
  const [marks, setMarks] = useState("");
  const pct = marks === "" ? null : Number(marks);
  const valid = pct !== null && pct >= 0 && pct <= 100;
  const ok = valid ? ELIGIBILITY.filter((r) => pct >= r.min[category]).length : 0;

  return (
    <section>
      <Head title="Which law exams can you take?" lead="Enter your Class 12 percentage. Still in school? Use what you expect to score." people={[8, 2]} />
      <div className="a-controls">
        <label className="a-field a-rank"><span>Class 12 percentage</span>
          <input type="number" min={0} max={100} inputMode="decimal" value={marks} placeholder="72" onChange={(e) => setMarks(e.target.value)} /></label>
        <CategoryPicker value={category} onChange={setCategory} />
      </div>
      <p className="a-answer a-dark a-fit" aria-live="polite">
        {pct !== null && !valid ? "Enter a percentage between 0 and 100."
          : valid ? <>You meet the marks rule for <mark>{ok} of {ELIGIBILITY.length}</mark> exams.</>
          : "Your result will show against each exam below."}
      </p>
      <div className="a-scroll a-panel">
        <table className="a-table">
          <thead><tr><th scope="col">Exam</th><th scope="col" className="a-num">You need</th><th scope="col">Result</th><th scope="col">Good to know</th></tr></thead>
          <tbody>
            {ELIGIBILITY.map((r) => {
              const pass = valid && pct >= r.min[category];
              return (
                <tr key={r.exam}>
                  <th scope="row">{r.exam}<small>{r.colleges}</small></th>
                  <td className="a-num">{r.min[category]}%</td>
                  <td>{!valid ? "–" : pass ? <span className="a-yes">✓ Eligible</span> : `Short by ${Number((r.min[category] - pct).toFixed(2))}%`}</td>
                  <td>{r.note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="a-prose">
        <p>This checks marks only. Some universities add their own conditions, such as subjects, domicile or an English-medium rule, so read the brochure before you pay.</p>
      </div>
    </section>
  );
}
