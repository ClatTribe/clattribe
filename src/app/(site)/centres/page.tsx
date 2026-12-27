import type { Metadata } from "next";
import CentreMap from "@/site/CentreMap";
import Reveal from "@/site/Reveal";
import { centres, site } from "@/site/data";

export const metadata: Metadata = {
  title: "Centres",
  description: "CLATutor centres in Jayanagar, Malleshwaram, Yelahanka, Indiranagar and Whitefield.",
};

export default function CentresPage() {
  return (
    <>
      <section className="ct-pagehead">
        <div className="ct-wrap">
          <h1>Centres</h1>
          <p>
            Five classrooms across Bangalore, one phone number for all of them:{" "}
            <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.
          </p>
        </div>
      </section>
      <section className="ct-section">
        <div className="ct-wrap"><CentreMap /></div>
      </section>
      <section className="ct-section ct-section-joined">
        <ul className="ct-wrap ct-centre-list">
          {centres.map((c, i) => (
            <li key={c.name}>
              <Reveal order={i % 3} className="ct-card">
                <h2>{c.name}</h2>
                <p>{c.address}</p>
                <p className="ct-centre-links">
                  <a className="ct-link" href={c.map}>Get directions</a>
                  {c.video && <a className="ct-link" href={c.video}>Watch the video</a>}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
