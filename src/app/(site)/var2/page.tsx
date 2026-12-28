import type { Metadata } from "next";
import Link from "next/link";
import HomeSections from "@/site/HomeSections";
import { sharing } from "@/site/share";
import StudentHero from "@/site/StudentHero";

/* A second look for CLATutor to compare with the home page. Not linked from the site, and kept out of search. */
export const metadata: Metadata = {
  ...sharing("CLATutor: website option 2", "Real CLATutor students, in their own words. Coaching at five Bangalore centres and live online.", "var2", "/var2"),
  title: { absolute: "CLATutor: website option 2" },
  robots: { index: false, follow: false },
};

export default function StudentsVersionPage() {
  return (
    <div className="ct-var2">
      <section className="ct-students">
        <div className="ct-wrap ct-students-top">
          <h1>They made it. <br />You’re next.</h1>
          <div>
            <p>
              Real CLATutor students, in their own words. Coaching at five Bangalore centres and
              live online, since 2008.
            </p>
            <div className="ct-actions">
              <Link href="/counselling" className="ct-button">Book free counselling</Link>
              <Link href="/courses" className="ct-button ct-button-line">See courses</Link>
            </div>
          </div>
        </div>
        <StudentHero />
      </section>
      <HomeSections studentVideos={false} />
    </div>
  );
}
