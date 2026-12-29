"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CLAT_2028_EXPECTED } from "./data";
import { daysBetween, fmtDate, useToday } from "./lib";
import CountUp from "./sections/CountUp";
import { TeamPhotos } from "./sections/Head";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
type Tabs<T extends string> = readonly (readonly [id: T, label: string])[];

export const whatsapp = (text: string) => `https://wa.me/918150884422?text=${encodeURIComponent(text)}`;

/** The open tab, kept in the address so it can be linked to and the back button works. The first tab is the default. */
export function useTabs<T extends string>(tabs: Tabs<T>) {
  const first = tabs[0][0];
  const [tab, setTab] = useState<T>(first);
  // 1 or -1 once the student has changed tab, so content slides in from the side they moved towards.
  const [moved, setMoved] = useState(0);

  useEffect(() => {
    const read = () => setTab(tabs.find(([id]) => id === location.hash.slice(1))?.[0] ?? first);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [tabs, first]);

  const go = useCallback((id: T) => {
    if (id === tab) return;
    const at = (t: T) => tabs.findIndex(([x]) => x === t);
    history.pushState(null, "", `#${id}`);
    setMoved(at(id) > at(tab) ? 1 : -1);
    setTab(id);
    scrollTo({ top: 0 });
    document.getElementById("content")?.focus({ preventScroll: true });
  }, [tab, tabs]);

  return { tabs, tab, moved, go };
}

/** Header, tabs and footer shared by the command centre and the GK capsule. */
export default function Shell<T extends string>({ product, state, mentorText, teamPhotos, foot, children }: {
  product: string;
  state: ReturnType<typeof useTabs<T>>;
  mentorText: string;
  teamPhotos: boolean;
  foot?: ReactNode;
  children: ReactNode;
}) {
  const { tabs, tab, moved, go } = state;
  const daysLeft = daysBetween(useToday(), CLAT_2028_EXPECTED);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && link) nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.clientWidth) / 2, behavior: "smooth" });
  }, [tab]);

  return (
    <TeamPhotos.Provider value={teamPhotos}>
    <MotionConfig reducedMotion="user" transition={{ duration: 0.55, ease: EASE }}>
      <header className="a-top">
        <div className="a-brand">
          <Link href="/"><Image className="a-logo" src="/brand/clatutor-logo-on-yellow.svg" width={1609} height={513} alt="CLATutor home" priority unoptimized /></Link>
          <span className="a-product">{product}</span>
        </div>
        {daysLeft > 0 && (
          <p className="a-count" title="The date is not official yet">
            <strong><CountUp value={daysLeft} /></strong> days to CLAT 2028, expected {fmtDate(CLAT_2028_EXPECTED)}
          </p>
        )}
        <a className="a-btn" href={whatsapp(mentorText)} target="_blank" rel="noopener noreferrer">
          <span className="a-long">Talk to a mentor</span>
          <span className="a-short">Ask a mentor</span>
        </a>
      </header>

      <div className="a-navwrap">
        <nav className="a-nav" aria-label={product} ref={navRef}>
          {tabs.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); go(id); }}>
              {tab === id && <motion.span className="a-pill" layoutId="air1-pill" />}
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>

      <main className="a-main" id="content" tabIndex={-1}>
        <motion.div key={tab} data-first={moved === 0 || undefined} initial={moved ? { x: 48 * moved } : false} animate={{ x: 0 }}>
          {children}
        </motion.div>
      </main>

      <footer className="a-foot a-dark"><div>
        {foot}
        <Link href="/" style={{ justifySelf: "start" }}><Image className="a-logo" src="/brand/clatutor-logo-on-black.svg" width={1609} height={513} alt="CLATutor home" unoptimized /></Link>
        <p>CLATutor, Bengaluru. <a href="https://clatutor.com/">clatutor.com</a></p>
      </div></footer>
    </MotionConfig>
    </TeamPhotos.Provider>
  );
}
