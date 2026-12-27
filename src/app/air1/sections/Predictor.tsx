"use client";

import { useMemo, useState } from "react";
import { SEATS, type Category } from "../data";
import { BAND_LABEL, bandFor, closingFor, fmtRank } from "../lib";
import { MENTOR_TEXT, type TabId } from "../CommandCentre";
import { whatsapp } from "../Shell";
import CountUp from "./CountUp";
import CategoryPicker from "./CategoryPicker";
import { People } from "./Head";

const STEPS = 1000;
const MIN = 50;
const TICKS = [100, 300, 1000, 3000, 10000, 30000];

interface Props {
  rank: number;
  setRank: (n: number) => void;
  category: Category;
  setCategory: (c: Category) => void;
  go: (t: TabId) => void;
}

export default function Predictor({ rank, setRank, category, setCategory, go }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const rows = useMemo(
    () => SEATS.flatMap((s) => {
      const closing = closingFor(s, category);
      return closing ? [{ seat: s, closing }] : [];
    }).sort((a, b) => a.closing - b.closing),
    [category],
  );
  const missing = SEATS.length - rows.length;
  const max = rows[rows.length - 1].closing * 1.75;
  const span = Math.log(max / MIN);
  // Rounded so the server and browser print the same style values.
  const pos = (r: number) => Number(Math.min(1, Math.max(0, Math.log(Math.max(r, 1) / MIN) / span)).toFixed(4));
  const pct = (r: number) => `${(pos(r) * 100).toFixed(2)}%`;
  const fromPos = (p: number) => {
    const r = MIN * Math.exp(p * span);
    const step = r < 1000 ? 1 : r < 5000 ? 10 : 50;
    return Math.round(r / step) * step;
  };
  const within = rows.filter((r) => rank <= r.closing);
  const line = pos(rank);

  return (
    <section>
      <div className="a-head a-head-split">
        <div>
        <h1>Where can your CLAT rank take you?</h1>
        <p className="a-lead">Type your rank or drag the marker. Each bar ends at the last All India Rank admitted in CLAT 2026.</p>
        </div>
      <div className="a-controls">
        <label className="a-field a-rank">
          <span>Your All India Rank</span>
          <input
            inputMode="numeric"
            value={draft ?? fmtRank(rank)}
            onFocus={(e) => { setDraft(String(rank)); const el = e.target; requestAnimationFrame(() => el.select()); }}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 6);
              setDraft(v);
              if (Number(v) > 0) setRank(Number(v));
            }}
            onBlur={() => setDraft(null)}
          />
        </label>
        <CategoryPicker value={category} onChange={setCategory} />
      </div>
      </div>
      <div className="a-stage">
      <div className="a-stage-side">
      <div className="a-answer a-dark" aria-live="polite">
        {within.length > 0 ? (
          <>
            <p className="a-reach"><strong><CountUp value={within.length} /></strong><span>of {rows.length} {category} lists<br />within rank {fmtRank(rank)}</span></p>
            <ol className="a-best">
              {within.slice(0, 3).map(({ seat, closing }) => (
                <li key={seat.id}><b>{seat.nlu}</b> {seat.course}<span>closed at {fmtRank(closing)}</span></li>
              ))}
            </ol>
          </>
        ) : (
          <p>Rank {fmtRank(rank)} is past every {category} all-India list. <button className="a-link" onClick={() => go("forms")}>See the exams still open</button></p>
        )}
      </div>
      <p className="a-notice"><strong>CLAT 2027 counselling is on hold</strong> until the answer key case is decided, so ranks may still change. Next reported hearing: 7 January 2027.</p>
      <div className="a-mentor">
        <div>
          <h2>Not sure how to order your choices?</h2>
          <a className="a-btn" href={whatsapp(MENTOR_TEXT)} target="_blank" rel="noopener noreferrer">Ask a mentor</a>
        </div>
        <People ids={[8, 3]} />
      </div>
      </div>

      <div className="a-stage-main">
      <div className="a-panel">
      <div className="a-chart" style={{ "--line": line } as React.CSSProperties}>
        <div className="a-axis">
          <span className="a-axis-name">Rank</span>
          <div className="a-axis-plot">
            {TICKS.filter((t) => t < max).map((t) => (
              <span key={t} style={{ left: pct(t) }}>{fmtRank(t)}</span>
            ))}
          </div>
        </div>
        <div className="a-drag">
          <input type="range" min={0} max={STEPS} value={Math.round(line * STEPS)} aria-label="Drag to change your rank"
            aria-valuetext={`Rank ${fmtRank(rank)}`} onChange={(e) => setRank(fromPos(Number(e.target.value) / STEPS))} />
        </div>
        <ol className="a-bars">
          {rows.map(({ seat, closing }, i) => {
            const band = bandFor(rank, closing);
            const isOpen = open === seat.id;
            return (
              <li key={seat.id} data-band={band} style={{ "--i": i } as React.CSSProperties}>
                <button aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : seat.id)}>
                  <span className="a-bar-name"><b>{seat.nlu}</b> <i>{seat.course}</i></span>
                  <span className="a-bar-plot">
                    <span className="a-bar" style={{ width: pct(closing) }} />
                    <span className="a-bar-val" style={{ left: pct(closing) }}>{fmtRank(closing)}</span>
                  </span>
                  <span className="a-bar-band">{BAND_LABEL[band]}</span>
                </button>
                {isOpen && (
                  <p className="a-bar-more">
                    {seat.city}, {seat.state}. {seat.seats ? `About ${seat.seats} UG seats across the university. ` : ""}
                    {seat.fee ? `First-year fee about ₹${seat.fee} lakh. ` : ""}
                    {rank <= closing
                      ? `You are ${fmtRank(closing - rank)} ranks inside last year's close.`
                      : `You are ${fmtRank(rank - closing)} ranks past last year's close.`}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
        <div className="a-line" aria-hidden="true" />
      </div>
      </div>

      <div className="a-prose">
        {missing > 0 && (
          <p>{missing} courses are not shown because they had no {category} all-India list, or we could not source it. Many of those seats go through home-state quotas instead.</p>
        )}
        <p>“Inside” means at least 10% better than last year’s closing rank, and “Just missed” means up to 15% past it. Closing ranks move every year, and home-state seats often close much later than these all-India figures.</p>
        <p>Know your marks but not your rank? <button className="a-link" onClick={() => go("score")}>Estimate it in the score planner</button></p>
      </div>
      </div>
      </div>
    </section>
  );
}
