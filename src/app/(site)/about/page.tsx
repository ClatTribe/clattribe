import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/site/Reveal";
import { site } from "@/site/data";
import { teachers } from "@/site/teachers";

export const metadata: Metadata = {
  title: "About",
  description: "CLATutor has taught law entrance aspirants in Bangalore since 2008.",
};

export default function AboutPage() {
  return (
    <>
      <section className="ct-pagehead">
        <div className="ct-wrap">
          <h1>Shaping minds <em>since 2008</em></h1>
          <p>
            CLATutor is a MindTree Education initiative. It began in Bangalore in the year of the
            first CLAT, and law entrance exams are still what it teaches.
          </p>
        </div>
      </section>
      <section className="ct-section">
        <div className="ct-wrap ct-people">
          <h2>Who you will <em>learn from</em></h2>
          {teachers.length > 0 ? (
            <ul className="ct-faces">
              {teachers.map((t, n) => (
                <li key={t.name}>
                  <Reveal order={n % 3}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/team/${n + 1}-portrait.webp`} alt="" width={480} height={576} loading="lazy" />
                    <h3>{t.name}</h3>
                    <p>{t.study}</p>
                    <p>{t.years} years teaching</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <Reveal className="ct-card">
                <h3>Pranab K. Mehta</h3>
                <p className="ct-course-when">Academic head</p>
                <p>
                  One of the senior-most teachers at CLATutor, with over a decade of training students
                  for CLAT, CAT, GMAT and other entrance exams. He runs academics and the technology
                  behind it.
                </p>
              </Reveal>
              <Reveal className="ct-card">
                <h3>Niraj Kumar</h3>
                <p className="ct-course-when">Mathematics</p>
                <p>
                  Teaching at CLATutor since 2008. He takes arithmetic and mathematics, and built the
                  institute’s ties with schools and colleges.
                </p>
              </Reveal>
            </>
          )}
        </div>
      </section>
      <section className="ct-section ct-verdict">
        <div className="ct-wrap ct-closing">
          <h2>Come and <em>meet us</em></h2>
          <p>
            Visit a centre, or call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.
          </p>
          <Link href="/centres" className="ct-button">Find a centre</Link>
        </div>
      </section>
    </>
  );
}
