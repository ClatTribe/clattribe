"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { courses } from "./data";

const stages = [
  { label: "Class 9 or 10", course: "foundation", why: "You have time on your side. Build reading and reasoning now, and the timed papers will feel familiar later." },
  { label: "Class 11", course: "foundation", why: "Start with concepts this year, then move into full papers before boards take over." },
  { label: "Class 12", course: "law-entrance", why: "Full syllabus and a test every week, planned to run alongside your board exams." },
  { label: "Finished Class 12", course: "law-entrance", why: "Another attempt needs more tests and sharper feedback, not the same notes again." },
  { label: "Weeks to go", course: "crash", why: "No new theory. Revise what scores, fix your timing and protect your accuracy." },
];

export default function CoursePicker() {
  const [at, setAt] = useState(2);
  const stage = stages[at];
  const course = courses.find((c) => c.id === stage.course)!;
  return (
    <div className="ct-picker">
      <div className="ct-picker-tabs" role="group" aria-label="Where are you now?">
        {stages.map((s, i) => (
          <button key={s.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            {i === at && (
              <motion.span layoutId="picker" className="ct-picker-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
            )}
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <div className="ct-picker-card" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={at}
            className="ct-picker-body"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div>
              <h3>{course.name}</h3>
              <p>{stage.why}</p>
              <Link href={`/courses#${course.id}`} className="ct-button">See this course</Link>
            </div>
            <ul className="ct-ticks">
              {course.includes.map((x, i) => (
                <motion.li key={x} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.08 }}>
                  {x}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
