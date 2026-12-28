import type { Metadata } from "next";
import Link from "next/link";
import { articles, showDate } from "@/magazine/articles";
import Shelf from "@/magazine/Shelf";
import { sharing } from "@/site/share";
import "./magazine.css";

const description = "Clear, checked articles on CLAT: how to prepare, what the exam asks, the law behind it and what comes after.";

export const metadata: Metadata = {
  ...sharing("CLATutor Magazine", description, "magazine", "/magazine"),
  title: "Magazine",
  description,
  alternates: { canonical: "/magazine" },
};

/* The order the pictures stand in on the cover. A new article joins the grid below. */
const row = ["doors", "phone", "desk", "scooter", "stack", "paper", "chair", "book"];

export default function MagazinePage() {
  const cover = articles[0];
  const updated = articles.map((a) => a.date).sort().at(-1)!;
  const standing = row.flatMap((object) => articles.find((a) => a.object === object) ?? []);
  return (
    <>
      <section className="ct-pagehead mg-cover">
        <h1>Magazine</h1>
        <ul className="mg-row">
          {standing.map((a, i) => (
            <li key={a.slug} data-object={a.object} style={{ "--i": Math.abs(i - 4) } as React.CSSProperties}>
              <Link href={`/magazine/${a.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/magazine/${a.object}.webp`} alt="" />
                <span className="mg-tag">{a.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="ct-wrap mg-cover-foot">
          <div>
            <h2>{cover.title}</h2>
            <p>{cover.dek}</p>
          </div>
          <Link href={`/magazine/${cover.slug}`} className="ct-button">Read the cover story</Link>
        </div>
      </section>
      <section className="ct-section">
        <div className="ct-wrap">
          <div className="mg-shelf-head">
            <h2>All articles</h2>
            <p>{articles.length} articles. Facts checked on {showDate(updated)}.</p>
          </div>
          <Shelf articles={articles} />
        </div>
      </section>
      <section className="ct-section ct-verdict">
        <div className="ct-wrap ct-closing">
          <h2>Still have a question?</h2>
          <p>Ask a senior teacher in a free one-to-one session.</p>
          <Link href="/counselling" className="ct-button">Book free counselling</Link>
        </div>
      </section>
    </>
  );
}
