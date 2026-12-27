import type { CSSProperties } from "react";
import Link from "next/link";
import Reveal from "./Reveal";
import { sections } from "./data";

/* The CLAT paper drawn to scale: one tick per question, using the middle of each section's range. */
export default function PaperBar() {
  return (
    <Reveal className="ct-paper-wrap">
      <ol className="ct-paper">
        {sections.map((s) => (
          <li key={s.id} style={{ "--ticks": s.weight } as CSSProperties}>
            <Link href={`/practice#${s.id}`}>
              <span className="ct-paper-block" aria-hidden="true">
                {Array.from({ length: s.weight }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}
              </span>
              <strong>{s.name}</strong>
              <span className="ct-paper-range">{s.range} questions</span>
              <span className="ct-paper-asks">{s.asks}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
