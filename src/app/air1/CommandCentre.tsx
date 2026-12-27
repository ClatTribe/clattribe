"use client";

import { useEffect } from "react";
import { DATA_CHECKED, SOURCES, type Category } from "./data";
import { fmtDate, useStored, useToday } from "./lib";
import Shell, { useTabs } from "./Shell";
import Predictor from "./sections/Predictor";
import Forms from "./sections/Forms";
import Compare from "./sections/Compare";
import Eligibility from "./sections/Eligibility";
import ScorePlanner from "./sections/ScorePlanner";
import Papers from "./sections/Papers";
import StudyPlan from "./sections/StudyPlan";
import MindJournals from "./sections/MindJournals";
import { Sheets, Faqs } from "./sections/Reference";

const TABS = [
  ["predictor", "Rank predictor"],
  ["mind-journals", "Mind Journals"],
  ["forms", "Dates"],
  ["compare", "Compare NLUs"],
  ["eligibility", "Eligibility"],
  ["score", "Score planner"],
  ["papers", "Papers"],
  ["plan", "Study plan"],
  ["sheets", "Cheat sheets"],
  ["faq", "Questions"],
] as const;
export type TabId = (typeof TABS)[number][0];

export const MENTOR_TEXT = "Hi CLATutor, I'm using the AIR 1 Command Centre and would like to talk about CLAT preparation.";

export default function CommandCentre({ teamPhotos }: { teamPhotos: boolean }) {
  const today = useToday();
  const state = useTabs(TABS);
  const { tab, go } = state;
  const [rank, setRank] = useStored("rank", 800);
  const [category, setCategory] = useStored<Category>("category", "General");

  // The capsule was a tab here for a short time, so links to it still work.
  useEffect(() => {
    if (location.hash === "#gk") location.replace("/gk-capsule");
  }, []);

  return (
    <Shell product="AIR 1 Command Centre" state={state} mentorText={MENTOR_TEXT} teamPhotos={teamPhotos} foot={
        <details>
          <summary>Where these facts come from</summary>
          <p>Last checked on {fmtDate(DATA_CHECKED)}. Most are published reports of official notices, so confirm on the official site before you pay or apply.</p>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.fact}>{s.fact}: <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>
            ))}
          </ul>
        </details>
      }>
      {tab === "predictor" && <Predictor rank={rank} setRank={setRank} category={category} setCategory={setCategory} go={go} />}
      {tab === "mind-journals" && <MindJournals />}
      {tab === "forms" && <Forms today={today} />}
      {tab === "compare" && <Compare category={category} setCategory={setCategory} />}
      {tab === "eligibility" && <Eligibility category={category} setCategory={setCategory} />}
      {tab === "score" && <ScorePlanner useRank={(r) => { setRank(r); go("predictor"); }} />}
      {tab === "papers" && <Papers today={today} />}
      {tab === "plan" && <StudyPlan today={today} />}
      {tab === "sheets" && <Sheets />}
      {tab === "faq" && <Faqs />}
    </Shell>
  );
}
