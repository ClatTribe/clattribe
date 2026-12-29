import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Check, Lock, Minus, Plus } from "lucide-react";
import Loader from "./Loader";
import { getAuthHeaders } from "@/utils/authHeaders";
import { openUpsell } from "@/lib/demo";
import M from "@/lib/myTest";

export const mmtCss = `
.mt{color:var(--c-text-primary);text-align:left;font-size:15px;line-height:1.5}
.mt *{box-sizing:border-box}
.mt h1{font-size:28px;font-weight:600;margin:0;line-height:1.2}.mt h2{font-size:20px;font-weight:600;margin:0;line-height:1.25}
.mt-lead{color:var(--c-text-secondary);margin:4px 0 20px}
.mt-card{background:var(--c-surface);border:1px solid var(--c-border-faint);border-radius:16px;box-shadow:var(--c-shadow-xs);padding:22px 24px;margin-bottom:20px}
.mt-go{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 24px;border:0;border-radius:999px;background:var(--c-brand-primary);color:var(--c-text-on-brand);font-family:inherit;font-weight:600;font-size:15px;cursor:pointer;text-decoration:none;white-space:nowrap}
.mt-go:disabled{opacity:.45;cursor:default}
.mt-line{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 18px;border:1px solid var(--c-border-strong);border-radius:999px;background:transparent;color:var(--c-text-primary);font-family:inherit;font-weight:600;font-size:14px;cursor:pointer;text-decoration:none;white-space:nowrap}
.mt-line:disabled{opacity:.5;cursor:default}
.mt button:focus-visible,.mt a:focus-visible,.mt input:focus-visible,.mt select:focus-visible,.mt summary:focus-visible{outline:2px solid var(--c-brand-gold);outline-offset:2px}
.mt-in{max-width:780px;margin:0 auto}
.mt-txt{background:none;border:0;color:var(--c-brand-gold);font-family:inherit;font-weight:600;font-size:14px;min-height:42px;padding:0 4px;cursor:pointer;white-space:nowrap}
.mt-block{padding:18px 0;border-top:1px solid var(--c-border-faint)}.mt-block:first-child{border-top:0;padding-top:0}
.mt-hd{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:42px;margin-bottom:8px}.mt-hd b{font-size:16px;font-weight:600}
.mt-subj{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mt-subj button{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:60px;padding:10px 16px;border-radius:14px;border:1px solid var(--c-border-strong);background:transparent;color:var(--c-text-primary);font-family:inherit;font-weight:600;font-size:15.5px;line-height:1.3;text-align:left;cursor:pointer}
.mt-subj button[aria-pressed=true]{background:var(--c-brand-gold-tint);border-color:var(--c-brand-gold)}
.mt-tick{flex:none;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--c-border-strong);display:grid;place-items:center;color:transparent}
[aria-pressed=true] .mt-tick{background:var(--c-brand-primary);border-color:var(--c-brand-primary);color:var(--c-text-on-brand)}
.mt-tops{margin-top:12px}.mt-tops>div{display:flex;justify-content:space-between;align-items:center;gap:12px}.mt-tops>div>span{min-width:0;color:var(--c-text-secondary);font-size:14.5px}
.mt-chips{display:flex;flex-wrap:wrap;gap:8px;padding:4px 0 10px}.mt-gp{font-size:13.5px;color:var(--c-text-secondary);margin:6px 0 4px}
.mt-pair{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px 40px;align-items:start}
.mt-step{display:inline-flex;align-items:center;border:1px solid var(--c-border-strong);border-radius:12px;overflow:hidden}
.mt-step button{width:48px;height:46px;border:0;background:transparent;color:var(--c-text-primary);display:grid;place-items:center;cursor:pointer}
.mt-step input{width:58px;height:46px;border:0;background:transparent;color:inherit;text-align:center;font-family:inherit;font-weight:600;font-size:18px;font-variant-numeric:tabular-nums;-moz-appearance:textfield}.mt-step input::-webkit-inner-spin-button,.mt-step input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.mt-seg{display:flex;flex-wrap:wrap;gap:8px}
.mt-seg button{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:0 15px;border-radius:11px;border:1px solid var(--c-border-strong);background:transparent;color:var(--c-text-primary);font-family:inherit;font-weight:400;font-size:14.5px;cursor:pointer}
.mt-seg button[aria-pressed=true]{background:var(--c-brand-gold-tint);border-color:var(--c-brand-gold);font-weight:600}
.mt-seg button svg{color:var(--c-brand-gold);flex:none}
.mt-chips button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--c-border-strong);background:transparent;color:var(--c-text-primary);font-family:inherit;font-size:14px;cursor:pointer}.mt-chips button[aria-pressed=true]{background:var(--c-brand-gold-tint);border-color:var(--c-brand-gold);font-weight:600}
.mt-note{margin:10px 0 0;font-size:13.5px;color:var(--c-text-secondary)}
.mt-end{display:flex;justify-content:space-between;align-items:center;gap:18px;border-top:1px solid var(--c-border-faint);padding-top:18px}
.mt-end strong{font-size:17px;display:block}.mt-end div>span{color:var(--c-text-secondary);font-size:14px}.mt-end .mt-go{min-height:50px;padding:0 34px;font-size:16px}
.mt-warn{background:var(--c-danger-soft);border-radius:12px;padding:11px 14px;margin:12px 0 0}
.mt-free{display:flex;justify-content:space-between;align-items:center;gap:16px;background:var(--c-brand-gold-tint);border-radius:16px;padding:16px 20px;margin-bottom:20px}
.mt-free b{display:block;font-size:16px}
.mt-old{display:grid;grid-template-columns:minmax(0,1fr) auto 128px;gap:6px 18px;align-items:center;padding:13px 0;border-top:1px solid var(--c-border-faint)}
.mt-old small{display:block;color:var(--c-text-secondary);font-size:13.5px}.mt-old b{font-variant-numeric:tabular-nums}
@media(max-width:1023px){.mt-page{padding:24px 4px 110px!important}
.mt-end{position:fixed;left:0;right:0;bottom:0;z-index:30;background:var(--c-surface);margin:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom)) 88px;box-shadow:0 -6px 20px rgba(0,0,0,.12)}.mt-end>div{min-width:0}.mt-end strong{font-size:15px}.mt-end div>span{font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mt-end{gap:10px}.mt-end .mt-go{padding:0 20px}}
@media(max-width:560px){.mt-card{padding:18px 16px}.mt-pair{grid-template-columns:minmax(0,1fr)}.mt-subj button{padding:10px 12px;font-size:15px}.mt-subj [aria-pressed=false] .mt-tick{display:none}.mt-lv .mt-seg{display:grid;grid-template-columns:repeat(4,auto);gap:6px}.mt-lv .mt-seg button{justify-content:center;padding:0 6px;font-size:14px}.mt-old{grid-template-columns:minmax(0,1fr) auto}.mt-old .mt-line{grid-column:1/-1}.mt-free{flex-direction:column;align-items:stretch}}
`;

