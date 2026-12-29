import { useEffect, useState } from "react";
import { getAuthHeaders } from "@/utils/authHeaders";
import { enablePush } from "@/lib/pushClient";
import { ALL_INDIA, startMs, phaseOf, nextItem } from "@/lib/allIndia";

const css = `
.aic{margin:4px 0 24px}
.aic-h{font-size:19px;font-weight:600;margin:0 0 4px}
.aic-p{font-size:13px;color:var(--c-text-secondary);margin:0 0 12px;line-height:1.5;max-width:70ch}
.aic-n{display:grid;grid-template-columns:auto 1fr auto;gap:22px;align-items:center;background:var(--c-brand-gold-tint);border:1px solid var(--c-border-faint);border-radius:16px;padding:18px 20px}
.aic-d{text-align:center;background:var(--c-surface);border:1px solid var(--c-border-faint);border-radius:14px;padding:10px 16px;font-size:12px;min-width:84px;color:var(--c-text-secondary)}
.aic-d b{display:block;font-size:32px;line-height:1.05;color:var(--c-brand-gold);font-weight:600}
.aic-t{font-size:16px;font-weight:600;color:var(--c-text-primary)}
.aic-n small{display:block;font-size:12.5px;color:var(--c-text-secondary);line-height:1.5;margin-top:2px}
.aic-go{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 20px;border-radius:999px;background:var(--c-brand-primary);color:var(--c-text-on-brand);font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}
.aic-go{border:0;font-family:inherit;cursor:pointer}
.aic-rm{grid-column:1/-1;border-top:1px solid var(--c-border-soft);padding-top:14px;font-size:13.5px;color:var(--c-text-primary)}
.aic-rm p{margin:2px 0 10px;font-size:12.5px;color:var(--c-text-secondary);line-height:1.5}
.aic-o{display:flex;align-items:center;gap:12px;min-height:48px;padding:10px 14px;margin-top:8px;border-radius:12px;background:var(--c-surface);border:1px solid var(--c-border-faint);line-height:1.4;cursor:pointer;max-width:460px;box-sizing:border-box}
.aic-o span{min-width:0;overflow-wrap:anywhere}.aic-o em{display:block;font-style:normal;font-size:12.5px;color:var(--c-text-secondary)}
.aic-o input{width:18px;height:18px;flex:none;accent-color:var(--c-brand-gold)}
.aic-l{background:var(--c-surface);border:1px solid var(--c-border-faint);border-radius:16px;margin-top:10px;padding:2px 20px}
.aic-r{display:grid;grid-template-columns:88px 1fr auto;gap:12px;align-items:center;padding:11px 0;font-size:13.5px;border-top:1px solid var(--c-border-faint);color:var(--c-text-primary)}
.aic-r:first-child{border-top:0}
.aic-r span:last-child{font-size:12.5px;color:var(--c-text-secondary);text-align:right}
.aic-r a,.aic-m{color:var(--c-brand-gold);font-weight:600;text-decoration:none}
.aic-m{background:none;border:0;font-family:inherit;font-size:13px;cursor:pointer;padding:11px 0;width:100%;text-align:left;border-top:1px solid var(--c-border-faint)}
@media(max-width:640px){.aic-n{grid-template-columns:auto 1fr;gap:14px;padding:16px;align-items:start}.aic-d{padding:8px 10px;min-width:74px}.aic-d b{font-size:28px}.aic-o{max-width:none}.aic-go{grid-column:1/-1}.aic-l{padding:2px 16px}.aic-r{grid-template-columns:62px 1fr auto}}
`;
const fmt = (ms, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...o }).format(new Date(ms));
const shortDate = (x) => fmt(startMs(x), { day: "numeric", month: "short" });
export function CalendarView({ now, tests, results, showAll, onShowAll, rem, open, onOpen, onPick, msg, busy }) {
  const next = nextItem(now);
  const testOf = (x) => (tests || []).find((t) => String(t.id) === String(x.testId));
  const openOf = (x) => { const t = testOf(x); return t && t.uid && !t.config?.coming_soon ? `/mock/${t.uid}` : null; };
  const rest = ALL_INDIA.filter((x) => x !== next);
  const rows = showAll ? rest : rest.filter((x) => phaseOf(x, now) === "done").slice(-2).concat(rest.filter((x) => phaseOf(x, now) !== "done").slice(0, 3));
  const right = (x) => {
    if (phaseOf(x, now) !== "done") return "11:00 AM";
    const r = results && results[x.no];
    if (r && r.rank) return <b style={{ color: "var(--c-text-primary)" }}>Rank {r.rank} of {r.players}</b>;
    const href = openOf(x);
    return href ? <a href={href}>Write it for your rank</a> : "Over";
  };
  const live = next && phaseOf(next, now) === "open";
  const href = next && openOf(next);
  return (
    <section className="aic">
      <style>{css}</style>
      <h2 className="ds-display aic-h">All-India mock calendar</h2>
      <p className="aic-p">The same paper for everyone, on fixed Sundays. Each mock opens at 11:00 AM and stays open, so you can also write it later. Your first attempt gets an All-India rank.</p>
      {next && (
        <div className="aic-n">
          <div className="aic-d">{fmt(startMs(next), { weekday: "long" })}<b className="ds-display">{fmt(startMs(next), { day: "numeric" })}</b>{fmt(startMs(next), { month: "long" })}</div>
          <div>
            <div className="aic-t">All-India Mock {next.no}</div>
            <small>CLAT pattern, 2 hours, starts at 11:00 AM</small>
            <small>{live ? "Open now. Ranks and solutions are out at 8:00 PM today." : "Ranks and solutions are out at 8:00 PM the same day. Ranks update as more students finish."}</small>
          </div>
          {live && href ? <a className="aic-go" href={href}>Start mock</a> : !live && (
            <button type="button" className="aic-go" onClick={onOpen} aria-expanded={!!open}>{rem && (rem.by_email || rem.by_push) ? "Reminder is on" : "Remind me"}</button>
          )}
          {open && !live && (
            <div className="aic-rm">
              <b>How should we remind you?</b>
              <p>Before every All-India mock: at 7:00 PM the evening before, and at 10:00 AM on the day.</p>
              <label className="aic-o"><input type="checkbox" disabled={busy || !rem} checked={!!rem?.by_email} onChange={(e) => onPick("by_email", e.target.checked)} /><span>Email me{rem?.email && <em>{rem.email}</em>}</span></label>
              <label className="aic-o"><input type="checkbox" disabled={busy || !rem} checked={!!rem?.by_push} onChange={(e) => onPick("by_push", e.target.checked)} /><span>Send a notification<em>On this phone or laptop</em></span></label>
              {msg && <p role="status" style={{ marginTop: 8 }}>{msg}</p>}
            </div>
          )}
        </div>
      )}
      <div className="aic-l">
        {rows.map((x) => (
          <div className="aic-r" key={x.no}><b>{shortDate(x)}</b><span>All-India Mock {x.no}</span><span>{right(x)}</span></div>
        ))}
        {!showAll && rows.length < rest.length && <button type="button" className="aic-m" onClick={onShowAll}>See all {ALL_INDIA.length} dates</button>}
      </div>
    </section>
  );
}

