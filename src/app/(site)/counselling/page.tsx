import type { Metadata } from "next";
import CounsellingForm from "@/site/CounsellingForm";
import { site } from "@/site/data";

export const metadata: Metadata = {
  title: "Free counselling",
  description: "Book a free session with a senior CLATutor teacher about CLAT, AILET and law as a career.",
};

export default function CounsellingPage() {
  return (
    <section className="ct-section ct-verdict ct-fill">
      <div className="ct-wrap ct-split">
        <div>
          <h1>Free <em>counselling</em></h1>
          <p>A one-to-one session with a senior teacher, by appointment. Students usually ask:</p>
          <ul className="ct-plain">
            <li>Which course and subjects should I choose?</li>
            <li>When is the right time to start preparing?</li>
            <li>How do I plan for CLAT and AILET together?</li>
          </ul>
          <p>
            Call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a> or email{" "}
            <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </div>
        <CounsellingForm />
      </div>
    </section>
  );
}
