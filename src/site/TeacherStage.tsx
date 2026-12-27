"use client";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Teacher } from "./teachers";

/** The teachers, one layer each. On a wide screen point at someone for their name; on a phone, swipe. */
export default function TeacherStage({ teachers }: { teachers: Teacher[] }) {
  const middle = Math.floor(teachers.length / 2);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(2);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const range = () => el.scrollWidth - el.clientWidth;
    const pick = () => {
      frame = 0;
      if (range() < 2) return;
      // The point we look at travels from the left edge to the right as the row is swiped.
      const at = (el.scrollLeft / range()) * 100;
      const gap = (t: Teacher) => Math.abs(t.face - at);
      setActive(teachers.reduce((best, t, i) => (gap(t) < gap(teachers[best]) ? i : best), 0));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(pick);
    };
    el.scrollLeft = range() / 2;
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [teachers]);

  const show = (i: number) => {
    const el = scroller.current;
    const range = el ? el.scrollWidth - el.clientWidth : 0;
    if (el && range > 1) el.scrollTo({ left: (teachers[i].face / 100) * range, behavior: "smooth" });
    else setActive(i);
  };

  return (
    <div className="ct-stage" ref={scroller}>
      <ul className="ct-team" aria-label="CLATutor’s teachers">
        {teachers.map((t, i) => (
          <li
            key={t.name}
            className={i === active ? "is-active" : undefined}
            style={
              {
                "--left": `${t.left}%`,
                "--top": `${t.top}%`,
                "--width": `${t.width}%`,
                "--face": `${t.face}%`,
                "--face-top": `${t.faceTop}%`,
                "--depth": middle - Math.abs(i - middle),
              } as CSSProperties
            }
          >
            <span className="ct-cutout">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/team/${i + 1}.webp`} alt="" width={t.w} height={t.h} fetchPriority="high" draggable={false} />
            </span>
            <button
              type="button"
              onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
              onFocus={() => show(i)}
              onClick={() => show(i)}
            >
              <span className="ct-tag">
                <strong>{t.name}</strong>
                <span>{t.study}, {t.years} years teaching</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
