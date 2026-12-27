import type { Metadata } from "next";
import PracticeBrowser from "@/portal/components/PracticeBrowser";
import { TEST_SUMMARIES } from "@/portal/content/tests";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <>
      <h1>
        Practice <em>against the clock</em>
      </h1>
      <p className="pt-lead">Marked as in the exam: +1 for a right answer, −0.25 for a wrong one.</p>
      <PracticeBrowser tests={TEST_SUMMARIES} />
    </>
  );
}
