"use client";

import { useMemo } from "react";
import { dayOf, useStored, useToday } from "../air1/lib";
import Shell, { useTabs } from "../air1/Shell";
import type { Edition } from "./editions";
import Flashcards from "./Flashcards";
import News from "./News";
import { useProgress } from "./progress";
import Quiz from "./Quiz";
import StaticGk from "./StaticGk";
import type { GkItem } from "./stories";
import Today from "./Today";

const TABS = [
  ["today", "Today"],
  ["news", "All news"],
  ["flashcards", "Flashcards"],
  ["quiz", "Quiz"],
  ["static", "Static GK"],
] as const;

export default function Capsule({ editions: published, stories, recorded, teamPhotos }: { editions: Edition[]; stories: GkItem[]; recorded: Record<string, string>; teamPhotos: boolean }) {
  const state = useTabs(TABS);
  const { tab, go } = state;
  // Story and card ids the student has marked as known, shared by the stories and the flashcards.
  const [known, setKnown] = useStored<string[]>("gk", []);
  const today = useToday();
  const progress = useProgress(today);
  // A capsule is approved the evening before, so it waits in the page until its own day begins in India.
  const { editions, newestFirst } = useMemo(() => {
    const out = published.filter((e) => dayOf(e.date) <= today);
    const early = new Set(out.length ? published.filter((e) => !out.includes(e)).flatMap((e) => e.stories.map((s) => s.id)) : []);
    return {
      editions: out.length ? out : published, // the prerendered page does not know the date yet
      newestFirst: stories.filter((s) => !early.has(s.id)).sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [published, stories, today]);
  return (
    <Shell product="GK Capsule" state={state} teamPhotos={teamPhotos}
      mentorText="Hi CLATutor, I'm using the GK Capsule and would like to talk about CLAT preparation.">
      {tab === "today" && <Today editions={editions} recorded={recorded} progress={progress} known={known} setKnown={setKnown} />}
      {tab === "news" && <News stories={newestFirst} recorded={recorded} known={known} setKnown={setKnown} practise={() => go("flashcards")} />}
      {tab === "flashcards" && <Flashcards stories={newestFirst} known={known} setKnown={setKnown} missed={(card) => progress.keep([card], true)} />}
      {tab === "quiz" && <Quiz editions={editions} stories={newestFirst} readNews={() => go("today")} />}
      {tab === "static" && <StaticGk />}
    </Shell>
  );
}
