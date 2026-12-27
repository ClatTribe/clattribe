"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** Rolls from the last value to the new one. Screen readers get the final number only. */
export default function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const reduce = useReducedMotion();
  const from = useRef(value);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (reduce) { from.current = value; setShown(value); return; }
    const run = animate(from.current, value, {
      duration: 0.6, ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { from.current = v; setShown(v); },
    });
    return () => run.stop();
  }, [value, reduce]);
  const fmt = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <><span aria-hidden="true">{fmt(shown)}</span><span className="a-sr">{fmt(value)}</span></>;
}
