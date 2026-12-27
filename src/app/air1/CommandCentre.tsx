"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CLAT_2028_EXPECTED, DATA_CHECKED, SOURCES, type Category } from "./data";
import { daysBetween, fmtDate, useStored, useToday } from "./lib";
import logo from "./logo.svg";
import Predictor from "./sections/Predictor";
import Forms from "./sections/Forms";
import Compare from "./sections/Compare";
import Eligibility from "./sections/Eligibility";
import ScorePlanner from "./sections/ScorePlanner";
import Papers from "./sections/Papers";
import StudyPlan from "./sections/StudyPlan";
import { Sheets, Faqs } from "./sections/Reference";

const TABS = [
  ["predictor", "Rank predictor"],
  ["forms", "Forms and dates"],
  ["compare", "Compare NLUs"],
  ["eligibility", "Eligibility"],
  ["score", "Score planner"],
  ["papers", "Papers and mocks"],
  ["plan", "Study plan"],
  ["sheets", "Cheat sheets"],
  ["faq", "Questions"],
] as const;
export type TabId = (typeof TABS)[number][0];
const isTab = (s: string): s is TabId => TABS.some(([id]) => id === s);

const WHATSAPP = `https://wa.me/918150884422?text=${encodeURIComponent("Hi CLATutor, I'm using the AIR 1 Command Centre and would like to talk about CLAT preparation.")}`;

export default function CommandCentre() {
  const today = useToday();
  const [tab, setTab] = useState<TabId>("predictor");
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
    if (nav && link) nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.clientWidth) / 2;
  }, [tab]);

  const go = (id: TabId) => {
    history.pushState(null, "", `#${id}`);
    setTab(id);
    scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  };

  const daysLeft = daysBetween(today, CLAT_2028_EXPECTED);

  return (
    <>
      <header className="a-top">
        <a className="a-brand" href="#predictor" onClick={(e) => { e.preventDefault(); go("predictor"); }}>
          <Image className="a-logo" src={logo} alt="CLATutor" unoptimized />
          <span className="a-product">AIR 1 Command Centre</span>
        </a>
        <a className="a-btn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
          <span className="a-long">Talk to a mentor on WhatsApp</span>
          <span className="a-short">Ask a mentor</span>
        </a>
      </header>

      <div className="a-shell">
        <nav className="a-nav" aria-label="Command centre" ref={navRef}>
          {TABS.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); go(id); }}>
              {label}
            </a>
          ))}
          {daysLeft > 0 && (
            <p className="a-count">
              <strong>{daysLeft}</strong> days to CLAT 2028, if it is held on {fmtDate(CLAT_2028_EXPECTED)} as expected. The date is not official yet.
            </p>
          )}
        </nav>

        <main className="a-main" ref={mainRef} tabIndex={-1}>
          {(tab === "predictor" || tab === "forms") && (
            <aside className="a-notice">
              <strong>CLAT 2027 counselling is on hold.</strong> The Consortium will not go ahead until the answer key case is decided, so ranks may still change. Next reported hearing: 7 January 2027.
            </aside>
          )}
          {tab === "predictor" && <Predictor rank={rank} setRank={setRank} category={category} setCategory={setCategory} go={go} />}
          {tab === "forms" && <Forms today={today} />}
          {tab === "compare" && <Compare category={category} setCategory={setCategory} />}
          {tab === "eligibility" && <Eligibility category={category} setCategory={setCategory} />}
          {tab === "score" && <ScorePlanner useRank={(r) => { setRank(r); go("predictor"); }} />}
          {tab === "papers" && <Papers today={today} />}
          {tab === "plan" && <StudyPlan today={today} />}
          {tab === "sheets" && <Sheets />}
          {tab === "faq" && <Faqs />}

          <footer className="a-foot">
            <details>
              <summary>Where these facts come from</summary>
              <p>Last checked on {fmtDate(DATA_CHECKED)}. Most are published reports of official notices, so confirm on the official site before you pay or apply.</p>
              <ul>
                {SOURCES.map((s) => (
                  <li key={s.fact}>{s.fact}: <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>
                ))}
              </ul>
            </details>
            <p>CLATutor, Bengaluru. <a href="https://clatutor.com/">clatutor.com</a></p>
          </footer>
        </main>
      </div>
    </>
  );
}
