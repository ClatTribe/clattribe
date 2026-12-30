import Link from "next/link";
import HomeLogo from "@/components/HomeLogo";
import { BASE } from "@/lib/brand";
import { useEffect, useState } from "react";

const ist = (ms, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...o }).format(new Date(ms));

export default function ResultHeld({ held, play, now }) {
  const at = new Date(held?.opensAt || 0).getTime() || 0;
  const [t, setT] = useState(now == null ? Date.now() : now);
  useEffect(() => {
    if (now != null) return undefined;
    const i = setInterval(() => setT(Date.now()), 15000);
    return () => clearInterval(i);
  }, [now]);
  const today = ist(at, { dateStyle: "short" }) === ist(t, { dateStyle: "short" });
  const open = t >= at;
  const hasScore = Number.isFinite(Number(play?.score)) && play?.score != null && Number(play?.max_marks) > 0;
  const btn = { display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: 44, padding: "0 22px", borderRadius: 999, fontSize: 14, fontWeight: 600, fontFamily: "inherit", cursor: "pointer", textDecoration: "none" };
  return (
    <div style={{ background: "var(--c-bg)", color: "var(--c-text-primary)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 460, background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 18, padding: "28px 24px" }}>
        <HomeLogo style={{ display: "block", width: "fit-content", margin: "0 0 20px" }}><img src={BASE + "/logo.png"} alt="CLATutor" style={{ height: 32, width: "auto" }} /></HomeLogo>
        <h1 className="ds-display" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.3, margin: "0 0 8px" }}>Your paper is submitted</h1>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: "var(--c-text-secondary)", margin: 0 }}>
          {open
            ? "Solutions and All-India ranks are open now."
            : `Solutions, your full report and All-India ranks open for everyone at 8:00 PM ${today ? "today" : `on ${ist(at, { day: "numeric", month: "long" })}`}. They stay open after that.`}
        </p>
        {hasScore && (
          <div style={{ background: "var(--c-brand-gold-tint)", borderRadius: 14, padding: "14px 18px", margin: "18px 0 0" }}>
            <div style={{ fontSize: 13, color: "var(--c-text-secondary)" }}>Your score</div>
            <div className="ds-display" style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.2, color: "var(--c-brand-gold)" }}>
              {Number(play.score)} <span style={{ fontSize: 16, color: "var(--c-text-secondary)" }}>of {Number(play.max_marks)}</span>
            </div>
          </div>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
          {open && <button type="button" onClick={() => window.location.reload()} style={{ ...btn, border: 0, background: "var(--c-brand-primary)", color: "var(--c-text-on-brand)" }}>See my result</button>}
          <Link href="/?p=mocks" style={{ ...btn, border: "1px solid var(--c-border-soft)", color: "var(--c-text-primary)" }}>All my mocks</Link>
        </div>
      </div>
    </div>
  );
}
