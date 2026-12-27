"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CLAT_2028_EXPECTED, DATA_CHECKED, SOURCES, type Category } from "./data";
import { daysBetween, fmtDate, useStored, useToday } from "./lib";
import CountUp from "./sections/CountUp";
import { TeamPhotos } from "./sections/Head";
import Predictor from "./sections/Predictor";
import Forms from "./sections/Forms";
import Compare from "./sections/Compare";
import Eligibility from "./sections/Eligibility";
import ScorePlanner from "./sections/ScorePlanner";
import Papers from "./sections/Papers";
import StudyPlan from "./sections/StudyPlan";
import StarterKit from "./sections/StarterKit";
import GkCapsule from "./sections/GkCapsule";
import { Sheets, Faqs } from "./sections/Reference";

const TABS = [
  ["predictor", "Rank predictor"],
  ["start", "Starter kit"],
  ["gk", "GK capsule"],
  ["forms", "Dates"],
  ["compare", "Compare NLUs"],
  ["eligibility", "Eligibility"],
  ["score", "Score planner"],
  ["papers", "Papers"],
  ["plan", "Study plan"],
  ["sheets", "Cheat sheets"],
  ["faq", "Questions"],
] as const;
export type TabId = (typeof TABS)[number][0];
const isTab = (s: string): s is TabId => TABS.some(([id]) => id === s);

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const WHATSAPP = `https://wa.me/918150884422?text=${encodeURIComponent("Hi CLATutor, I'm using the AIR 1 Command Centre and would like to talk about CLAT preparation.")}`;

export default function CommandCentre({ teamPhotos }: { teamPhotos: boolean }) {
  const today = useToday();
  const [tab, setTab] = useState<TabId>("predictor");
  // 1 or -1 once the student has changed tab, so content slides in from the side they moved towards.
  const [moved, setMoved] = useState(0);
  const [rank, setRank] = useStored("rank", 800);
  const [category, setCategory] = useStored<Category>("category", "General");
  const mainRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      setTab(isTab(h) ? h : "predictor");
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && link) nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.clientWidth) / 2, behavior: "smooth" });
  }, [tab]);

  const go = (id: TabId) => {
    if (id === tab) return;
    const at = (t: TabId) => TABS.findIndex(([x]) => x === t);
    history.pushState(null, "", `#${id}`);
    setMoved(at(id) > at(tab) ? 1 : -1);
    setTab(id);
    scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  };

  const daysLeft = daysBetween(today, CLAT_2028_EXPECTED);

  return (
    <TeamPhotos.Provider value={teamPhotos}>
    <MotionConfig reducedMotion="user" transition={{ duration: 0.55, ease: EASE }}>
      <header className="a-top">
        <div className="a-brand">
          <Link href="/"><Image className="a-logo" src="/brand/clatutor-logo-on-yellow.svg" width={1609} height={513} alt="CLATutor home" priority unoptimized /></Link>
          <span className="a-product">AIR 1 Command Centre</span>
        </div>
        {daysLeft > 0 && (
          <p className="a-count" title="The date is not official yet">
            <strong><CountUp value={daysLeft} /></strong> days to CLAT 2028, expected {fmtDate(CLAT_2028_EXPECTED)}
          </p>
        )}
        <a className="a-btn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
          <span className="a-long">Talk to a mentor</span>
          <span className="a-short">Ask a mentor</span>
        </a>
      </header>

      <div className="a-navwrap">
        <nav className="a-nav" aria-label="Command centre" ref={navRef}>
          {TABS.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); go(id); }}>
              {tab === id && <motion.span className="a-pill" layoutId="air1-pill" />}
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>

      <main className="a-main" ref={mainRef} tabIndex={-1}>
        <motion.div key={tab} data-first={moved === 0 || undefined} initial={moved ? { x: 48 * moved } : false} animate={{ x: 0 }}>
          {tab === "predictor" && <Predictor rank={rank} setRank={setRank} category={category} setCategory={setCategory} go={go} />}
          {tab === "start" && <StarterKit go={go} />}
          {tab === "gk" && <GkCapsule />}
          {tab === "forms" && <Forms today={today} />}
          {tab === "compare" && <Compare category={category} setCategory={setCategory} />}
          {tab === "eligibility" && <Eligibility category={category} setCategory={setCategory} />}
          {tab === "score" && <ScorePlanner useRank={(r) => { setRank(r); go("predictor"); }} />}
          {tab === "papers" && <Papers today={today} />}
          {tab === "plan" && <StudyPlan today={today} />}
          {tab === "sheets" && <Sheets />}
          {tab === "faq" && <Faqs />}
        </motion.div>
      </main>

      <footer className="a-foot a-dark"><div>
        <details>
          <summary>Where these facts come from</summary>
          <p>Last checked on {fmtDate(DATA_CHECKED)}. Most are published reports of official notices, so confirm on the official site before you pay or apply.</p>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.fact}>{s.fact}: <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>
            ))}
          </ul>
        </details>
        <Image className="a-logo" src="/brand/clatutor-logo-on-black.svg" width={1609} height={513} alt="" unoptimized />
        <p>CLATutor, Bengaluru. <a href="https://clatutor.com/">clatutor.com</a></p>
      </div></footer>
    </MotionConfig>
    </TeamPhotos.Provider>
  );
}
