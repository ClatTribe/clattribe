
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { trainer } from "@/lib/trainerApi";
import DailyRCTrainer, { RC_XP } from "./DailyRCTrainer";
import LoadProblem from "./LoadProblem";
import { supabase } from "@/utils/supabaseClient";
import { saveRunWithReport, loadTodayRun, todayKey } from "@/lib/trainerReport";
import { effectiveRate, loadPendingGulp, savePendingGulp } from "@/lib/gulpPending";

export const XP_PER_RUN = 30;
export const MIN_WPM = 100;
export const MAX_WPM = 600;
export const PRESETS = [
  { wpm: 250, label: "Warm-up" },
  { wpm: 350, label: "Target pace" },
  { wpm: 450, label: "Elite" },
];

// Pure: split text into 3–5 word chunks. rand: () => [0,1)
export function makeChunks(text, rand = Math.random) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const out = [];
  let i = 0;
  while (i < words.length) {
    const n = 3 + Math.floor(rand() * 3); // 3, 4 or 5
    out.push(words.slice(i, i + n).join(" "));
    i += n;
  }
  return out;
}

export { effectiveRate };

export function verdictFor(comp, avgWpm) {
  if (comp === 100 && avgWpm >= 450)
    return `Full comprehension at ${avgWpm} WPM. You'd finish a CLAT passage with time to spare.`;
  if (comp === 100)
    return "Perfect comprehension. Move the speed slider up next run.";
  if (comp >= 60)
    return `Good gulp, minor leaks. You kept most of the meaning at ${avgWpm} WPM. One more run at this speed and it locks in.`;
  return "Too fast for today. Drop one speed tier, rebuild comprehension, then climb back.";
}

const NO_RC = { id: "", paras: [], questions: [] };

