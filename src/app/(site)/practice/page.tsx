import type { Metadata } from "next";
import Link from "next/link";
import PassageQuestion from "@/site/PassageQuestion";
import Reveal from "@/site/Reveal";
import { sections } from "@/site/data";

export const metadata: Metadata = {
  title: "Practice",
  description: "Five short CLAT-style questions, one from each section, with every option explained.",
};

export default function PracticePage() {
  return (
    <>
      <section className="ct-pagehead">
        <div className="ct-wrap">
          <h1>Practice</h1>
          <p>
            One short question from each section. Wrong answers are explained too, because knowing
            why an option fails is half the skill.
          </p>
        </div>
      </section>
      {sections.map((s) => (
        <section key={s.id} id={s.id} className="ct-section ct-practice">
          <Reveal className="ct-wrap ct-practice-grid">
            <div>
              <h2>{s.name}</h2>
              <p>{s.asks}</p>
              <p>{s.range} of the 120 questions.</p>
            </div>
            <PassageQuestion title="Read the passage" question={s.question} />
          </Reveal>
        </section>
      ))}
      <section className="ct-section ct-verdict">
        <div className="ct-wrap ct-closing">
          <h2>Want to know <em>where you stand?</em></h2>
          <p>Talk through your answers with a senior teacher in a free session.</p>
          <Link href="/counselling" className="ct-button">Book free counselling</Link>
        </div>
      </section>
    </>
  );
}
