import type { Metadata } from "next";
import Link from "next/link";
import CentreMap from "@/site/CentreMap";
import CounsellingForm from "@/site/CounsellingForm";
import CoursePicker from "@/site/CoursePicker";
import PaperBar from "@/site/PaperBar";
import PassageQuestion from "@/site/PassageQuestion";
import Reveal from "@/site/Reveal";
import Screens from "@/site/Screens";
import Stats from "@/site/Stats";
import StudentVideos from "@/site/StudentVideos";
import TeacherStage from "@/site/TeacherStage";
import { batch, lawSchools, legalQuestion, online, site } from "@/site/data";
import { toolLinks } from "@/site/nav";
import { teachers } from "@/site/teachers";

export const metadata: Metadata = {
  title: { absolute: "CLATutor: CLAT coaching in Bangalore and online" },
};

export default function HomePage() {
  return (
    <>
      <section className={teachers.length ? "ct-hero" : "ct-hero is-bare"}>
        <h1>
          We’re <br className="ct-phone" />on <br className="ct-wide" />your <br className="ct-phone" />side.
        </h1>
        {teachers.length > 0 && <TeacherStage teachers={teachers} />}
        <div className="ct-hero-foot">
          <div className="ct-wrap">
            <p>
              {teachers.length > 0 ? "Nine teachers, five Bangalore centres" : "Five Bangalore centres"} and live
              classes online. Coaching for CLAT since 2008.
            </p>
            <div className="ct-actions">
              <Link href="/counselling" className="ct-button">Book free counselling</Link>
              <Link href="/about" className="ct-button ct-button-line">Meet the teachers</Link>
            </div>
          </div>
        </div>
      </section>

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

      {toolLinks.length > 0 && (
        <section className="ct-section">
          <div className="ct-wrap">
            <Reveal className="ct-center">
              <h2>Class ends. <em>Preparation doesn’t.</em></h2>
            </Reveal>
            <Screens live={toolLinks.map((t) => t.href)} />
          </div>
        </section>
      )}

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
