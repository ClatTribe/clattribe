
import { trainer } from "@/lib/trainerApi";
import { tidyQuestion } from "@/lib/tidyQuestion";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck } from "lucide-react";

export const XP_PER_RUN = 40;
export const QUIZ_LENGTH = 10;

export function verdictFor(right, total) {
  const pct = total ? right / total : 0;
  if (pct === 1)
    return "Perfect 10. Every student in India saw these questions today and you cleared the board.";
  if (pct >= 0.8)
    return `${right}/${total}, strong. The ones you missed are today's revision list; fix them while they're fresh.`;
  if (pct >= 0.5)
    return `${right}/${total}. Half the board is yours, the other half is telling you exactly which topics need a concept test this week.`;
  return `${right}/${total}. Rough day, but everyone got the same set, tomorrow's quiz is a fresh start. Review the reds before you leave.`;
}

// Placeholder-aware explanation filter: the bank stores junk like
// "<p><strong>Write your Hint Here...</strong></p>" in empty fields.
export function cleanExplanation(html) {
  if (!html) return null;
  const s = String(html);
  if (!s.replace(/<[^>]*>/g, "").trim()) return null;
  if (/Write your (Hint|Explanation|Win\/Lose)/i.test(s)) return null;
  return s;
}

export default function DailyQuiz({ userData, onExit, onSimComplete, banked, preset = null }) {
  // ── ALL hooks above any conditional render (shipped crash class) ──
  const [phase, setPhase] = useState(banked ? "review" : "loading"); // loading | play | saving | unsaved | done | review | empty
  const [questions, setQuestions] = useState([]);
  const [qi, setQi] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState(null);
  const [records, setRecords] = useState([]); // picked option index per question
  const [reviewInfo, setReviewInfo] = useState(null); // { score, total, thin }
  const advanceRef = useRef(null);
  const lockRef = useRef(false);
  const recordsRef = useRef([]);
  const dayRef = useRef(null);

  const showRun = (res, done) => {
    const items = res.run.details?.report?.items || [];
    const byId = new Map((res.set.questions || []).map((x) => [String(x.id), x]));
    const seen = items.filter((it) => byId.has(String(it.id)));
    setQuestions(seen.map((it) => byId.get(String(it.id))));
    setRecords(seen.map((it) => it.picked));
    setRight(res.run.score ?? 0);
    setReviewInfo({ score: res.run.score ?? 0, total: items.length || res.run.details?.total || QUIZ_LENGTH, thin: seen.length === 0 });
    setPhase(done ? "done" : "review");
  };
  useEffect(() => {
    if (preset) return undefined;
    let alive = true;
    trainer({ op: "open", kind: "daily-quiz" }).then((res) => {
      if (!alive) return;
      dayRef.current = res.day;
      if (res.run) showRun(res);
      else if (banked || (res.set.questions || []).length < 3) setPhase("empty");
      else {
        setQuestions(res.set.questions.slice(0, QUIZ_LENGTH));
        setPhase("play");
      }
    }).catch(() => alive && setPhase("empty"));
    return () => {
      alive = false;
      clearTimeout(advanceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banked, userData?.email]);

  const q = questions[qi];

  const handleAnswer = (idx) => {
    if (lockRef.current || !q || phase !== "play") return;
    lockRef.current = true;
    recordsRef.current = [...recordsRef.current, idx];
    setRecords(recordsRef.current);
    setPicked(idx); // neutral gold-tint only, no right/wrong until the summary
    clearTimeout(advanceRef.current);
    advanceRef.current = setTimeout(() => {
      setPicked(null);
      lockRef.current = false;
      if (qi + 1 >= questions.length) finish();
      else setQi(qi + 1);
    }, 600);
  };

  const finish = async () => {
    setPhase("saving");
    try {
      showRun(await trainer({ op: "finish", kind: "daily-quiz", day: dayRef.current, picks: recordsRef.current }), true);
    } catch {
      setPhase("unsaved"); // the picks stay here; the button asks again
    }
  };

  const cardStyle = {
    background: "var(--c-surface)",
    border: "1px solid var(--c-border-faint)",
    borderRadius: 16,
    boxShadow: "var(--c-shadow-xs)",
  };

  // Per-question review card (used by BOTH the end summary and the
  // banked read-only review).
  const renderReviewCard = (qq, i) => {
    const pickedIdx = records[i];
    const expl = cleanExplanation(qq.explanation);
    return (
      <div key={qq.id ?? i} className="rounded-[14px] border p-5 mt-3" style={{ background: "var(--c-surface)", borderColor: "var(--c-border-faint)" }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--c-text-tertiary)", marginBottom: 8 }}>
          Question {i + 1}
        </div>
        {qq.questionimage && (
          <img src={qq.questionimage} alt="Question" style={{ maxWidth: "100%", maxHeight: "24vh", marginBottom: 10, borderRadius: 12, border: "1px solid var(--c-border-faint)" }} />
        )}
        {qq.title && <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.5 }}>{qq.title}</div>}
        {qq.question && (
          <div
            className={"qcontent qforce " + (qq.title ? "mt-2" : "")}
            style={{ fontSize: 14, lineHeight: 1.6, maxHeight: "30vh", overflowY: "auto", overflowX: "auto", wordBreak: "break-word" }}
            dangerouslySetInnerHTML={{ __html: tidyQuestion(qq.question) }}
          />
        )}
        <div className="grid gap-2 mt-3">
          {qq.options.map((o, d) => {
            const isCorrect = !!o.isCorrect;
            const isPicked = pickedIdx === d;
            let border = "var(--c-border-faint)";
            let bg = "var(--c-surface-muted, var(--c-bg))";
            if (isCorrect) {
              border = "var(--c-success)";
              bg = "var(--c-success-soft)";
            } else if (isPicked) {
              border = "var(--c-danger)";
              bg = "var(--c-danger-soft)";
            }
            return (
              <div key={d} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: "10px 14px", fontSize: 13.5, display: "flex", gap: 10, alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "var(--c-text-tertiary)", flexShrink: 0 }}>{String.fromCharCode(65 + d)}.</span>
                <span style={{ minWidth: 0 }} dangerouslySetInnerHTML={{ __html: o.title }} />
                <span style={{ marginLeft: "auto", flexShrink: 0, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: isCorrect ? "var(--c-success)" : "var(--c-danger)" }}>
                  {isCorrect && isPicked ? "Your answer ✓" : isCorrect ? "Correct answer" : isPicked ? "Your answer" : ""}
                </span>
              </div>
            );
          })}
        </div>
        {pickedIdx == null && (
          <div style={{ fontSize: 12, color: "var(--c-text-tertiary)", marginTop: 8 }}>Not answered.</div>
        )}
        {expl && (
          <div className="rounded-[10px] mt-3 p-3" style={{ background: "var(--c-brand-gold-tint)", border: "1px solid var(--c-border-faint)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--c-brand-gold)", marginBottom: 4 }}>Explanation</div>
            <div className="qcontent qforce" style={{ fontSize: 13, lineHeight: 1.6, color: "var(--c-text-secondary)", overflowX: "auto" }} dangerouslySetInnerHTML={{ __html: expl }} />
          </div>
        )}
      </div>
    );
  };

  const backBtn = (label) => (
    <button type="button" onClick={onExit} className="inline-flex items-center gap-2" style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
      {label} <ArrowRight size={15} />
    </button>
  );

  return (
    <div className="w-full flex flex-col" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
      {!onSimComplete && (
        <header className="mb-6 mt-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 mb-4"
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", fontSize: 13, fontWeight: 600, fontFamily: "inherit", padding: 0 }}
          >
            <ArrowLeft size={15} /> DSB Challenge
          </button>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)", marginBottom: 8 }}>
            Daily Mission · Same 10 for all of India
          </div>
          <h1 className="ds-display" style={{ fontSize: "clamp(24px, 3.6vw, 32px)", lineHeight: 1.1 }}>
            Daily QA <span className="ds-accent ds-grad-text">Quiz.</span>
          </h1>
        </header>
      )}

      {phase === "loading" && (
        <div className="p-7 max-w-[760px]" style={cardStyle}>
          <p style={{ fontSize: 14, color: "var(--c-text-secondary)" }}>Loading today&apos;s quiz…</p>
        </div>
      )}

      {phase === "empty" && (
        <div className="p-7 max-w-[760px]" style={cardStyle}>
          <p style={{ fontSize: 14, color: "var(--c-text-secondary)" }}>
            Couldn&apos;t load today&apos;s quiz right now. Please try again in a moment.
          </p>
          <button type="button" onClick={onExit} className="mt-4" style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 24px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
            Back
          </button>
        </div>
      )}

      {(phase === "saving" || phase === "unsaved") && (
        <div className="p-7 max-w-[760px]" style={cardStyle}>
          <p style={{ fontSize: 14, color: "var(--c-text-secondary)" }}>
            {phase === "saving" ? "Marking your quiz…" : "Could not save your quiz. Your answers are still here. Check your internet and try again."}
          </p>
          {phase === "unsaved" && (
            <button type="button" onClick={finish} className="mt-4" style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 24px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              Save my quiz
            </button>
          )}
        </div>
      )}

      {phase === "play" && q && (
        <div className="p-6 md:p-7 max-w-[760px]" style={cardStyle}>
          <div className="flex justify-between items-center" style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--c-text-tertiary)", marginBottom: 6 }}>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck size={13} /> Daily quiz · today&apos;s shared set
            </span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              {qi + 1} / {questions.length} · answers at the end
            </span>
          </div>
          <div style={{ height: 4, borderRadius: 4, background: "var(--c-surface-sunken, var(--c-surface-muted))", overflow: "hidden", marginBottom: 16 }}>
            <div style={{ height: "100%", width: `${(100 * qi) / questions.length}%`, background: "var(--c-mock-banner-btn-bg)", borderRadius: 4, transition: "width 0.3s ease" }} />
          </div>

          {q.questionimage && (
            <img src={q.questionimage} alt="Question" style={{ maxWidth: "100%", maxHeight: "24vh", marginBottom: 14, borderRadius: 12, border: "1px solid var(--c-border-faint)" }} />
          )}
          {q.title && (
            <div style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.5, color: "var(--c-text-primary)" }}>{q.title}</div>
          )}
          {q.question && (
            <div
              className={"qcontent qforce " + (q.title ? "mt-2" : "")}
              style={{ fontSize: 15, lineHeight: 1.6, color: "var(--c-text-primary)", maxHeight: "30vh", overflowY: "auto", overflowX: "auto", wordBreak: "break-word" }}
              dangerouslySetInnerHTML={{ __html: tidyQuestion(q.question) }}
            />
          )}

          {/* No mid-run verdicts: a pick shows ONLY the neutral gold
              selected state, then the quiz advances. */}
          <div className="grid gap-2.5 mt-4">
            {q.options.map((o, d) => {
              const isSel = picked === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleAnswer(d)}
                  className="text-left"
                  style={{
                    background: isSel ? "var(--c-brand-gold-tint)" : "var(--c-surface-muted, var(--c-bg))",
                    border: `1px solid ${isSel ? "var(--c-brand-gold)" : "var(--c-border-faint)"}`,
                    borderRadius: 12, padding: "12px 16px", fontSize: 14, color: "var(--c-text-primary)",
                    cursor: picked != null ? "default" : "pointer", fontFamily: "inherit", transition: "border-color 0.12s",
                  }}
                >
                  <span style={{ fontWeight: 700, marginRight: 10, color: "var(--c-text-tertiary)" }}>{String.fromCharCode(65 + d)}.</span>
                  <span dangerouslySetInnerHTML={{ __html: o.title }} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(phase === "done" || phase === "review") && (
        <div className="max-w-[760px]">
          <div className="p-6 md:p-7" style={cardStyle}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)", marginBottom: 8 }}>
              {phase === "review" ? "Today's run · review" : "Quiz complete"}
            </div>
            <h2 className="ds-display" style={{ fontSize: 25 }}>
              Today&apos;s score:{" "}
              <span className="ds-grad-text">
                {phase === "review" ? reviewInfo?.score ?? 0 : right} / {phase === "review" ? reviewInfo?.total ?? questions.length : questions.length}
              </span>
            </h2>
            <div className="rounded-[12px] mt-5 p-4" style={{ background: "var(--c-brand-gold-tint)", border: "1px solid var(--c-border-faint)", fontSize: 13.5, lineHeight: 1.65, color: "var(--c-text-secondary)" }}>
              {phase === "review" ? (
                <>Banked earlier today, this is a read-only walkthrough of your run. The next quiz drops at midnight.</>
              ) : (
                <>
                  {verdictFor(right, questions.length)}
                  <br />
                  <br />
                  XP earned: <b style={{ color: "var(--c-brand-gold)" }}>+{XP_PER_RUN} XP</b>
                </>
              )}
            </div>
          </div>

          {phase === "review" && reviewInfo?.thin ? (
            <div className="p-5 mt-3 rounded-[14px] border" style={{ background: "var(--c-surface)", borderColor: "var(--c-border-faint)", fontSize: 13.5, color: "var(--c-text-secondary)" }}>
              Question-by-question detail isn&apos;t available for this run on this device, your score above is banked and counted.
            </div>
          ) : (
            questions.map(renderReviewCard)
          )}

          <div className="mt-6 mb-8 flex gap-3">
            {onSimComplete && phase === "done" ? (
              <button
                type="button"
                onClick={() => onSimComplete(`${right}/${questions.length}`)}
                className="inline-flex items-center gap-2"
                style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" }}
              >
                Continue simulation <ArrowRight size={15} />
              </button>
            ) : (
              backBtn("Back to missions")
            )}
          </div>
        </div>
      )}
    </div>
  );
}
