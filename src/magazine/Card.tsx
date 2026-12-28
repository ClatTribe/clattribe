import Link from "next/link";
import type { Article } from "./articles";

export default function Card({ article: a }: { article: Article }) {
  return (
    <Link href={`/magazine/${a.slug}`} className="mg-card">
      <span className="mg-plate" data-tone={a.tone}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/magazine/${a.object}.webp`} alt="" loading="lazy" />
      </span>
      <span className="mg-card-topic">{a.topic}, {a.minutes}&nbsp;min&nbsp;read</span>
      <h3>{a.title}</h3>
      <p>{a.dek}</p>
    </Link>
  );
}
