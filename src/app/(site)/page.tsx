import type { Metadata } from "next";
import Link from "next/link";
import CounsellingForm from "@/site/CounsellingForm";
import PaperBar from "@/site/PaperBar";
import PassageQuestion from "@/site/PassageQuestion";
import { batch, centres, courses, legalQuestion, online, site, studentVideos } from "@/site/data";
import { toolLinks } from "@/site/nav";

export const metadata: Metadata = {
  title: { absolute: "CLATutor: CLAT coaching in Bangalore and online" },
};

const toolText: Record<string, string> = {
  "/portal": "Lessons, tests and current affairs between classes.",
  "/air1": "See which law universities your rank can reach, and track every form and date.",
};

export default function HomePage() {
  return (
    <>
      <section className="ct-hero">
        <div className="ct-wrap ct-hero-grid">
          <div className="ct-hero-text">
            <h1>
              <span>CLAT is a reading test.</span> <span>Learn to read it.</span>
            </h1>
            <p>
              CLATutor has prepared Bangalore’s law aspirants since 2008, in five centres and live
              online. Try a question and see how a passage gives up its answer.
            </p>
            <div className="ct-actions">
              <Link href="/counselling" className="ct-button">Book free counselling</Link>
              <Link href="/courses" className="ct-button ct-button-line">See the courses</Link>
            </div>
          </div>
          <PassageQuestion title="Legal reasoning" question={legalQuestion} />
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap ct-batch">
          <div>
            <h2>The {batch.exam} batch starts on {batch.starts}</h2>
            <p>
              For the exam expected in {batch.examMonth}. Join a classroom near you, or the live
              online batch from anywhere in India.
            </p>
            <Link href="/courses#online" className="ct-link">Everything in the online batch</Link>
          </div>
          <div>
            <h3>Live online batch</h3>
            <dl className="ct-facts">
              {online.facts.slice(0, 5).map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="ct-section ct-dark">
        <div className="ct-wrap">
          <h2>120 questions in 120 minutes</h2>
          <p className="ct-lead">
            One tick for each question, in proportion to the paper. Choose a section to try a
            question from it.
          </p>
          <PaperBar />
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap">
          <h2>Start from where you are</h2>
          <div className="ct-courses">
            {courses.map((c) => (
              <Link key={c.id} href={`/courses#${c.id}`} className="ct-course-row">
                <span className="ct-course-when">{c.forWhom}</span>
                <strong>{c.name}</strong>
                <span>{c.summary}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {toolLinks.length > 0 && (
        <section className="ct-section ct-section-joined">
          <div className="ct-wrap ct-tools">
            {toolLinks.map((t) => (
              <Link key={t.href} href={t.href}>
                <strong>{t.label}</strong>
                <span>{toolText[t.href]}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="ct-section ct-grey">
        <div className="ct-wrap ct-split">
          <div>
            <h2>Five centres across Bangalore</h2>
            <p>Visit the one nearest you and ask to sit in on a demo class.</p>
            <Link href="/centres" className="ct-link">Addresses and directions</Link>
          </div>
          <ul className="ct-centre-names">
            {centres.map((c) => (
              <li key={c.name}><a href={c.map}>{c.name}</a></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap ct-split">
          <div>
            <h2>Rated 4.9 by 109 people on Google</h2>
            <p>Hear from students in their own words, or read every review.</p>
            <a href={site.reviews} className="ct-link">Read the Google reviews</a>
          </div>
          <ul className="ct-videos">
            {studentVideos.map((v) => (
              <li key={v.name}>
                <a href={v.url} target="_blank" rel="noopener">
                  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
                  <strong>{v.name}</strong>
                  {v.detail && <span>{v.detail}</span>}
                  <span className="ct-videos-action">Watch video</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ct-section ct-yellow">
        <div className="ct-wrap ct-split">
          <div>
            <h2>Ask a senior teacher, for free</h2>
            <p>
              When to start, which subjects to choose, which course fits. Sessions are by
              appointment, so tell us how to reach you.
            </p>
            <p>
              Prefer to talk? Call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.
            </p>
          </div>
          <CounsellingForm />
        </div>
      </section>
    </>
  );
}
