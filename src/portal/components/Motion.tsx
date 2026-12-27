"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type AnimationPlaybackControls,
} from "framer-motion";
import { useEffect, useRef } from "react";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** A number that runs up to its value. The markup holds the final value, so it reads correctly without motion. */
export function CountUp({
  value,
  format = (n: number) => String(Math.round(n)),
  duration = 1.4,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const formatter = useRef(format);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const show = formatter.current;
    const run: AnimationPlaybackControls = animate(shown.current, value, {
      duration,
      ease: EASE,
      onUpdate: (n) => {
        shown.current = n;
        el.textContent = show(n);
      },
    });
    return () => {
      run.stop();
      el.textContent = show(value);
    };
  }, [value, duration, reduced]);

  return <span ref={ref}>{format(value)}</span>;
}

/** Leans towards the pointer, like a sheet of paper held under a lamp. */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const spring = { stiffness: 120, damping: 18 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  return (
    <div
      className={className}
      style={{ perspective: 1400 }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        y.set(((e.clientX - box.left) / box.width - 0.5) * 16);
        x.set((0.5 - (e.clientY - box.top) / box.height) * 12);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div style={{ rotateX: x, rotateY: y }}>{children}</motion.div>
    </div>
  );
}

export interface Tab<T extends string> {
  id: T;
  label: string;
  count?: number;
}

/** Pill tabs whose gold marker slides to the chosen one. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div className="pt-tabs" role="group" aria-label={label}>
      {tabs.map((tab) => (
        <button key={tab.id} aria-pressed={tab.id === value} onClick={() => onChange(tab.id)}>
          {tab.id === value && (
            <motion.i layoutId={`tab-${label}`} className="pt-pill" transition={{ duration: 0.45, ease: EASE }} />
          )}
          <span>
            {tab.label}
            {tab.count !== undefined && ` ${tab.count}`}
          </span>
        </button>
      ))}
    </div>
  );
}
