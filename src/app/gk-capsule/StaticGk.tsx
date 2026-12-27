"use client";

import { useState } from "react";
import Head from "../air1/sections/Head";
import { TOPICS } from "./static";

export default function StaticGk() {
  const [topic, setTopic] = useState(TOPICS[0].id);
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const shown = words
    ? TOPICS.map((t) => ({ ...t, items: t.items.filter((i) => i.join(" ").toLowerCase().includes(words)) })).filter((t) => t.items.length)
    : TOPICS.filter((t) => t.id === topic);
  return (
    <section>
      <Head title="Static GK" lead="The background that news passages lean on: cases, articles, amendments and institutions." people={[4, 5]} />
      <div className="g-find">
        <div className="a-filters" role="group" aria-label="Choose a topic">
          {TOPICS.map((t) => <button key={t.id} aria-pressed={!words && t.id === topic} onClick={() => { setTopic(t.id); setQuery(""); }}>{t.title}</button>)}
        </div>
        <label className="a-field"><span>Search all topics</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “voting age”" /></label>
      </div>
      <div role="status">{words && !shown.length && <p className="a-notice">Nothing matches “{query.trim()}”. Try one word, such as a case name or an article number.</p>}</div>
      {shown.map((t) => (
        <div key={t.id} className="g-topic">
          {words ? <h2>{t.title}</h2> : <p className="a-sub">{t.intro}</p>}
          <dl className="a-sheet a-panel">
            {t.items.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
          </dl>
        </div>
      ))}
    </section>
  );
}
