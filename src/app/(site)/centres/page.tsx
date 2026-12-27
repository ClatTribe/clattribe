import type { Metadata } from "next";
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
        <ul className="ct-wrap ct-centre-list">
          {centres.map((c) => (
            <li key={c.name}>
              <h2>{c.name}</h2>
              <p>{c.address}</p>
              <p className="ct-centre-links">
                <a className="ct-link" href={c.map}>Get directions</a>
                {c.video && <a className="ct-link" href={c.video}>Watch the video</a>}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
