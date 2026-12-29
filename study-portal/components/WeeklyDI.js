
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BarChart3, CheckCircle2, XCircle } from "lucide-react";
import { trainer } from "@/lib/trainerApi";
import { isRightAnswer } from "@/lib/rotation";
import DIPracticeArchive from "./DIPracticeArchive";
import LoadProblem from "./LoadProblem";

export const XP_PER_RUN = 40;

const isAnswered = (qq, v) => (qq.type === "input" ? v != null && String(v).trim() !== "" : v != null);
const answerText = (qq, v) => (qq.type === "input" ? String(v) : `${String.fromCharCode(65 + v)}. ${qq.o[v]}`);

const NO_SET = { id: "", title: "", intro: "", questions: [] };

export default function WeeklyDI({ userData, onExit, preset = null }) {
  const [phase, setPhase] = useState("loading"); // loading | intro | run | saving | done | error
  const [picked, setPicked] = useState({}); // qIndex -> option index
  const [banked, setBanked] = useState(null); // this week's saved run (review mode)
  const startRef = useRef(null);
  const dayRef = useRef(null); // the day this set was opened (a run finished just after midnight still counts for it)
  const [elapsed, setElapsed] = useState(0);
  const [archive, setArchive] = useState(false); 
  const [set, setSet] = useState(preset || NO_SET);
  const [problem, setProblem] = useState("");

  // show a saved run (read-only review)
  const showRun = (res) => {
    const report = res.run.details?.report || null;
    setSet(res.set);
    setBanked({ score: res.run.score, report });
    if (report?.set_id === res.set.id && Array.isArray(report.items)) {
      const p = {};
      report.items.forEach((it) => {
        if (it && it.picked != null) p[it.i] = it.picked;
      });
      setPicked(p);
    }
    setElapsed(report?.seconds || 0);
    setPhase("done");
  };

  const load = () => {
    setPhase("loading");
    return trainer({ op: "open", kind: "weekly-di" });
  };
  const opened = (res) => {
    dayRef.current = res.day;
    if (res.run) return showRun(res);
    setSet(res.set);
    setPhase("intro");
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

  const allAnswered = set.questions.every((qq, i) => isAnswered(qq, picked[i]));
  const rightCount = set.questions.reduce((n, qq, i) => n + (isRightAnswer(qq, picked[i]) ? 1 : 0), 0);

  const begin = () => {
    startRef.current = Date.now();
    setPhase("run");
  };

  const submit = async () => {
    if (phase === "saving") return;
    const secs = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
    setProblem("");
    setPhase("saving");
    try {
      showRun(await trainer({ op: "finish", kind: "weekly-di", day: dayRef.current, picks: picked, seconds: secs }));
    } catch {
      setProblem("Could not save. Your answers are still here. Check your internet and submit again.");
      setPhase("run");
    }
  };

  const card = {
    background: "var(--c-surface)",
    border: "1px solid var(--c-border-faint)",
    borderRadius: 16,
    boxShadow: "var(--c-shadow-xs)",
  };

  const DataBlock = () => (
    <div className="rounded-[12px] p-4 md:p-5" style={{ background: "var(--c-surface-muted, var(--c-bg))", border: "1px solid var(--c-border-faint)" }}>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--c-text-secondary)", margin: 0 }}>{set.intro}</p>
      {Array.isArray(set.notes) && set.notes.length > 0 && (
        <ul style={{ fontSize: 14, lineHeight: 1.8, color: "var(--c-text-primary)", margin: "10px 0 0", paddingLeft: 18 }}>
          {set.notes.map((n, ni) => (
            <li key={ni}>{n}</li>
          ))}
        </ul>
      )}
      {set.table && (
        <div className="overflow-x-auto mt-4">
          <table style={{ borderCollapse: "collapse", fontSize: 13.5, minWidth: 320 }}>
            <thead>
              <tr>
                {set.table.head.map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 16px", borderBottom: "2px solid var(--c-border-faint)", color: "var(--c-text-primary)", fontWeight: 700, whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {set.table.rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} style={{ padding: "8px 16px", borderBottom: "1px solid var(--c-border-faint)", color: ci === 0 ? "var(--c-text-primary)" : "var(--c-text-secondary)", fontWeight: ci === 0 ? 600 : 400, whiteSpace: "nowrap" }}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const BackBtn = () => (
    <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 mb-4" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", fontSize: 13, fontWeight: 600, padding: 0, fontFamily: "inherit" }}>
      <ArrowLeft size={15} /> Back to missions
    </button>
  );

  if (archive) {
    return <DIPracticeArchive onBack={() => setArchive(false)} />;
  }

  const ArchiveLink = () => (
    <button type="button" onClick={() => setArchive(true)} className="mt-4 block" style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "inherit", fontSize: 13, fontWeight: 600, color: "var(--c-text-secondary)", textDecoration: "underline", textUnderlineOffset: 3 }}>
      Practice archive: 30 earlier sets, unlimited tries
    </button>
  );

  if (phase === "error") {
    return (
      <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
        <div className="mt-10 max-w-[760px]">
          <BackBtn />
          <LoadProblem what="this week's set" onRetry={() => load().then(opened).catch(() => setPhase("error"))} />
        </div>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
        <div className="mt-10 max-w-[760px]">
          <BackBtn />
          <div className="p-6" style={card}>
            <span style={{ fontSize: 13.5, color: "var(--c-text-tertiary)" }}>Loading this week's set…</span>
          </div>
        </div>
      </div>
    );
  }

  // ── Intro ─────────────────────────────────────────────────────
  if (phase === "intro") {
    return (
      <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
        <div className="mt-10 max-w-[760px]">
          <BackBtn />
          <div className="p-6 md:p-7" style={card}>
            <div className="inline-flex items-center gap-2 mb-3" style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)" }}>
              <BarChart3 size={15} /> Weekly DI · resets Monday{set.level ? ` · ${set.level}` : ""}
            </div>
            <h2 className="ds-display" style={{ fontSize: 26 }}>{set.title}</h2>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--c-text-secondary)", marginTop: 10 }}>
              One Data Interpretation set drops every week: a table or caselet with a handful of questions on it.
              Read the data first, then work through every question. No feedback until you submit, exactly like
              the real exam. One attempt per week; after that this page shows your review.
            </p>
            <ul style={{ fontSize: 13.5, lineHeight: 1.9, color: "var(--c-text-secondary)", marginTop: 10, paddingLeft: 18 }}>
              <li>All questions sit on one data set. Answer every one, then submit.</li>
              <li>No negative marking here. Accuracy first, speed next.{set.minutes ? ` Aim to finish in about ${set.minutes} minutes.` : ""}</li>
              {set.questions.some((qq) => qq.type === "input") && <li>Some questions need you to type the number, with no options.</li>}
              <li>Banked run earns <b style={{ color: "var(--c-brand-gold)" }}>+{XP_PER_RUN} XP</b>. A fresh set arrives Monday.</li>
            </ul>
            <button type="button" onClick={begin} className="mt-5 inline-flex items-center gap-2" style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              Start this week's set <ArrowRight size={15} />
            </button>
            <ArchiveLink />
          </div>
        </div>
      </div>
    );
  }

  // ── Run ───────────────────────────────────────────────────────
  if (phase === "run" || phase === "saving") {
    return (
      <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
        <div className="mt-10 mb-16 max-w-[760px]">
          <BackBtn />
          <div className="p-6 md:p-7" style={card}>
            <div className="inline-flex items-center gap-2 mb-3" style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)" }}>
              <BarChart3 size={15} /> {set.title}
            </div>
            <DataBlock />
            {set.questions.map((qq, i) => (
              <div key={i} className="mt-6">
                <div style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.6 }}>
                  <span style={{ color: "var(--c-text-tertiary)", marginRight: 8 }}>Q{i + 1}.</span>
                  {qq.q}
                </div>
                {qq.type === "input" ? (
                  <input
                    type="text"
                    inputMode="decimal"
                    value={picked[i] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setPicked((p) => ({ ...p, [i]: v }));
                    }}
                    placeholder="Type your answer"
                    className="mt-3"
                    style={{ width: 220, maxWidth: "100%", fontSize: 14, padding: "10px 14px", borderRadius: 12, border: "1px solid var(--c-border-faint)", background: "var(--c-surface)", color: "var(--c-text-primary)", fontFamily: "inherit" }}
                  />
                ) : (
                <div className="grid gap-2 mt-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
                  {qq.o.map((opt, oi) => {
                    const on = picked[i] === oi;
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => setPicked((p) => ({ ...p, [i]: oi }))}
                        style={{
                          textAlign: "left",
                          fontSize: 13.5,
                          lineHeight: 1.5,
                          padding: "10px 14px",
                          borderRadius: 12,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          border: on ? "1.5px solid var(--c-brand-gold)" : "1px solid var(--c-border-faint)",
                          background: on ? "var(--c-brand-gold-tint)" : "var(--c-surface)",
                          color: "var(--c-text-primary)",
                          fontWeight: on ? 600 : 400,
                        }}
                      >
                        {String.fromCharCode(65 + oi)}. {opt}
                      </button>
                    );
                  })}
                </div>
                )}
              </div>
            ))}
            <div className="mt-8 flex items-center gap-4">
              <button
                type="button"
                onClick={submit}
                disabled={!allAnswered || phase === "saving"}
                style={{
                  background: allAnswered ? "var(--c-mock-banner-btn-bg)" : "var(--c-surface-sunken, var(--c-surface-muted))",
                  color: allAnswered ? "var(--c-mock-banner-btn-fg)" : "var(--c-text-tertiary)",
                  fontWeight: 600,
                  fontSize: 13.5,
                  borderRadius: 999,
                  padding: "11px 26px",
                  border: "none",
                  cursor: allAnswered ? "pointer" : "not-allowed",
                  fontFamily: "inherit",
                }}
              >
                {phase === "saving" ? "Saving…" : `Submit all ${set.questions.length}`}
              </button>
              {!allAnswered && (
                <span style={{ fontSize: 12.5, color: "var(--c-text-tertiary)" }}>
                  {set.questions.filter((qq, i) => isAnswered(qq, picked[i])).length}/{set.questions.length} answered
                </span>
              )}
              {problem && <span style={{ fontSize: 12.5, color: "var(--c-danger)" }}>{problem}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Done / weekly review ──────────────────────────────────────
  const score = banked ? banked.score : rightCount;
  const hasPicks = Object.keys(picked).length > 0;
  return (
    <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
      <div className="mt-10 mb-16 max-w-[760px]">
        <BackBtn />
        <div className="p-6 md:p-7" style={card}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)", marginBottom: 8 }}>
            📊 Weekly DI banked
          </div>
          <h2 className="ds-display" style={{ fontSize: 26 }}>
            {set.title}: <span className="ds-grad-text">{score}/{set.questions.length}</span>
          </h2>
          <div style={{ fontSize: 13.5, color: "var(--c-text-secondary)", marginTop: 6 }}>
            +{XP_PER_RUN} XP earned{elapsed ? <> · finished in {Math.floor(elapsed / 60)}m {elapsed % 60}s</> : null}. A fresh set drops Monday. Until then this page shows your review.
          </div>
          <div className="mt-5">
            <DataBlock />
          </div>
          {set.questions.map((qq, i) => {
            const my = picked[i];
            const right = isRightAnswer(qq, my);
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
                      Your answer: <b style={{ color: "var(--c-danger)" }}>{answerText(qq, my)}</b>
                    </div>
                  )}
                  <div>
                    Correct answer: <b style={{ color: "var(--c-success)" }}>{qq.type === "input" ? qq.ans : answerText(qq, qq.a)}</b>
                  </div>
                  <div style={{ marginTop: 4 }}>{qq.e}</div>
                </div>
              </div>
            );
          })}
          <button type="button" onClick={onExit} className="mt-6 inline-flex items-center gap-2" style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
            Back to missions <ArrowRight size={15} />
          </button>
          <ArchiveLink />
        </div>
      </div>
    </div>
  );
}
