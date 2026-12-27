"use client";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { batch } from "./data";

function Count({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const still = useReducedMotion();
  useEffect(() => {
    if (!seen || still) return;
    const run = animate(0, to, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = v.toFixed(decimals) + suffix;
      },
    });
    return () => run.stop();
  }, [seen, still, to, decimals, suffix]);
  return <span ref={ref}>{to.toFixed(decimals) + suffix}</span>;
}

export default function Stats() {
  // Worked out in the browser, because the page itself is built ahead of time.
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    setDays(Math.max(0, Math.ceil((Date.parse(batch.expectedExam) - Date.now()) / 86_400_000)));
  }, []);

  return (
    <dl className="ct-stats ct-wrap">
      <div className="ct-stat-main">
        <dd>{days === null ? "\u00a0" : <Count to={days} />}</dd>
        <dt>days to {batch.exam}, expected on 5 December 2027</dt>
      </div>
      <div><dd><Count to={400} suffix="+" /></dd><dt>hours of live teaching</dt></div>
      <div><dd><Count to={80} suffix="+" /></dd><dt>full mock tests</dt></div>
      <div><dd><Count to={25} /></dd><dt>students in an online batch</dt></div>
      <div><dd><Count to={4.9} decimals={1} /></dd><dt>on Google, from 109 reviews</dt></div>
    </dl>
  );
}
