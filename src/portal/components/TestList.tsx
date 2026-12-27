"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SECTION_BY_ID } from "../content/exam";
import type { TestSummary } from "../content/types";
import { formatMarks, sumTallies } from "../lib/scoring";
import { usePortal } from "../lib/store";

export default function TestList({ tests }: { tests: TestSummary[] }) {
  const { attempts, drafts } = usePortal();
  return (
    <ul className="pt-list">
      {tests.map((test) => {
        const last = attempts.findLast((a) => a.testId === test.id);
        const score = last && sumTallies(Object.values(last.tallies));
        return (
          <li key={test.id}>
            <Link href={`/portal/test/${test.id}`} className="pt-row">
              <span className="pt-row-main">
                <strong>{test.title}</strong>
                <span>{test.blurb}</span>
              </span>
              <span className="pt-row-meta">
                {test.section ? SECTION_BY_ID[test.section].short : "All sections"}
                <br />
                {test.count} questions, {test.minutes} min
              </span>
              <span className="pt-row-state">
                {drafts[test.id] ? "Resume" : score ? `${formatMarks(score.marks)} / ${score.total}` : "Start"}
                <ArrowRight size={16} aria-hidden />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
