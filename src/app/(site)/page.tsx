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
import Stats from "@/site/Stats";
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
        <div className="ct-caption ct-caption-main" data-from="0" data-to="0.16">
          <h1>Your seat at a National Law University starts here.</h1>
          <p>CLAT coaching in five Bangalore centres and live online, since 2008.</p>
          <div className="ct-actions">
            <Link href="/counselling" className="ct-button">Book free counselling</Link>
            <Link href="/courses" className="ct-button ct-button-line">See the courses</Link>
          </div>
        </div>
        <div className="ct-caption" data-from="0.24" data-to="0.42">
          <h2>Read the facts.</h2>
          <p>Every CLAT question hands you a passage. The answer is already in it.</p>
        </div>
        <div className="ct-caption" data-from="0.5" data-to="0.68">
          <h2>Apply the rule.</h2>
          <p>No prior law needed. You take the principle you are given and test it on new facts.</p>
        </div>
        <div className="ct-caption" data-from="0.81" data-to="1">
          <h2>Make the call.</h2>
          <p>That is how lawyers think, and it is what we teach.</p>
        </div>
      </GavelScene>

      <Stats />

      <div className="ct-ticker" role="img" aria-label="Law schools that admit through CLAT">
        <div aria-hidden="true">
          {[...lawSchools, ...lawSchools].map((n, i) => <span key={i}>{n}</span>)}
        </div>
      </div>

      <section className="ct-section">
        <div className="ct-wrap ct-split ct-split-center">
          <Reveal>
            <h2>Try one now</h2>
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
            <h2>120 questions in 120 minutes</h2>
            <p className="ct-lead">One bar for each question. Choose a section to try it.</p>
          </Reveal>
          <PaperBar />
        </div>
      </section>

      <section className="ct-section ct-glow">
        <div className="ct-wrap">
          <Reveal className="ct-center">
            <h2>Where are you now?</h2>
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
            <h2>Class ends. Preparation doesn’t.</h2>
          </Reveal>
          <Screens live={toolLinks.map((t) => t.href)} />
        </div>
      </section>

      <section className="ct-section">
        <div className="ct-wrap">
          <Reveal>
            <h2>Hear it from students</h2>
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
            <h2>Five centres across Bangalore</h2>
          </Reveal>
          <CentreMap />
        </div>
      </section>

      <section className="ct-section ct-verdict">
        <div className="ct-wrap ct-split ct-split-center">
          <Reveal>
            <h2>Talk to a senior teacher, free</h2>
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
