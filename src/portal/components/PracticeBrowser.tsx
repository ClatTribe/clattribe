"use client";

import { useState } from "react";
import { SECTIONS } from "../content/exam";
import type { SectionId, TestSummary } from "../content/types";
import { Tabs } from "./Motion";
import TestList from "./TestList";

type Choice = "all" | SectionId;

export default function PracticeBrowser({ tests }: { tests: TestSummary[] }) {
  const [choice, setChoice] = useState<Choice>("all");
  const tabs: { id: Choice; label: string; count: number }[] = [
    { id: "all", label: "All", count: tests.length },
    ...SECTIONS.map((s) => ({ id: s.id, label: s.short, count: tests.filter((t) => t.section === s.id).length })),
  ];
  return (
    <>
      <Tabs label="Section" tabs={tabs} value={choice} onChange={setChoice} />
      <TestList key={choice} tests={choice === "all" ? tests : tests.filter((t) => t.section === choice)} />
    </>
  );
}
