import type { Metadata } from "next";
import Link from "next/link";
import CentreMap from "@/site/CentreMap";
import CounsellingForm from "@/site/CounsellingForm";
import CoursePicker from "@/site/CoursePicker";
import GavelScene from "@/site/GavelScene";
import PaperBar from "@/site/PaperBar";
import PassageQuestion from "@/site/PassageQuestion";
import Reveal from "@/site/Reveal";
import Screens from "@/site/Screens";
import Stats, { DaysToExam } from "@/site/Stats";
import StudentVideos from "@/site/StudentVideos";
import { batch, lawSchools, legalQuestion, online, site } from "@/site/data";
import { toolLinks } from "@/site/nav";

export const metadata: Metadata = {
  title: { absolute: "CLATutor: CLAT coaching in Bangalore and online" },
};

export default function HomePage() {
  return (
    <>
      <GavelScene>
        <div className="ct-caption ct-hero ct-wrap" data-from="0" data-to="0.1">
          <a href={site.reviews} className="ct-pill">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.100L1.800 9.400 9 8.600z" />
            </svg>
            4.9 on Google, from 109 reviews
          </a>
          <p className="ct-hero-line">Five Bangalore centres and live online, since 2008</p>
          <h1>Your seat at a <em>National Law University</em> starts here.</h1>
          <div className="ct-actions">
            <Link href="/counselling" className="ct-button">Book free counselling</Link>
            <Link href="/courses" className="ct-button ct-button-line">Explore courses</Link>
          </div>
          <p className="ct-hero-try">
            Try a question:
            <Link href="/practice#legal">Legal reasoning</Link>
            <Link href="/practice#logical">Logical reasoning</Link>
            <Link href="/practice#english">English</Link>
          </p>
        </div>
        <div className="ct-caption ct-hero-cards" data-from="0" data-to="0.1">
          <Link href="/courses#online" className="ct-hero-batch">
            <b><small>Jan</small>1</b>
            <strong>New {batch.exam} batch</strong>
            <span>25 students, live online</span>
          </Link>
          <div className="ct-hero-days ct-dark">
            <b><DaysToExam /></b>
            <span>days to {batch.exam}<strong>Expected 5 Dec 2027</strong></span>
          </div>
        </div>
        <div className="ct-caption ct-wrap" data-from="0.2" data-to="0.36">
          <h2>Read the <em>facts.</em></h2>
          <p>Every CLAT question hands you a passage. The answer is already in it.</p>
        </div>
        <div className="ct-caption ct-wrap" data-from="0.44" data-to="0.62">
          <h2>Apply the <em>rule.</em></h2>
          <p>No prior law needed. You take the principle you are given and test it on new facts.</p>
        </div>
        <div className="ct-caption ct-wrap" data-from="0.76" data-to="1">
          <h2>Make the <em>call.</em></h2>
          <p>That is how lawyers think, and it is what we teach.</p>
        </div>
      </GavelScene>

      <section className="ct-section ct-dark">
        <div className="ct-wrap">
          <Reveal className="ct-center">
            <h2>A small batch, <em>and a year of serious work.</em></h2>
            <p className="ct-lead">What comes with the {batch.exam} live online course.</p>
          </Reveal>
          <Reveal order={1}><Stats /></Reveal>
        </div>
        <div className="ct-ticker" role="img" aria-label="Law schools that admit through CLAT">
          <div aria-hidden="true">
            {[...lawSchools, ...lawSchools].map((n, i) => <span key={i}>{n}</span>)}
          </div>
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap ct-split ct-split-center">
          <Reveal>
            <h2>Try one <em>now</em></h2>
            <p className="ct-lead">
              This is what legal reasoning looks like in the paper. Pick an answer and watch the
              deciding words light up in the passage.
            </p>
            <Link href="/practice" className="ct-link">Four more, one from each section</Link>
          </Reveal>
          <Reveal order={1} className="ct-sheet-lift">
            <PassageQuestion title="Legal reasoning" question={legalQuestion} />
          </Reveal>
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap">
          <Reveal>
            <h2>120 questions in <em>120 minutes</em></h2>
            <p className="ct-lead">One bar for each question. Choose a section to try it.</p>
          </Reveal>
          <PaperBar />
        </div>
      </section>

      <section className="ct-section ct-glow">
        <div className="ct-wrap">
          <Reveal className="ct-center">
            <h2>Where are you <em>now?</em></h2>
            <p className="ct-lead">The right course depends on how long you have before the exam.</p>
          </Reveal>
          <Reveal order={1}><CoursePicker /></Reveal>
          <Reveal className="ct-online">
            <div>
              <h3>{batch.exam} live online</h3>
              <p>New batch starts on {batch.starts}. {online.facts[1][1]}, mentored by NLSIU graduates.</p>
            </div>
            <p className="ct-online-fee">{online.fee}</p>
            <Link href="/courses#online" className="ct-button">What you get</Link>
          </Reveal>
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap">
          <Reveal className="ct-center">
            <h2>Class ends. <em>Preparation doesn’t.</em></h2>
          </Reveal>
          <Screens live={toolLinks.map((t) => t.href)} />
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap">
          <Reveal>
            <h2>Hear it from <em>students</em></h2>
            <p className="ct-lead">
              Rated 4.9 on Google. <a href={site.reviews}>Read all 109 reviews</a>.
            </p>
          </Reveal>
          <Reveal order={1}><StudentVideos /></Reveal>
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap">
          <Reveal>
            <h2>Five centres across <em>Bangalore</em></h2>
          </Reveal>
          <CentreMap />
        </div>
      </section>

      <section className="ct-section ct-verdict">
        <div className="ct-wrap ct-split ct-split-center">
          <Reveal>
            <h2>Talk to a senior teacher, <em>free</em></h2>
            <p className="ct-lead">
              When to start, which course fits, how to plan around boards. Sessions are by
              appointment.
            </p>
            <p>Or call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.</p>
          </Reveal>
          <Reveal order={1}><CounsellingForm /></Reveal>
        </div>
      </section>
    </>
  );
}