const LV = [["mixed", "Mixed"], ["easy", "Easy"], ["moderate", "Moderate"], ["hard", "Hard"]];
const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
export const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

const clean = (v, lo, hi, d) => { const n = Math.round(Number(v)); return v === "" || !Number.isFinite(n) ? d : Math.min(hi, Math.max(lo, n)); };
export function minutesOf(cfg, ids) {
  if (cfg.time === "none") return null;
  if (cfg.time === "own") return clean(cfg.minutes, 5, 180, 30);
  const bySec = [...new Set(M.askedTopics(cfg, ids).map(M.sectionOf))].map((s) => ids.find((t) => M.sectionOf(t) === s));
  const items = Array.from({ length: clean(cfg.count, M.COUNT.min, M.maxFor(cfg), M.COUNT.start) }, (_, i) => ({ t: bySec[i % Math.max(1, bySec.length)] || 1, y: "options" }));
  return Math.max(5, Math.ceil(M.secondsFor(items, cfg.exam) / 60));
}

export function PastTests({ tests, limit = 6 }) {
  const [all, setAll] = useState(false);
  if (!tests || !tests.length) return null;
  return (
    <section className="mt-card" aria-label="My tests">
      <h2 className="ds-display" style={{ marginBottom: 10 }}>My tests</h2>
      {(all ? tests : tests.slice(0, limit)).map((t) => (
        <div className="mt-old" key={t.id}>
          <span>{t.title}<small>{day(t.at)}, {plural(t.count, "question")}{t.state === "done" ? `, ${t.right} right, ${t.wrong} wrong` : ""}</small></span>
          <b>{t.state === "done" ? `${t.score} of ${t.max}` : "Not finished"}</b>
          <Link className="mt-line" href={`/my-test/${t.id}`}>{t.state === "done" ? "See solutions" : "Continue"}</Link>
        </div>
      ))}
      {tests.length > limit && !all && <button type="button" className="mt-txt" onClick={() => setAll(true)}>Show all {tests.length} tests</button>}
    </section>
  );
}

export const START = { sections: [], topics: [], count: M.COUNT.start, level: "mixed", time: "exam", exam: "clat", minutes: 30 };

