import type { Metadata } from "next";
import SectionPanels from "@/portal/components/SectionPanels";
import { EXAM, SECTIONS } from "@/portal/content/exam";
import { NOTES } from "@/portal/content/notes";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <>
      <header className="pt-bleed pt-head">
        <h1>One paper, five sections</h1>
        <p className="pt-lead">
          {EXAM.questions} questions in {EXAM.minutes} minutes, split by share of the marks. Open a section for the
          method, then drill it.
        </p>
      </header>
      <SectionPanels
        sections={SECTIONS.map(({ id, name, short, share, range, summary }) => ({
          id,
          name,
          short,
          share,
          summary,
          detail: `${range} questions, ${NOTES[id].readMinutes} min read`,
        }))}
      />
    </>
  );
}
