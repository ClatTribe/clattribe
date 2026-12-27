import type { Metadata } from "next";
import Progress from "@/portal/components/Progress";
import { TESTS } from "@/portal/content/tests";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  const tests = TESTS.map(({ id, title, questions }) => ({
    id,
    title,
    questions: questions.map(({ id, section, text, options, correct, explanation }) => ({
      id,
      section,
      text,
      options,
      correct,
      explanation,
    })),
  }));
  return <Progress tests={tests} />;
}
