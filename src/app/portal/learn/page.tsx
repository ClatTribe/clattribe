import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXAM, SECTIONS } from "@/portal/content/exam";
import { NOTES } from "@/portal/content/notes";
import { TEST_SUMMARIES } from "@/portal/content/tests";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <>
      <h1>Learn</h1>
      <p className="pt-lead">
        CLAT has {EXAM.questions} questions in {EXAM.minutes} minutes, in five sections. Each has a short note on method,
        then drills.
      </p>
      <div className="pt-paper" aria-hidden>
        {SECTIONS.map((s) => (
          <span key={s.id} style={{ flexGrow: s.share }}>
            {s.short}
            <b>{s.share}%</b>
          </span>
        ))}
      </div>
      <ul className="pt-list">
        {SECTIONS.map((s) => {
          const drills = TEST_SUMMARIES.filter((t) => t.section === s.id).length;
          return (
            <li key={s.id}>
              <Link href={`/portal/learn/${s.id}`} className="pt-row">
                <span className="pt-row-main">
                  <strong>{s.name}</strong>
                  <span>{s.summary}</span>
                </span>
                <span className="pt-row-meta">
                  {s.range} questions
                  <br />
                  {drills} {drills === 1 ? "drill" : "drills"}
                </span>
                <span className="pt-row-state">
                  {NOTES[s.id].readMinutes} min read
                  <ArrowRight size={16} aria-hidden />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