export default function AllIndiaCalendar({ tests, now }) {
  const [results, setResults] = useState({});
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(false);
  const [rem, setRem] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const anyDone = ALL_INDIA.some((x) => phaseOf(x, now) === "done");
  useEffect(() => {
    if (!anyDone) return undefined;
    let off = false;
    (async () => {
      try {
        const r = await fetch("/api/allIndia", { headers: await getAuthHeaders() });
        if (r.ok) { const j = await r.json(); if (!off) setResults(j.results || {}); }
      } catch (e) { /* ranks simply do not show */ }
    })();
    return () => { off = true; };
  }, [anyDone]);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const r = await fetch("/api/mockReminder", { headers: await getAuthHeaders() });
        if (r.ok) { const j = await r.json(); if (!off) setRem(j); }
      } catch (e) { /* the boxes stay disabled */ }
    })();
    return () => { off = true; };
  }, []);

  async function pick(key, on) {
    setBusy(true); setMsg("");
    try {
      if (key === "by_push" && on) {
        const p = await enablePush(); // asks the browser for permission, from this click
        if (!p.ok) {
          setMsg(p.reason === "homescreen" ? "On iPhone, first tap Share, then Add to Home Screen. Open CLATutor from that icon and turn this on again."
            : p.reason === "denied" ? "Alerts are blocked for this site. Allow notifications in your browser settings, then try again."
            : p.reason === "unsupported" ? "This browser cannot show alerts. Please choose email." : "Alerts could not be turned on just now. Please try again.");
          return;
        }
      }
      const r = await fetch("/api/mockReminder", { method: "POST", headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) }, body: JSON.stringify({ [key]: on }) });
      if (!r.ok) throw new Error("save");
      const j = await r.json(); setRem(j);
      setMsg(j.by_email || j.by_push ? "Saved. We will remind you before every All-India mock." : "Reminders are off.");
    } catch (e) { setMsg("That did not save. Please try again."); } finally { setBusy(false); }
  }

  return <CalendarView now={now} tests={tests} results={results} showAll={showAll} onShowAll={() => setShowAll(true)} rem={rem} open={open} onOpen={() => setOpen((x) => !x)} onPick={pick} msg={msg} busy={busy} />;
}
