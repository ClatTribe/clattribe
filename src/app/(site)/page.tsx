import type { Metadata } from "next";
import Link from "next/link";
import TeacherStage from "@/site/TeacherStage";
import { teachers } from "@/site/teachers";
import HomeSections from "@/site/HomeSections";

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

      <HomeSections />
    </>
  );
}
