import type { Tally } from "../lib/scoring";

/** A row of OMR bubbles: one per question, filled for right, crossed for wrong, open for blank. */
export default function Bubbles({ tally }: { tally: Tally }) {
  const marks = [
    ...Array<string>(tally.correct).fill("right"),
    ...Array<string>(tally.wrong).fill("wrong"),
    ...Array<string>(tally.blank).fill("blank"),
  ];
  return (
    <span
      className="pt-bubbles"
      role="img"
      aria-label={`${tally.correct} right, ${tally.wrong} wrong, ${tally.blank} left blank`}
    >
      {marks.map((mark, i) => (
        <i key={i} data-mark={mark} />
      ))}
    </span>
  );
}
