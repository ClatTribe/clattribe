"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";

function Screen({ image, title, text, href, side }: { image: string; title: string; text: string; href: string; side: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateY = useTransform(scrollYProgress, [0, 1], [still ? 0 : side * 38, still ? 0 : side * 9]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [still ? 0 : 22, still ? 0 : 4]);
  const scale = useTransform(scrollYProgress, [0, 1], [still ? 1 : 0.82, 1]);
  return (
    <div ref={ref} className={side > 0 ? "ct-screen" : "ct-screen is-flipped"}>
      <div className="ct-screen-view">
        <motion.div style={{ rotateX, rotateY, scale }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={`${title} on a computer`} width={1440} height={900} loading="lazy" />
        </motion.div>
      </div>
      <div className="ct-screen-text">
        <h3>{title}</h3>
        <p>{text}</p>
        <Link href={href} className="ct-button ct-button-line">Open it</Link>
      </div>
    </div>
  );
}

/* Each screen shows only when its page exists in the build (see nav.ts). */
export default function Screens({ live }: { live: string[] }) {
  return (
    <div className="ct-screens">
      {live.includes("/portal") && (
        <Screen
          side={1}
          image="/screens/portal.webp"
          title="A study portal that sets the day’s work"
          text="Lessons, tests, flashcards and current affairs, in the order that helps your weakest section first."
          href="/portal"
        />
      )}
      {live.includes("/gk-capsule") && (
        <Screen
          side={-1}
          image="/screens/gk-capsule.webp"
          title="A new GK capsule every day"
          text="Four stories with the law behind them, a CLAT passage with five questions, and revision that comes back before you forget."
          href="/gk-capsule"
        />
      )}
      {live.includes("/air1") && (
        <Screen
          side={1}
          image="/screens/air1.webp"
          title="A command centre for the race to AIR 1"
          text="See which law universities your rank can reach, and track every form and date."
          href="/air1"
        />
      )}
    </div>
  );
}
