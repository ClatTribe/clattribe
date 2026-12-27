import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/site/Reveal";
import { batch, courses, online, whatsappLink } from "@/site/data";

export const metadata: Metadata = {
  title: "Courses",
  description: "Foundation, Law Entrance, and Crash and Revision courses for CLAT and AILET, in Bangalore and online.",
};

export default function CoursesPage() {
  return (
    <>
      <section className="ct-pagehead">
        <div className="ct-wrap">
          <h1>Courses</h1>
          <p>
            Three courses, chosen by how long you have before the exam. New {batch.exam} batches
            start on {batch.starts}.
          </p>
        </div>
      </section>
      <section className="ct-section">
        <div className="ct-wrap ct-course-list">
          {courses.map((c) => (
            <article key={c.id} id={c.id}><Reveal className="ct-card">
              <div>
                <h2>{c.name}</h2>
                <p className="ct-course-when">{c.forWhom}</p>
              </div>
              <div>
                <p>{c.summary}</p>
                <ul className="ct-ticks">
                  {c.includes.map((i) => <li key={i}>{i}</li>)}
                </ul>
                <a className="ct-link" href={whatsappLink(`Hello CLATutor, please send me the timings and fees for the ${c.name} course.`)}>
                  Ask for timings and fees on WhatsApp
                </a>
              </div>
            </Reveal></article>
          ))}
        </div>
      </section>
      <section className="ct-section ct-glow" id="online">
        <div className="ct-wrap ct-batch">
          <div>
            <h2>{batch.exam} <em>online</em></h2>
            <p>
              Live classes where you can speak to the teacher, separate doubt sessions, and a batch
              small enough to be known by name.
            </p>
            <Link href="/counselling" className="ct-button">Book free counselling</Link>
          </div>
          <dl className="ct-facts">
            {online.facts.map(([term, value]) => (
              <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
