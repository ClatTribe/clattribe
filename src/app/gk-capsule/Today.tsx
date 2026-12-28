"use client";

import { useState } from "react";
import { dayOf, fmtDate, useStored, useToday } from "../air1/lib";
import Head from "../air1/sections/Head";
import type { Edition } from "./editions";
import MorningEmail from "./MorningEmail";
import Passage from "./Passage";
import { isoDay, type Card, type Picks, type Progress } from "./progress";
import Revise from "./Revise";
import StoryList, { useReader, type SetKnown } from "./StoryList";

const DAY = 86_400_000;
const weekday = (iso: string, style: "long" | "narrow") => new Date(dayOf(iso)).toLocaleDateString("en-IN", { weekday: style, timeZone: "UTC" });

const storyCards = (edition: Edition): Card[] => edition.stories.map((s) => ({ id: s.id, front: s.q, back: s.a, note: s.title }));
const missedCards = ({ date, passage }: Edition, picks: Picks): Card[] =>
  passage.questions.flatMap((q, i) => (picks[i] === q.answer ? [] : [{ id: `${date}:${i}`, front: q.q, back: `${q.options[q.answer]}. ${q.why}`, note: passage.title }]));

type Step = "read" | "passage" | "revise";

export default function Today({ editions, recorded, progress, known, setKnown }: { editions: Edition[]; recorded: Record<string, string>; progress: Progress; known: string[]; setKnown: SetKnown }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("read");
  const [asking, setAsking] = useState(false);
  const [mailed, setMailed] = useStored("gk-email", false);
  const reader = useReader(recorded);
  const newest = editions[0];
  const edition = editions.find((e) => e.date === picked) ?? newest;
  const { picks, streak, due, studiedToday } = progress;
  // Today, unless the page was built before the newest capsule's own day.
  const today = Math.max(useToday(), dayOf(newest.date));
  // The last seven days, or the first seven while the capsule is newer than that.
  const weekStart = Math.max(today - 6 * DAY, dayOf(editions[editions.length - 1].date));
  const week = Array.from({ length: 7 }, (_, i) => isoDay(weekStart + i * DAY));
  const late = dayOf(newest.date) < today;

  const show = (to: Step) => {
    reader.stop();
    setStep(to);
    document.getElementById("gk-steps")?.scrollIntoView({ block: "start" });
  };
  const open = (date: string) => { reader.stop(); setPicked(date); setStep("read"); };

  const steps: [Step, string, boolean][] = [
    ["read", "Read", edition.stories.every((s) => known.includes(s.id)) || !!picks[edition.date]],
    ["passage", "Passage", !!picks[edition.date]],
    ["revise", due.length ? `Revise ${due.length}` : "Revise", false],
  ];
  const mailButton = !mailed && <button className="a-btn" onClick={() => setAsking(true)}>Email me the next one</button>;
  const missedDay = editions.find((e) => !picks[e.date] && week.includes(e.date));

  return (
    <section>
      <Head title={edition === newest && !late ? "Today’s news, with the law behind it" : `The capsule for ${weekday(edition.date, "long")}`}
        lead={<>{fmtDate(edition.date)}. {edition.stories.length} stories, one passage and your revision, in about ten minutes.{late && edition === newest && " This is the newest one."}</>} people={[6, 3]} />
      <div className="a-gk">
        <aside className="a-gk-side">
          <ol className="g-week" aria-label="This week">
            {week.map((date) => {
              const there = editions.some((e) => e.date === date);
              const done = !!picks[date];
              return (
                <li key={date}>
                  <span aria-hidden="true">{weekday(date, "narrow")}</span>
                  <button disabled={!there} aria-pressed={date === edition.date} data-done={done || undefined} onClick={() => open(date)}
                    aria-label={`${weekday(date, "long")} ${fmtDate(date, false)}${done ? ", done" : there ? "" : dayOf(date) > today ? ", not out yet" : ", no capsule"}`}>{+date.slice(8)}</button>
                </li>
              );
            })}
          </ol>
          <div className="a-answer a-dark g-streak">
            <div role="status">
              {streak ? <p className="a-reach"><strong>{streak}</strong><span>{streak === 1 ? "day" : "days"}<br />in a row</span></p> : <h2>Start your streak today</h2>}
              <p>{studiedToday ? "Today is counted. Come back tomorrow." : streak ? "Finish a passage or your revision today to keep it going." : "Finish the passage, and come back tomorrow for the next one."}</p>
            </div>
            {mailed ? <p>The capsule comes to your email from 7 am.</p> : <button className="a-btn" onClick={() => setAsking(true)}>Email me every morning</button>}
          </div>
        </aside>
        <div>
          <div className="a-filters g-steps" id="gk-steps" role="group" aria-label="Today’s steps">
            {steps.map(([id, label, done]) => (
              <button key={id} aria-pressed={step === id} onClick={() => show(id)}>{label}{done && <span className="g-tick"><span className="a-sr">, done</span></span>}</button>
            ))}
            {step === "read" && edition.stories.every(reader.has) && (
              <button className="a-link g-listen" onClick={() => reader.read("all", edition.stories)}>{reader.reading === "all" ? "Stop listening" : "Listen to all of it"}</button>
            )}
          </div>
          {step === "read" && (
            <>
              <StoryList items={edition.stories} known={known} setKnown={setKnown} reader={reader} />
              <div className="g-next a-panel">
                <div><h2>{edition.passage.title}</h2><p>A short passage on one of these stories, with five questions like the ones in CLAT.</p></div>
                <button className="a-btn" onClick={() => { progress.keep(storyCards(edition)); show("passage"); }}>{picks[edition.date] ? "See your answers" : "Take the passage"}</button>
              </div>
            </>
          )}
          {step === "passage" && (
            <Passage key={edition.date} edition={edition} done={picks[edition.date]} streak={streak}
              onFinish={(chosen) => {
                progress.finish(edition.date, chosen);
                progress.keep(storyCards(edition));
                progress.keep(missedCards(edition, chosen), true);
              }}
              next={due.length ? <button className="a-btn" onClick={() => show("revise")}>Revise {due.length} {due.length === 1 ? "card" : "cards"}</button> : mailButton} />
          )}
          {step === "revise" && (
            <Revise progress={progress} next={missedDay
              ? <button className="a-btn" onClick={() => open(missedDay.date)}>{missedDay === newest && !late ? "Read today’s capsule" : `Read ${weekday(missedDay.date, "long")}’s capsule`}</button>
              : mailButton} />
          )}
        </div>
      </div>
      {asking && <MorningEmail onClose={() => setAsking(false)} onSaved={() => setMailed(true)} />}
    </section>
  );
}