function Stepper({ label, value, step, min, max, onChange, onLock }) {
  const now = clean(value, min, max, min);
  const go = (v) => (onLock ? onLock() : onChange(v));
  return (
    <div className="mt-step">
      <button type="button" aria-label={`Fewer ${label}`} onClick={() => go(Math.max(min, now - step))}><Minus size={18} /></button>
      <input type="number" inputMode="numeric" aria-label={label} min={min} max={max} value={value} readOnly={!!onLock} onFocus={(e) => e.target.select()} onChange={(e) => go(e.target.value === "" ? "" : Number(e.target.value))} onBlur={() => !onLock && onChange(now)} />
      <button type="button" aria-label={`More ${label}`} onClick={() => go(Math.min(max, now + step))}><Plus size={18} /></button>
    </div>
  );
}

export function Builder({ data, weak, cfg, setCfg, onStart, busy, err }) {
  const { paid, limits, usedToday, topics } = data;
  const [open, setOpen] = useState(null); // subject whose topics are shown
  const [clock, setClock] = useState(false);
  // another exam can have a smaller biggest section: the number follows quietly
  const set = (o) => { const next = { ...cfg, ...o }; if (Number(next.count) > M.maxFor(next)) next.count = M.maxFor(next); setCfg(next); };
  const lock = () => openUpsell("make-my-test");
  const inSec = (s, t) => M.sectionOf(t) === s, name = (id) => (topics.find((t) => t.id === id) || {}).name;
  const tapSubject = (s) => {
    if (cfg.sections.includes(s)) { set({ sections: cfg.sections.filter((x) => x !== s), topics: cfg.topics.filter((t) => !inSec(s, t)) }); if (open === s) setOpen(null); } else set({ sections: [...cfg.sections, s] });
  };
  const tapTopic = (id) => {
    const next = cfg.topics.includes(id) ? cfg.topics.filter((t) => t !== id) : [...cfg.topics, id];
    if (!paid && next.length > limits.topics) { lock(); return; }
    set({ topics: next });
  };
  const useWeak = () => {
    if (!paid) { lock(); return; }
    setOpen(null); set({ topics: weak, sections: M.SECTIONS.map((x) => x[0]).filter((s) => weak.some((t) => inSec(s, t))) });
  };
  const count = clean(cfg.count, M.COUNT.min, M.maxFor(cfg), M.COUNT.start), mins = minutesOf(cfg, topics.map((t) => t.id)), e = M.EXAMS[cfg.exam];
  const parts = M.partNames(cfg, name), about = parts.length > 3 ? `${parts.slice(0, 2).join(", ")} and ${parts.length - 2} more` : parts.join(", ");
  const done = !paid && usedToday;
  const Seg = ({ list, on, tap, free }) => (
    <div className="mt-seg">
      {list.map(([v, l]) => { const shut = !paid && free && !free.includes(v); return <button type="button" key={v} aria-pressed={on(v)} onClick={() => (shut ? lock() : tap(v))}>{shut && <Lock size={13} aria-label="Full version" />}{l}</button>; })}
    </div>
  );
  const topicRow = (s, title) => {
    const list = topics.filter((t) => t.sec === s), own = cfg.topics.filter((t) => inSec(s, t)), on = open === s;
    return (
      <div className="mt-tops" key={s}>
        <div><span>{title}: {own.length ? own.map(name).join(", ") : "all topics"}</span><button type="button" className="mt-txt" aria-expanded={on} onClick={() => setOpen(on ? null : s)}>{on ? "Done" : own.length ? "Change" : "Choose topics"}</button></div>
        {on && [...new Set(list.map((t) => t.group))].map((g) => (
          <div key={g || s} style={{ display: "block" }}>
            {g && <p className="mt-gp">{g}</p>}
            <div className="mt-chips">{list.filter((t) => t.group === g).map((t) => <button type="button" key={t.id} aria-pressed={own.includes(t.id)} onClick={() => tapTopic(t.id)}>{t.name}</button>)}</div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <section className="mt-card" aria-label="Your test">
        <div className="mt-block">
          <div className="mt-hd"><b>What do you want to practise?</b>{weak && weak.length > 0 && <button type="button" className="mt-txt" onClick={useWeak}>{!paid && <Lock size={13} style={{ display: "inline", marginRight: 5, verticalAlign: -2 }} aria-label="Full version" />}Use my weak topics</button>}</div>
          <div className="mt-subj">{M.SECTIONS.map(([s, title]) => <button type="button" key={s} aria-pressed={cfg.sections.includes(s)} onClick={() => tapSubject(s)}>{title}<span className="mt-tick"><Check size={14} strokeWidth={3} /></span></button>)}</div>
          {cfg.sections.length ? M.SECTIONS.filter(([s]) => cfg.sections.includes(s)).map(([s, title]) => topicRow(s, title)) : <p className="mt-note">Pick one or more, or just start for a mix of all four.</p>}
        </div>
        <div className="mt-block mt-pair">
          <div><div className="mt-hd"><b>Questions</b></div><Stepper label="questions" value={paid ? cfg.count : limits.count} step={5} min={M.COUNT.min} max={M.maxFor(cfg)} onChange={(v) => set({ count: v })} onLock={paid ? null : lock} /></div>
          <div className="mt-lv"><div className="mt-hd"><b>Level</b></div><Seg list={LV} on={(v) => cfg.level === v} tap={(v) => set({ level: v })} free={["mixed"]} /></div>
        </div>
        <div className="mt-block">
          <div className="mt-hd" style={{ marginBottom: 0 }}><span><b>Time</b> <span style={{ color: "var(--c-text-secondary)", marginLeft: 8 }}>{cfg.time === "exam" ? `${e.name} speed` : cfg.time === "own" ? "Your own time" : "No timer"}</span></span><button type="button" className="mt-txt" aria-expanded={clock} onClick={() => setClock(!clock)}>{clock ? "Done" : "Change"}</button></div>
          {clock && (
            <div style={{ marginTop: 8 }}>
              <Seg list={[...Object.entries(M.EXAMS).map(([id, x]) => [id, x.name]), ["own", "My own time"], ["none", "No timer"]]} on={(v) => (cfg.time === "exam" ? cfg.exam === v : cfg.time === v)} tap={(v) => set(M.EXAMS[v] ? { time: "exam", exam: v } : { time: v })} free={Object.keys(M.EXAMS)} />
              {cfg.time === "own" && <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}><Stepper label="minutes" value={cfg.minutes} step={5} min={5} max={180} onChange={(v) => set({ minutes: v })} /><span>minutes</span></div>}
              {cfg.time === "exam" && <p className="mt-note">+{e.pos} for right, {e.neg ? `−${e.neg} for a wrong MCQ` : "nothing cut for a wrong answer"}, like the real exam.</p>}
            </div>
          )}
        </div>
        {err && <p className="mt-warn" role="alert" style={{ margin: "0 0 14px" }}>{err}</p>}
        <div className="mt-end">
          <div><strong>{done ? "Today's free test is done" : `${plural(paid ? count : limits.count, "question")}, ${mins == null ? "no timer" : `${mins} min`}`}</strong><span>{done ? "Next one tomorrow" : about}</span></div>
          {done ? <button type="button" className="mt-go" onClick={lock}>Unlock more</button> : <button type="button" className="mt-go" disabled={busy} onClick={onStart}>{busy ? "Getting ready" : "Start test"}</button>}
        </div>
      </section>
      {!paid && <div className="mt-free"><div><b>Free: one {limits.count} question test every day</b>Unlock any number of tests, your weak topics, every level and every solution.</div><button type="button" className="mt-line" onClick={lock}>Unlock everything</button></div>}
      <PastTests tests={data.tests} />
    </>
  );
}

export default function MakeMyTest() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [fail, setFail] = useState(false);
  const [weak, setWeak] = useState(null);
  const [cfg, setCfg] = useState(START);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setFail(false);
    try {
      const h = await getAuthHeaders();
      const r = await fetch("/api/my-test?home=1", { headers: h });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      setData(j);
      const s = await fetch("/api/my-test?stats=1", { headers: h });
      if (s.ok) setWeak((await s.json()).weak);
    } catch (e) { setData((d) => { if (!d) setFail(true); return d; }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const start = async () => {
    if (busy) return;
    setBusy(true); setErr("");
    try {
      const send = async () => fetch("/api/my-test", { method: "POST", headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) }, body: JSON.stringify({ action: "create", config: cfg }) });
      let r = await send().catch(() => null);
      if (!r || r.status >= 500) r = await send(); // one quiet second try
      const j = await r.json();
      if (r.ok) { router.push(`/my-test/${j.id}?go=1`); return; }
      setErr(j.error === "limit" ? "Today's free test is done. Your next one opens tomorrow." : "Could not start the test. Check your internet and press Start again.");
    } catch (e) { setErr("Could not start the test. Check your internet and press Start again."); }
    setBusy(false);
  };

  return (
    <div className="mt mt-page font-sans" style={{ width: "100%", margin: "0 auto", padding: "8px 4px 40px" }}>
     <div className="mt-in">
      <style dangerouslySetInnerHTML={{ __html: mmtCss }} />
      <h1 className="ds-display">Make My Test</h1>
      <p className="mt-lead">Tap a subject and start.</p>
      {!data && !fail && <div style={{ display: "grid", placeItems: "center", padding: "80px 0" }}><Loader /></div>}
      {fail && <div className="mt-card">Could not load your topics. <button type="button" className="mt-txt" onClick={load}>Try again</button></div>}
      {data && <Builder data={data} weak={weak} cfg={cfg} setCfg={(c) => { setErr(""); setCfg(c); }} onStart={start} busy={busy} err={err} />}
     </div>
    </div>
  );
}
