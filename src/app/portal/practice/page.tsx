import type { Metadata } from "next";
import PracticeBrowser from "@/portal/components/PracticeBrowser";
import { TEST_SUMMARIES } from "@/portal/content/tests";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <>
      <header className="pt-bleed pt-head">
        <h1>Practice against the clock</h1>
        <p className="pt-lead">Marked as in the exam: +1 for a right answer, −0.25 for a wrong one.</p>
      </header>
      <PracticeBrowser tests={TEST_SUMMARIES} />
    </>
  );
}
