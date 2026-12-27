"use client";

import { useState } from "react";
import { SEATS, type Category, type Seat } from "../data";
import { closingFor, fmtRank } from "../lib";
import CategoryPicker from "./CategoryPicker";
import Head from "./Head";

type SortKey = "closing" | "seats" | "fee";
const LIMIT = 3;

export default function Compare({ category, setCategory }: { category: Category; setCategory: (c: Category) => void }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "closing", dir: 1 });
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);

  const val = (s: Seat, k: SortKey) => (k === "closing" ? closingFor(s, category) : s[k]) ?? null;
  const q = query.trim().toLowerCase();
  const rows = SEATS.filter((s) => !q || `${s.nlu} ${s.course} ${s.city} ${s.state}`.toLowerCase().includes(q)).sort((a, b) => {
    const x = val(a, sort.key), y = val(b, sort.key);
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    return (x - y) * sort.dir;
  });
  const chosen = picked.map((id) => SEATS.find((s) => s.id === id)!);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < LIMIT ? [...p, id] : p));

  const head = (key: SortKey, label: string) => (
    <th scope="col" className="a-num" aria-sort={sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === 1 ? -1 : 1 }))}>
        {label}<span aria-hidden="true">{sort.key === key ? (sort.dir === 1 ? " ▲" : " ▼") : ""}</span>
      </button>
    </th>
  );
  const closingText = (s: Seat, c: Category) => {
    const v = closingFor(s, c);
    return v ? fmtRank(v) : v === null ? "No list" : "Not found";
  };

  return (
    <section>
      <Head title="Compare National Law Universities" lead="Tick up to three to see them side by side." people={[5, 3]} />

      {chosen.length > 0 && (
        <div className="a-scroll a-panel a-side a-dark">
          <table>
            <thead><tr><td />{chosen.map((s) => (
              <th scope="col" key={s.id}>{s.nlu}<small>{s.course}</small><button className="a-link" onClick={() => toggle(s.id)}>Remove</button></th>
            ))}</tr></thead>
            <tbody>
              <tr><th scope="row">City</th>{chosen.map((s) => <td key={s.id}>{s.city}, {s.state}</td>)}</tr>
              <tr><th scope="row">General closing rank</th>{chosen.map((s) => <td key={s.id}>{closingText(s, "General")}</td>)}</tr>
              {category !== "General" && <tr><th scope="row">{category} closing rank</th>{chosen.map((s) => <td key={s.id}>{closingText(s, category)}</td>)}</tr>}
              <tr><th scope="row">UG seats</th>{chosen.map((s) => <td key={s.id}>{s.seats ?? "Not found"}</td>)}</tr>
              <tr><th scope="row">First-year fee</th>{chosen.map((s) => <td key={s.id}>{s.fee ? `₹${s.fee} lakh` : "Not found"}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="a-controls">
        <label className="a-field"><span>Find by name, city or state</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Maharashtra" /></label>
        <CategoryPicker value={category} onChange={setCategory} />
      </div>

      <div className="a-scroll a-panel">
        <table className="a-table">
          <thead><tr>
            <th scope="col"><span className="a-sr">Pick</span></th>
            <th scope="col">University</th>
            {head("closing", `${category} close`)}{head("seats", "UG seats")}{head("fee", "Fee, ₹ lakh")}
          </tr></thead>
          <tbody>
            {rows.map((s) => {
              const on = picked.includes(s.id);
              return (
                <tr key={s.id} data-on={on || undefined}>
                  <td><input type="checkbox" checked={on} disabled={!on && picked.length >= LIMIT} onChange={() => toggle(s.id)} aria-label={`Compare ${s.nlu} ${s.course}`} /></td>
                  <th scope="row">{s.nlu} <i>{s.course}</i><small>{s.city}</small></th>
                  <td className="a-num">{closingText(s, category)}</td>
                  <td className="a-num">{s.seats ?? "–"}</td>
                  <td className="a-num">{s.fee?.toFixed(2) ?? "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p>No university matches “{query}”. Try a city or state name.</p>}
      <div className="a-prose">
        <p>Closing ranks are from the CLAT 2026 fifth list. “No list” means the university had no all-India list for that category. Seats are for the whole university, not one course, and other sites count them differently.</p>
        <p>Fees are approximate first-year figures and can leave out hostel or mess charges. NLU Delhi is not here because it admits through AILET.</p>
      </div>
    </section>
  );
}