export default function GulpProtocol({ userData, onExit, onSimComplete, banked, preset = null }) {
  // ── ALL hooks above any conditional render (shipped crash class) ──
  // start | countdown | read | handoff | rc | practice | review-loading | review
  const [phase, setPhase] = useState(banked ? "review-loading" : "start");
  const [wpm, setWpm] = useState(350);
  const [chunks, setChunks] = useState([]);
  const [ci, setCi] = useState(0);
  const [count, setCount] = useState(3);
  const [paused, setPaused] = useState(false);
  const [finalWpm, setFinalWpm] = useState(null); // average speed of the one timed read
  const [reviewInfo, setReviewInfo] = useState(null); // { eff, avg, comp, practice, sameRc }
  const [personalBest, setPersonalBest] = useState(null);
  const [rc, setRc] = useState(preset || NO_RC);
  const [loadFailed, setLoadFailed] = useState(false);
  const ready = Boolean(rc.id);

  const timerRef = useRef(null);
  const wpmRef = useRef(350); // live value the flash loop reads
  const pausedRef = useRef(false);
  const ciRef = useRef(0);
  const statsRef = useRef({ sum: 0, ticks: 0 });
  const chunksRef = useRef([]);
  const rcDoneRef = useRef(false); // today's Daily RC already submitted?
  const savingRef = useRef(false);

  const wordCount = rc.paras.join(" ").trim().split(/\s+/).length;

  useEffect(() => {
    if (!userData?.email) return;
    supabase
      .from("trainer_runs")
      .select("score")
      .eq("user", userData.email)
      .eq("trainer", "gulp-protocol")
      .order("score", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (data?.length && data[0].score > 0) setPersonalBest(data[0].score);
      });
  }, [userData?.email]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Today's passage. Not banked yet: is today's RC already done, or was the
  // passage read earlier today without answering? Then go straight to the
  // questions. The Sim Room skips the start screen. Banked: read-only review.
  const load = async (isAlive) => {
    setLoadFailed(false);
    try {
      const [res, run] = await Promise.all([
        trainer({ op: "open", kind: "daily-rc" }),
        banked ? loadTodayRun(userData?.email, "gulp-protocol") : null,
      ]);
      if (!isAlive()) return;
      setRc(res.set);
      rcDoneRef.current = Boolean(res.run);
      if (banked) {
        const d = { ...(run?.details || {}), ...(run?.report || {}) };
        setReviewInfo({
          eff: run?.score ?? 0,
          avg: d.avg_wpm ?? 0,
          comp: d.comprehension ?? 0,
          practice: Boolean(d.practice),
          sameRc: d.rc_id === res.set.id,
        });
        setPhase("review");
        return;
      }
      const pending = loadPendingGulp(userData?.email, res.set.id);
      if (pending && !res.run) {
        setFinalWpm(pending.avg_wpm);
        setPhase("handoff");
      } else if (onSimComplete) begin(res.set);
    } catch {
      if (isAlive()) setLoadFailed(true);
    }
  };
  useEffect(() => {
    if (preset) return undefined;
    let alive = true;
    load(() => alive);
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banked, userData?.email]);

  const begin = (passage) => {
    const p = passage && passage.paras ? passage : rc;
    if (banked || !p.id) return; // no re-attempts once today's run is banked
    clearTimeout(timerRef.current);
    const c = makeChunks(p.paras.join(" "));
    setChunks(c);
    chunksRef.current = c;
    setCi(0);
    ciRef.current = 0;
    statsRef.current = { sum: 0, ticks: 0 };
    setPaused(false);
    pausedRef.current = false;
    wpmRef.current = wpm;
    setCount(3);
    setPhase("countdown");
    let n = 3;
    const tick = () => {
      n -= 1;
      if (n > 0) {
        setCount(n);
        timerRef.current = setTimeout(tick, 700);
      } else {
        setPhase("read");
        showNext();
      }
    };
    timerRef.current = setTimeout(tick, 700);
  };

  const avgWpm = () =>
    statsRef.current.ticks ? Math.round(statsRef.current.sum / statsRef.current.ticks) : wpm;

  // The timed read is over. Questions still open → hand over to Daily RC.
  // Already answered today → speed practice: XP, no score.
  const endRead = async () => {
    const avg = avgWpm();
    setFinalWpm(avg);
    if (!rcDoneRef.current) {
      savePendingGulp(userData?.email, { rc_id: rc.id, avg_wpm: avg });
      setPhase("handoff");
      return;
    }
    setPhase("practice");
    if (userData?.email && !savingRef.current) {
      savingRef.current = true;
      if (await loadTodayRun(userData.email, "gulp-protocol")) return; // one row a day: XP counts every row
      await saveRunWithReport({
        email: userData.email,
        trainer: "gulp-protocol",
        score: 0,
        details: { rc_id: rc.id, avg_wpm: avg, practice: true },
        report: { v: 2, date: todayKey(), rc_id: rc.id, avg_wpm: avg, practice: true, score: 0 },
      });
    }
  };

  const showNext = () => {
    if (pausedRef.current) return;
    const i = ciRef.current;
    const all = chunksRef.current;
    if (i >= all.length) {
      endRead();
      return;
    }
    setCi(i);
    const words = all[i].split(" ").length;
    statsRef.current.sum += wpmRef.current;
    statsRef.current.ticks += 1;
    ciRef.current = i + 1;
    timerRef.current = setTimeout(showNext, (words * 60000) / wpmRef.current);
  };

  const togglePause = () => {
    const now = !pausedRef.current;
    pausedRef.current = now;
    setPaused(now);
    if (now) {
      clearTimeout(timerRef.current);
    } else {
      showNext();
    }
  };

  const onSlide = (v) => {
    setWpm(v);
    wpmRef.current = v;
  };

  // ── All hooks above this line, early returns start here ──
  if (phase === "rc") {
    return (
      <DailyRCTrainer
        userData={userData}
        gulp={finalWpm ? { avg_wpm: finalWpm } : null}
        onExit={onExit}
        onSimComplete={onSimComplete}
      />
    );
  }

  const cardStyle = {
    background: "var(--c-surface)",
    border: "1px solid var(--c-border-faint)",
    borderRadius: 16,
    boxShadow: "var(--c-shadow-xs)",
  };
  const kicker = { fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)" };
  const goldBtn = { background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" };
  const note = { background: "var(--c-brand-gold-tint)", border: "1px solid var(--c-border-faint)", fontSize: 13.5, lineHeight: 1.65, color: "var(--c-text-secondary)" };
  const stats = (rows) => (
    <div className="grid gap-3 mt-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))" }}>
      {rows.map(([l, v, c]) => (
        <div key={l} className="rounded-[12px] border p-4" style={{ background: "var(--c-surface-muted, var(--c-bg))", borderColor: "var(--c-border-faint)" }}>
          <div style={{ fontSize: 10.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--c-text-tertiary)" }}>{l}</div>
          <div className="ds-display" style={{ fontSize: 25, marginTop: 6, color: c }}>{v}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
      <header className="mb-6 mt-10">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 mb-4"
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", fontSize: 13, fontWeight: 600, fontFamily: "inherit", padding: 0 }}
        >
          <ArrowLeft size={15} /> DSB Challenge
        </button>
        <div style={{ ...kicker, marginBottom: 8 }}>Skill Trainer · Speed Reading</div>
        <h1 className="ds-display" style={{ fontSize: "clamp(26px, 4vw, 36px)", lineHeight: 1.1 }}>
          Gulp <span className="ds-accent ds-grad-text">Protocol.</span>
        </h1>
        <p className="mt-2" style={{ fontSize: 14.5, color: "var(--c-text-secondary)" }}>
          Train your eyes to swallow 3–5 words at a gulp, built for the reading load of all five CLAT sections.
          {personalBest != null && (
            <span style={{ color: "var(--c-brand-gold)", fontWeight: 600 }}> · Best effective rate: {personalBest} WPM</span>
          )}
        </p>
      </header>

      {loadFailed && (
        <div className="max-w-[760px]">
          <LoadProblem what="today's passage" onRetry={() => load(() => true)} />
        </div>
      )}

      {/* ── START ── */}
      {phase === "start" && !loadFailed && (
        <div className="p-6 md:p-7 max-w-[760px]" style={cardStyle}>
          <div className="flex items-center gap-2.5 flex-wrap mb-4">
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-text-tertiary)" }}>
              Today&apos;s Daily RC passage
            </span>
            <span style={{ fontSize: 12, color: "var(--c-text-tertiary)" }}>
              {ready ? `${wordCount} words · ${rc.questions.length} questions` : "Loading…"}
            </span>
          </div>
          <h2 className="ds-display" style={{ fontSize: 19 }}>How it works</h2>
          {[
            <>Today&apos;s Daily RC passage flashes in <b>3–5 word chunks</b>, no going back, no subvocalising. Your eyes learn to gulp, not sip.</>,
            <>You pick the starting speed, and a <b>live slider (100–600 WPM)</b> lets you adjust mid-read. Pause any time.</>,
            <>Then you answer the <b>{rc.questions.length || 5} Daily RC questions</b>. One set of questions banks both: Gulp and Daily RC.</>,
            <>Your Gulp score = <b>effective rate</b>: average speed × your Daily RC marks. 350 at 100% beats 450 at 40%.</>,
          ].map((r, d) => (
            <div key={d} className="flex gap-3 mt-3.5" style={{ fontSize: 13.5, color: "var(--c-text-secondary)", lineHeight: 1.55 }}>
              <span className="grid place-items-center shrink-0" style={{ width: 26, height: 26, borderRadius: 8, background: "var(--c-brand-gold-tint)", color: "var(--c-brand-gold)", fontWeight: 700, fontSize: 12 }}>
                {d + 1}
              </span>
              <span>{r}</span>
            </div>
          ))}

          <div className="grid gap-2.5 mt-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))" }}>
            {PRESETS.map((p) => (
              <button
                key={p.wpm}
                type="button"
                onClick={() => onSlide(p.wpm)}
                style={{
                  background: wpm === p.wpm ? "var(--c-brand-gold-tint)" : "var(--c-surface-muted, var(--c-bg))",
                  border: `1px solid ${wpm === p.wpm ? "var(--c-brand-gold)" : "var(--c-border-faint)"}`,
                  borderRadius: 12, padding: "14px 6px", cursor: "pointer", textAlign: "center", fontFamily: "inherit", color: "var(--c-text-primary)", transition: "border-color 0.12s",
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{p.wpm}</div>
                <div style={{ fontSize: 10.5, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--c-text-tertiary)", marginTop: 4 }}>{p.label}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3 flex-wrap">
            <button type="button" onClick={begin} disabled={!ready} className="inline-flex items-center gap-2" style={{ ...goldBtn, fontSize: 14, padding: "12px 28px", opacity: ready ? 1 : 0.6 }}>
              Start the gulp <ArrowRight size={15} />
            </button>
            <span style={{ fontSize: 12, color: "var(--c-text-tertiary)" }}>+{XP_PER_RUN} XP, and +{RC_XP} XP for Daily RC</span>
          </div>
        </div>
      )}

      {/* ── REVIEW LOADING ── */}
      {phase === "review-loading" && !loadFailed && (
        <div className="p-7 max-w-[760px]" style={cardStyle}>
          <p style={{ fontSize: 14, color: "var(--c-text-secondary)" }}>Loading today&apos;s review…</p>
        </div>
      )}

      {/* ── COUNTDOWN + READ ── */}
      {(phase === "countdown" || phase === "read") && (
        <div className="p-6 md:p-7 max-w-[760px]" style={cardStyle}>
          <div className="grid place-items-center" style={{ minHeight: 210 }}>
            {phase === "countdown" ? (
              <div className="ds-display" style={{ fontSize: 62, color: "var(--c-brand-gold)" }}>{count}</div>
            ) : (
              <div className="ds-display" style={{ fontSize: "clamp(22px, 4vw, 34px)", fontWeight: 600, textAlign: "center", lineHeight: 1.35 }}>
                {chunks[ci] || "…"}
              </div>
            )}
          </div>
          <div style={{ height: 5, borderRadius: 5, background: "var(--c-surface-sunken, var(--c-surface-muted))", overflow: "hidden", marginTop: 18 }}>
            <div style={{ height: "100%", width: `${chunks.length ? Math.round((100 * ci) / chunks.length) : 0}%`, background: "var(--c-mock-banner-btn-bg)", borderRadius: 5, transition: "width 0.2s linear" }} />
          </div>
          <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-text-tertiary)", textAlign: "center", marginTop: 12 }}>
            {phase === "countdown" ? "Get ready…" : paused ? "Paused" : `${wpm} WPM · no going back`}
          </div>
          {phase === "read" && (
            <div className="flex items-center gap-4 mt-5">
              <button
                type="button"
                onClick={togglePause}
                aria-label={paused ? "Resume" : "Pause"}
                className="grid place-items-center shrink-0"
                style={{ width: 42, height: 42, borderRadius: 999, border: "1px solid var(--c-border-soft, var(--c-border-faint))", background: "var(--c-surface-muted, var(--c-bg))", color: "var(--c-text-primary)", cursor: "pointer" }}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <input
                type="range"
                min={MIN_WPM}
                max={MAX_WPM}
                step={10}
                value={wpm}
                onChange={(e) => onSlide(parseInt(e.target.value, 10))}
                aria-label="Reading speed"
                style={{ flex: 1, minWidth: 0, accentColor: "#FFCC00", cursor: "pointer" }}
              />
              <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--c-brand-gold)", width: 78, textAlign: "right", fontFamily: "'JetBrains Mono', monospace" }}>
                {wpm} WPM
              </span>
            </div>
          )}
        </div>
      )}

      {/* ── HANDOFF: the read is over, the questions are Daily RC's ── */}
      {phase === "handoff" && (
        <div className="p-6 md:p-7 max-w-[760px]" style={cardStyle}>
          <div style={{ ...kicker, marginBottom: 8 }}>Passage read</div>
          <h2 className="ds-display" style={{ fontSize: 25 }}>
            You read it at <span className="ds-grad-text">{finalWpm}</span>{" "}
            <span style={{ fontSize: 15, color: "var(--c-text-secondary)" }}>WPM</span>
          </h2>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--c-text-secondary)", marginTop: 10 }}>
            How much of it stayed with you? Answer today&apos;s {rc.questions.length} Daily RC questions to get your Gulp score.
          </p>
          <div className="rounded-[12px] mt-5 p-4" style={note}>
            Submitting banks both runs: <b style={{ color: "var(--c-brand-gold)" }}>+{XP_PER_RUN + RC_XP} XP</b>. Your speed is saved on this device until midnight.
          </div>
          <button type="button" onClick={() => setPhase("rc")} className="mt-6 inline-flex items-center gap-2" style={goldBtn}>
            Answer the questions <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* ── PRACTICE: Daily RC was already answered today ── */}
      {phase === "practice" && (
        <div className="p-6 md:p-7 max-w-[760px]" style={cardStyle}>
          <div style={{ ...kicker, marginBottom: 8 }}>Speed practice done</div>
          <h2 className="ds-display" style={{ fontSize: 25 }}>
            You read it at <span className="ds-grad-text">{finalWpm}</span>{" "}
            <span style={{ fontSize: 15, color: "var(--c-text-secondary)" }}>WPM</span>
          </h2>
          <div className="rounded-[12px] mt-5 p-4" style={note}>
            You had already answered today&apos;s Daily RC, so this run has no score. For a score, do Gulp before Daily RC tomorrow.
            <br />
            XP earned this run: <b style={{ color: "var(--c-brand-gold)" }}>+{XP_PER_RUN} XP</b>
          </div>
          {onSimComplete ? (
            <button type="button" onClick={() => onSimComplete(`${finalWpm} WPM`, XP_PER_RUN)} className="mt-6 inline-flex items-center gap-2" style={goldBtn}>
              Continue simulation <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" onClick={onExit} className="mt-6 inline-flex items-center gap-2" style={goldBtn}>
              Back to DSB <ArrowRight size={15} />
            </button>
          )}
        </div>
      )}

      {/* ── REVIEW of today's banked run ── */}
      {phase === "review" && reviewInfo && (
        <div className="p-6 md:p-7 max-w-[760px]" style={cardStyle}>
          <div style={{ ...kicker, marginBottom: 8 }}>Today&apos;s run · review</div>
          {reviewInfo.practice ? (
            <h2 className="ds-display" style={{ fontSize: 25 }}>
              Speed practice: <span className="ds-grad-text">{reviewInfo.avg}</span>{" "}
              <span style={{ fontSize: 15, color: "var(--c-text-secondary)" }}>WPM</span>
            </h2>
          ) : (
            <>
              <h2 className="ds-display" style={{ fontSize: 25 }}>
                Effective rate: <span className="ds-grad-text">{reviewInfo.eff}</span>{" "}
                <span style={{ fontSize: 15, color: "var(--c-text-secondary)" }}>WPM</span>
              </h2>
              {stats([
                ["Speed read at", `${reviewInfo.avg}`, "var(--c-text-primary)"],
                ["Comprehension", `${reviewInfo.comp}%`, "var(--c-brand-gold)"],
                ["Effective WPM", `${reviewInfo.eff}`, "var(--c-success)"],
              ])}
            </>
          )}
          <div className="rounded-[12px] mt-5 p-4" style={note}>
            {reviewInfo.practice
              ? "You had already answered today's Daily RC, so this run has no score. A new passage waits tomorrow."
              : verdictFor(reviewInfo.comp, reviewInfo.avg)}
          </div>
          <div className="mt-6 flex gap-3 flex-wrap items-center">
            {reviewInfo.sameRc && (
              <button type="button" onClick={() => setPhase("rc")} className="inline-flex items-center gap-2" style={goldBtn}>
                See the answers <ArrowRight size={15} />
              </button>
            )}
            <button type="button" onClick={onExit} style={reviewInfo.sameRc ? { background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", fontSize: 13, fontWeight: 600, fontFamily: "inherit", padding: "11px 6px" } : goldBtn}>
              Back to DSB
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
