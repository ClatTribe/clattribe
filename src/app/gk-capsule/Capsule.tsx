"use client";

import { useMemo } from "react";
import { useStored, useToday } from "../air1/lib";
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

export default function Capsule({ editions, stories, teamPhotos }: { editions: Edition[]; stories: GkItem[]; teamPhotos: boolean }) {
  const state = useTabs(TABS);
  const { tab, go } = state;
  // Story and card ids the student has marked as known, shared by the stories and the flashcards.
  const [known, setKnown] = useStored<string[]>("gk", []);
  const progress = useProgress(useToday());
  const newestFirst = useMemo(() => [...stories].sort((a, b) => b.date.localeCompare(a.date)), [stories]);
  return (
    <Shell product="GK Capsule" state={state} teamPhotos={teamPhotos}
      mentorText="Hi CLATutor, I'm using the GK Capsule and would like to talk about CLAT preparation.">
      {tab === "today" && <Today editions={editions} progress={progress} known={known} setKnown={setKnown} />}
      {tab === "news" && <News stories={newestFirst} known={known} setKnown={setKnown} practise={() => go("flashcards")} />}
      {tab === "flashcards" && <Flashcards stories={newestFirst} known={known} setKnown={setKnown} missed={(card) => progress.keep([card], true)} />}
      {tab === "quiz" && <Quiz editions={editions} stories={stories} readNews={() => go("today")} />}
      {tab === "static" && <StaticGk />}
    </Shell>
  );
}
