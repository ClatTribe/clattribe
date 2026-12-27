import Link from "next/link";
import type { CSSProperties } from "react";

export type Mark = "filled" | "right" | "wrong" | "blank";

export interface SheetGroup {
  id: string;
  label: string;
  result: string;
  href?: string;
  marks: Mark[];
}

/** An OMR sheet. Bubbles are marked one after another, `step` seconds apart. */
export default function AnswerSheet({
  groups,
  step,
  children,
  label,
}: {
  groups: SheetGroup[];
  step: number;
  children?: React.ReactNode;
  label: string;
}) {
  const starts = groups.map((_, g) => groups.slice(0, g).reduce((n, group) => n + group.marks.length, 0));
  return (
    <section className="pt-sheet-paper pt-paper" aria-label={label}>
      {children}
      {groups.map((group, g) => (
        <div key={group.id} className="pt-sheet-group">
          <p>
            {group.href ? <Link href={group.href}>{group.label}</Link> : <span>{group.label}</span>}
            <b>{group.result}</b>
          </p>
          <div aria-hidden>
            {group.marks.map((mark, i) => {
              const n = starts[g] + i;
              return (
                <i key={i} data-mark={mark} style={{ "--d": `${(n * step).toFixed(3)}s` } as CSSProperties}>
                  {n + 1}
                </i>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
