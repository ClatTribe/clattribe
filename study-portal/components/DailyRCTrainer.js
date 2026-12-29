
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronDown, XCircle } from "lucide-react";
import { trainer } from "@/lib/trainerApi";
import LoadProblem from "./LoadProblem";
import { clearPendingGulp, effectiveRate, loadPendingGulp } from "@/lib/gulpPending";

export const RC_XP = 30; // get_my_xp: trainer runs other than quiz/sos/weekly-di earn 30
export const RC_MINUTES = 12;
const GULP_XP = 30;

const NO_RC = { id: "", title: "", genre: "", paras: [], questions: [] };

export default function DailyRCTrainer({ userData, onExit, gulp = null, onSimComplete = null, preset = null }) {
  const [phase, setPhase] = useState("loading"); // loading | intro | run | saving | done | error
  const [picked, setPicked] = useState({}); // qIndex -> option index
  const [banked, setBanked] = useState(null); // today's saved run (review mode)
  const [elapsed, setElapsed] = useState(0);
  const [gulpRun, setGulpRun] = useState(gulp); // { avg_wpm } when Gulp read this passage first
  const [showPassage, setShowPassage] = useState(false); // re-read panel after a Gulp read
  const [rc, setRc] = useState(preset || NO_RC);
  const [problem, setProblem] = useState("");
  const startRef = useRef(null);
  const dayRef = useRef(null); // the day this set was opened (a run finished just after midnight still counts for it)

  // show a saved run (read-only review)
  const showRun = (res) => {
    const report = res.run.details?.report || null;
    setRc(res.set);
    setBanked({ score: res.run.score });
    if (report?.rc_id === res.set.id && Array.isArray(report.items)) {
      const p = {};
      report.items.forEach((it) => {
        if (it && it.picked != null) p[it.i] = it.picked;
      });
      setPicked(p);
    }
    setElapsed(report?.seconds || 0);
    setPhase("done");
  };
  const opened = (res) => {
    dayRef.current = res.day;
    if (res.run) {
      setGulpRun(null); // a review never re-banks Gulp
      return showRun(res);
    }
    setRc(res.set);
    const g = gulp || loadPendingGulp(userData?.email, res.set.id);
    if (g) setGulpRun(g);
    if (gulp) {
      startRef.current = Date.now();
      setPhase("run"); // straight from Gulp: no second intro
    } else setPhase("intro");
  };
  const load = () => {
    setPhase("loading");
    return trainer({ op: "open", kind: "daily-rc" });
  };
  useEffect(() => {
    if (preset) return undefined;
    let alive = true;
    load().then((r) => alive && opened(r)).catch(() => alive && setPhase("error"));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData?.email]);

  const total = rc.questions.length;
  const answered = rc.questions.filter((_, i) => picked[i] != null).length;
  const rightCount = rc.questions.reduce((n, qq, i) => n + (qq.a != null && picked[i] === qq.a ? 1 : 0), 0);

  const begin = () => {
    startRef.current = Date.now();
    setPhase("run");
  };

  const comp = Math.round((100 * rightCount) / Math.max(1, total));
  const eff = gulpRun ? effectiveRate(gulpRun.avg_wpm, rightCount, total) : 0;

  const submit = async () => {
    if (phase === "saving") return;
    const secs = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
    setProblem("");
    setPhase("saving");
    try {
      // the server marks it, saves today's run and, after a Gulp read, the Gulp run too
      showRun(await trainer({ op: "finish", kind: "daily-rc", day: dayRef.current, picks: picked, seconds: secs, gulp: gulpRun }));
      if (gulpRun) clearPendingGulp(userData?.email);
    } catch {
      setProblem("Could not save. Your answers are still here. Check your internet and submit again.");
      setPhase("run");
    }
  };

  // ── All hooks above this line, early returns start here ──
  const card = { background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 16, boxShadow: "var(--c-shadow-xs)" };
  const kicker = { fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)" };
  const goldBtn = { background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" };
  const wrap = (children) => (
    <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
      <div className="mt-10 mb-16 max-w-[760px]">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 mb-4" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", fontSize: 13, fontWeight: 600, padding: 0, fontFamily: "inherit" }}>
          <ArrowLeft size={15} /> Back
        </button>
        {children}
      </div>
    </div>
  );
  const Passage = () => (
    <div className="rounded-[12px] p-4 md:p-5" style={{ background: "var(--c-surface-muted, var(--c-bg))", border: "1px solid var(--c-border-faint)" }}>
      {rc.paras.map((p, i) => (
        <p key={i} style={{ fontSize: 14.5, lineHeight: 1.8, color: "var(--c-text-primary)", margin: i ? "12px 0 0" : 0 }}>
          {p}
        </p>
      ))}
    </div>
  );
  const Meta = () => (
    <div className="inline-flex items-center gap-2 mb-3" style={kicker}>
      <BookOpen size={15} /> Daily RC · {rc.genre} · Hard
    </div>
  );

  if (phase === "error") {
    return wrap(<LoadProblem what="today's passage" onRetry={() => load().then(opened).catch(() => setPhase("error"))} />);
  }

  if (phase === "loading") {
    return wrap(
      <div className="p-6" style={card}>
        <span style={{ fontSize: 13.5, color: "var(--c-text-tertiary)" }}>Loading today's passage…</span>
      </div>
    );
  }

  if (phase === "intro") {
    return wrap(
      <div className="p-6 md:p-7" style={card}>
        <Meta />
        <h2 className="ds-display" style={{ fontSize: 26 }}>{rc.title}</h2>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--c-text-secondary)", marginTop: 10 }}>
          Today's passage is a hard one, the same for every student in India. Read it once, carefully, then answer all {total} questions.
          Expect close options: inference, tone, the author's assumption, strengthen or weaken. No feedback until you submit.
        </p>
        {gulpRun ? (
          <div className="rounded-[12px] mt-4 p-4" style={{ background: "var(--c-brand-gold-tint)", border: "1px solid var(--c-border-faint)", fontSize: 13.5, lineHeight: 1.65, color: "var(--c-text-secondary)" }}>
            You already read this passage in Gulp Protocol at <b style={{ color: "var(--c-brand-gold)" }}>{gulpRun.avg_wpm} WPM</b>. Your answers now bank both runs.
          </div>
        ) : (
          <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "var(--c-text-tertiary)", marginTop: 8 }}>
            Training your speed too? Do Gulp Protocol first: it uses this same passage, and one set of answers banks both.
          </p>
        )}
        <ul style={{ fontSize: 13.5, lineHeight: 1.9, color: "var(--c-text-secondary)", marginTop: 10, paddingLeft: 18 }}>
          <li>Aim to finish in about {RC_MINUTES} minutes.</li>
          <li>One attempt a day. After that this page shows your review with explanations.</li>
          <li>A banked run earns <b style={{ color: "var(--c-brand-gold)" }}>+{RC_XP + (gulpRun ? GULP_XP : 0)} XP</b>. A new passage arrives at midnight.</li>
        </ul>
        <button type="button" onClick={begin} className="mt-5 inline-flex items-center gap-2" style={goldBtn}>
          Start today's RC <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  if (phase === "run" || phase === "saving") {
    return wrap(
      <div className="p-6 md:p-7" style={card}>
        <Meta />
        <h2 className="ds-display" style={{ fontSize: 22, marginBottom: 12 }}>{rc.title}</h2>
        {gulpRun ? (
          <div className="rounded-[12px]" style={{ border: "1px solid var(--c-border-faint)" }}>
            <button
              type="button"
              onClick={() => setShowPassage((v) => !v)}
              aria-expanded={showPassage}
              className="w-full flex items-center justify-between gap-3"
              style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", padding: "13px 16px", color: "var(--c-text-primary)", textAlign: "left" }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                Re-read the passage{" "}
                <span style={{ fontWeight: 400, color: "var(--c-text-tertiary)", fontSize: 12 }}>your Gulp speed ({gulpRun.avg_wpm} WPM) is already saved</span>
              </span>
              <ChevronDown size={16} style={{ flexShrink: 0, transform: showPassage ? "rotate(180deg)" : "none", transition: "transform 0.15s", color: "var(--c-text-tertiary)" }} />
            </button>
            {showPassage && <div style={{ padding: "0 12px 12px" }}><Passage /></div>}
          </div>
        ) : (
          <Passage />
        )}
        {rc.questions.map((qq, i) => (
          <div key={i} className="mt-6">
            <div style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.6 }}>
              <span style={{ color: "var(--c-text-tertiary)", marginRight: 8 }}>Q{i + 1}.</span>
              {qq.q}
            </div>
            <div className="grid gap-2 mt-3">
              {qq.o.map((opt, oi) => {
                const on = picked[i] === oi;
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => setPicked((p) => ({ ...p, [i]: oi }))}
                    style={{ textAlign: "left", fontSize: 13.5, lineHeight: 1.55, padding: "10px 14px", borderRadius: 12, cursor: "pointer", fontFamily: "inherit", border: on ? "1.5px solid var(--c-brand-gold)" : "1px solid var(--c-border-faint)", background: on ? "var(--c-brand-gold-tint)" : "var(--c-surface)", color: "var(--c-text-primary)", fontWeight: on ? 600 : 400 }}
                  >
                    {String.fromCharCode(65 + oi)}. {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="mt-8 flex items-center gap-4">
          <button type="button" onClick={submit} disabled={answered < total || phase === "saving"} style={{ ...goldBtn, ...(answered < total ? { background: "var(--c-surface-sunken, var(--c-surface-muted))", color: "var(--c-text-tertiary)", cursor: "not-allowed" } : {}) }}>
            {phase === "saving" ? "Saving…" : `Submit all ${total}`}
          </button>
          {answered < total && <span style={{ fontSize: 12.5, color: "var(--c-text-tertiary)" }}>{answered}/{total} answered</span>}
          {problem && <span style={{ fontSize: 12.5, color: "var(--c-danger)" }}>{problem}</span>}
        </div>
      </div>
    );
  }

  // ── Done / today's review ─────────────────────────────────────
  const hasPicks = Object.keys(picked).length > 0;
  const score = hasPicks ? rightCount : banked?.score ?? 0;
  return wrap(
    <div className="p-6 md:p-7" style={card}>
      <div style={{ ...kicker, marginBottom: 8 }}>{gulpRun ? "Daily RC and Gulp banked" : "Daily RC banked"}</div>
      <h2 className="ds-display" style={{ fontSize: 26 }}>
        {rc.title}: <span className="ds-grad-text">{score}/{total}</span>
      </h2>
      <div style={{ fontSize: 13.5, color: "var(--c-text-secondary)", marginTop: 6 }}>
        +{RC_XP + (gulpRun ? GULP_XP : 0)} XP earned{elapsed ? <> · finished in {Math.floor(elapsed / 60)}m {elapsed % 60}s</> : null}. A new passage arrives at midnight.
      </div>
      {gulpRun && (
        <div className="grid gap-3 mt-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))" }}>
          {[
            ["Speed read at", `${gulpRun.avg_wpm}`, "var(--c-text-primary)"],
            ["Comprehension", `${comp}%`, "var(--c-brand-gold)"],
            ["Effective WPM", `${eff}`, "var(--c-success)"],
          ].map(([l, v, c]) => (
            <div key={l} className="rounded-[12px] border p-4" style={{ background: "var(--c-surface-muted, var(--c-bg))", borderColor: "var(--c-border-faint)" }}>
              <div style={{ fontSize: 10.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--c-text-tertiary)" }}>{l}</div>
              <div className="ds-display" style={{ fontSize: 24, marginTop: 6, color: c }}>{v}</div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-5">
        <Passage />
      </div>
      {rc.questions.map((qq, i) => {
        const my = picked[i];
        const right = my === qq.a;
        return (
          <div key={i} className="mt-5 rounded-[12px] p-4" style={{ border: "1px solid var(--c-border-faint)", background: "var(--c-surface)" }}>
            <div className="flex items-start gap-2" style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>
              {hasPicks && (right ? <CheckCircle2 size={17} style={{ color: "var(--c-success)", marginTop: 3, flexShrink: 0 }} /> : <XCircle size={17} style={{ color: "var(--c-danger)", marginTop: 3, flexShrink: 0 }} />)}
              <span>
                <span style={{ color: "var(--c-text-tertiary)", marginRight: 6 }}>Q{i + 1}.</span>
                {qq.q}
              </span>
            </div>
            <div style={{ fontSize: 13, marginTop: 8, lineHeight: 1.7, color: "var(--c-text-secondary)" }}>
              {hasPicks && my != null && !right && (
                <div>
                  Your answer: <b style={{ color: "var(--c-danger)" }}>{String.fromCharCode(65 + my)}. {qq.o[my]}</b>
                </div>
              )}
              <div>
                Correct answer: <b style={{ color: "var(--c-success)" }}>{String.fromCharCode(65 + qq.a)}. {qq.o[qq.a]}</b>
              </div>
              <div style={{ marginTop: 4 }}>{qq.e}</div>
            </div>
          </div>
        );
      })}
      {onSimComplete ? (
        <button type="button" onClick={() => onSimComplete(`${gulpRun?.avg_wpm ?? 0} WPM · ${comp}%`, RC_XP + GULP_XP)} className="mt-6 inline-flex items-center gap-2" style={goldBtn}>
          Continue simulation <ArrowRight size={15} />
        </button>
      ) : (
        <button type="button" onClick={onExit} className="mt-6 inline-flex items-center gap-2" style={goldBtn}>
          Back to missions <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}
