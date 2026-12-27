"use client";

import { useStored } from "../air1/lib";
import Shell, { useTabs } from "../air1/Shell";
import Flashcards from "./Flashcards";
import News from "./News";
import Quiz from "./Quiz";
import StaticGk from "./StaticGk";

const TABS = [
  ["news", "News"],
  ["flashcards", "Flashcards"],
  ["quiz", "Quiz"],
  ["static", "Static GK"],
] as const;

export default function Capsule({ teamPhotos }: { teamPhotos: boolean }) {
  const state = useTabs(TABS);
  const { tab, go } = state;
  // Story and card ids the student has marked as known, shared by the news list and the flashcards.
  const [known, setKnown] = useStored<string[]>("gk", []);
  return (
    <Shell product="GK Capsule" state={state} teamPhotos={teamPhotos}
      mentorText="Hi CLATutor, I'm using the GK Capsule and would like to talk about CLAT preparation.">
      {tab === "news" && <News known={known} setKnown={setKnown} practise={() => go("flashcards")} />}
      {tab === "flashcards" && <Flashcards known={known} setKnown={setKnown} />}
      {tab === "quiz" && <Quiz readNews={() => go("news")} />}
      {tab === "static" && <StaticGk />}
    </Shell>
  );
}
