import type { Metadata } from "next";
import { Download } from "lucide-react";
import { PAPERS } from "@/portal/content/papers";

export const metadata: Metadata = { title: "Past papers" };

export default function PapersPage() {
  return (
    <>
      <h1>Past papers</h1>
      <p className="pt-lead">
        Sit one in a single two-hour stretch, on paper, with the phone in another room. CLAT is a pen-and-paper exam.
      </p>
      <ul className="pt-list">
        {PAPERS.map((paper) => (
          <li key={paper.year}>
            <a href={encodeURI(paper.file)} target="_blank" rel="noopener noreferrer" className="pt-row">
              <span className="pt-row-main">
                <strong>CLAT {paper.year}</strong>
                <span>{paper.hasKey ? "Question paper with answer key" : "Question paper only"}</span>
              </span>
              <span className="pt-row-meta">{paper.questions} questions</span>
              <span className="pt-row-state">
                PDF, {paper.size}
                <Download size={16} aria-hidden />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="pt-muted">
        Papers up to 2023 had 150 questions in the same two hours. From 2024 there are 120, so an older paper will feel
        more rushed than the real one.
      </p>
    </>
  );
}
