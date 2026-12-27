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

/* Worked out in the browser, because the page itself is built ahead of time. */
export function DaysToExam() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    setDays(Math.max(0, Math.ceil((Date.parse(batch.expectedExam) - Date.now()) / 86_400_000)));
  }, []);
  return days === null ? <>&nbsp;</> : <Count to={days} />;
}

export default function Stats() {
  return (
    <dl className="ct-stats">
      <div className="ct-stat-main"><dd><Count to={400} suffix="+" /></dd><dt>hours of live teaching, five days a week</dt></div>
      <div><dd><Count to={80} suffix="+" /></dd><dt>full mock tests, for CLAT, AILET, Christ and SLAT</dt></div>
      <div><dd><Count to={25} /></dd><dt>students in a batch</dt></div>
      <div><dd><Count to={20} suffix="+" /></dd><dt>printed books, with unlimited e-books</dt></div>
    </dl>
  );
}
