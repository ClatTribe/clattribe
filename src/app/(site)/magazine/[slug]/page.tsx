import type { Metadata } from "next";
import Link from "next/link";
import { articles, readArticle, showDate } from "@/magazine/articles";
import Callback from "@/magazine/Callback";
import Card from "@/magazine/Card";
import { Contents, Progress, Share } from "@/magazine/Reading";
import Widget from "@/magazine/widgets";
import { sharing } from "@/site/share";
import "../magazine.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { article: a } = readArticle((await params).slug);
  const url = `/magazine/${a.slug}`;
  const shared = sharing(a.title, a.dek, `magazine-${a.object}`, url);
  return {
    ...shared,
    openGraph: { ...shared.openGraph, type: "article", publishedTime: a.date },
    title: a.title,
    description: a.dek,
    alternates: { canonical: url },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { article: a, parts, headings } = readArticle((await params).slug);
  const others = articles.filter((o) => o.slug !== a.slug);
  const next = [...others.filter((o) => o.topic === a.topic), ...others.filter((o) => o.topic !== a.topic)].slice(0, 3);
  return (
    <>
      <Progress />
      <article>
        <header className="ct-pagehead mg-head" data-tone={a.tone}>
          <div className="ct-wrap">
            <div>
              <p className="mg-crumb"><Link href="/magazine">Magazine</Link> / {a.topic}</p>
              <h1>{a.title}</h1>
              <p className="mg-dek">{a.dek}</p>
              <p className="mg-meta">CLATutor Magazine, <time dateTime={a.date}>{showDate(a.date)}</time>, {a.minutes}&nbsp;min&nbsp;read</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/magazine/${a.object}.webp`} alt="" />
          </div>
        </header>
        <div className="ct-wrap mg-body">
          <div className="mg-side">
            <Contents headings={headings} />
            <Share title={a.title} />
          </div>
          <div className="mg-text">
            <section className="mg-points" aria-labelledby="in-short">
              <h2 id="in-short">In short</h2>
              <ul>{a.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </section>
            {parts.map((part, i) =>
              "widget" in part
                ? <Widget key={i} name={part.widget} />
                : <div key={i} className="mg-prose" dangerouslySetInnerHTML={{ __html: part.html }} />,
            )}
            <Callback about={a.title} />
            <section className="mg-faq" aria-labelledby="faq">
              <h2 id="faq">Questions people ask</h2>
              {a.faq.map(({ q, a: answer }) => (
                <details key={q}><summary>{q}</summary><p>{answer}</p></details>
              ))}
            </section>
            <section className="mg-sources" aria-labelledby="sources">
              <h2 id="sources">Sources</h2>
              <ul>{a.sources.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noopener">{name}</a></li>)}</ul>
              <p>Checked on {showDate(a.date)}. Dates and fees change, so confirm them on the official site before you act.</p>
            </section>
          </div>
        </div>
      </article>
      <section className="ct-section ct-glow">
        <div className="ct-wrap">
          <h2>Read next</h2>
          <ul className="mg-grid">{next.map((o) => <li key={o.slug}><Card article={o} /></li>)}</ul>
        </div>
      </section>
    </>
  );
}
