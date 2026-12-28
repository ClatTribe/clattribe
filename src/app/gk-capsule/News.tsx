"use client";

import { useState } from "react";
import Head from "../air1/sections/Head";
import StoryList, { useReader, type SetKnown } from "./StoryList";
import type { GkItem } from "./stories";

type Size = "short" | "full";

const monthName = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const SHOWN = 4;

/** The four newest months by name, and everything before them together. */
function groupByMonth(stories: GkItem[]) {
  const months = [...new Set(stories.map((s) => s.date.slice(0, 7)))].sort().reverse();
  const groups = months.slice(0, SHOWN).map((m) => ({ id: m, label: monthName(m), has: (s: GkItem) => s.date.startsWith(m) }));
  const oldest = months[SHOWN - 1];
  if (months.length > SHOWN) groups.push({ id: "earlier", label: "Earlier", has: (s) => s.date.slice(0, 7) < oldest });
  return groups;
}

export default function News({ stories, recorded, known, setKnown, practise }: { stories: GkItem[]; recorded: Record<string, string>; known: string[]; setKnown: SetKnown; practise: () => void }) {
  const [size, setSize] = useState<Size>("short");
  const [month, setMonth] = useState<string | null>(null);
  const reader = useReader(recorded);

  const pool = size === "short" ? stories.filter((i) => i.must) : stories;
  const groups = groupByMonth(pool);
  const group = groups.find((g) => g.id === month) ?? groups[0];
  const items = pool.filter(group.has);
  const done = items.filter((i) => known.includes(i.id)).length;

  return (
    <section>
      <Head title="Every story so far" lead="All the daily capsules, month by month, with the law behind each story." people={[6, 3]} />
      <div className="a-gk">
        <aside className="a-gk-side">
          <fieldset className="a-seg">
            <legend>How much do you want?</legend>
            <div>
              {([["short", "Must know"], ["full", "Everything"]] as const).map(([id, label]) => (
                <label key={id}><input type="radio" name="gk-size" checked={size === id} onChange={() => setSize(id)} /><span>{label}</span></label>
              ))}
            </div>
          </fieldset>
          <div className="a-answer a-dark" role="status">
            <p className="a-reach"><strong>{done}</strong><span>of {items.length} stories<br />you know</span></p>
            <button className="a-btn" onClick={practise}>Practise with flashcards</button>
          </div>
        </aside>
        <div>
          <div className="a-filters a-gk-months" role="group" aria-label="Choose a month">
            {groups.map((g) => <button key={g.id} aria-pressed={g === group} onClick={() => setMonth(g.id)}>{g.label}</button>)}
          </div>
          <StoryList items={items} known={known} setKnown={setKnown} reader={reader} />
        </div>
      </div>
    </section>
  );
}
