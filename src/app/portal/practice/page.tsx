import type { Metadata } from "next";
import TestList from "@/portal/components/TestList";
import { TEST_SUMMARIES } from "@/portal/content/tests";

export const metadata: Metadata = { title: "Practice" };

const GROUPS = [
  { title: "Whole paper", kind: "diagnostic" },
  { title: "Current affairs and GK", kind: "gk" },
  { title: "Section drills", kind: "drill" },
] as const;

export default function PracticePage() {
  return (
    <>
      <h1>Practice</h1>
      <p className="pt-lead">Everything is timed and marked as in the exam: +1 for a right answer, −0.25 for a wrong one.</p>
      {GROUPS.map((group) => (
        <section className="pt-block" key={group.kind}>
          <h2>{group.title}</h2>
          <TestList tests={TEST_SUMMARIES.filter((t) => t.kind === group.kind)} />
        </section>
      ))}
    </>
  );
}
