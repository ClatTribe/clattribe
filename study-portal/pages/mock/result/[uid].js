import { BASE } from "@/lib/brand";
import NoWay from "@/components/NoWay";
import { useOwnReport } from "@/lib/useOwnReport";
import HomeLogo from "@/components/HomeLogo";

import ResultHeld from "@/components/ResultHeld";
import Loader from "@/components/Loader";
import { tidyQuestion } from "@/lib/tidyQuestion";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageToggle from "@/components/LanguageToggle";
import { useNMNContext } from "@/components/NMNContext";
import { CtoLocal } from "@/utils/DateUtil";
import { serversupabase, supabase } from "@/utils/supabaseClient";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { Play, Printer, ArrowLeft, ArrowRight, BookOpen, BarChart3 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
// D4 result coaching layer
import MentorRead from "@/components/MentorRead";
import ReportIssue from "@/components/ReportIssue";
import LeaderboardBlock from "@/components/LeaderboardBlock";
import {
  agreeingMockCount,
  bestSectionImprovement,
  perSectionFromPlay,
  pickWeakestSection,
  wrongsInFinalWindow,
} from "@/lib/mentorRead";
import {
  deriveVerdict,
  chosenIndex,
  resolveConfig,
  normType,
} from "@/lib/scoring";
import { getAuthHeaders } from "@/utils/authHeaders";
import { shortSectionName } from "@/lib/labels";
import { computePlayTimes } from "@/lib/playTiming";

const sameId = (a, b) => a != null && b != null && String(a) === String(b);

// the editor saves its own hint ("Write your Explanation Here...") when nobody typed a solution
const noText = (h) => !h || /^\s*(write your explanation here\W*)?\s*$/i.test(String(h).replace(/<(?!img)[^>]*>|&nbsp;/g, ""));

export default function MockResult({ result, loadError }) {
  const [sections, setSections] = useState();
  const [modules, setModules] = useState();
  const [questions, setQuestions] = useState();
  const [activeVideo, setActiveVideo] = useState();
  const [modal, setModal] = useState(undefined);
  const [activeFilter, setActiveFilter] = useState("all");
  const [paletteFilter, setPaletteFilter] = useState("all");
  // Now an object from /api/leaderboard: {top, you, top10pctAvg, ...}
  const [leaderboard, setLeaderboard] = useState(null);

  const router = useRouter();
  const { userDetails, isRouting, setCTXSlug } = useNMNContext();
  const mine = useOwnReport(result?.user, userDetails);

  async function loadViaApi() {
    try {
      const uid = result?.uid || router?.query?.uid;
      if (!uid) return false;
      const headers = await getAuthHeaders();
      const ctl = new AbortController();
      const tm = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch(`/api/resultData?uid=${encodeURIComponent(uid)}`, { headers, signal: ctl.signal });
      clearTimeout(tm);
      if (!r.ok) return false;
      const j = await r.json();
      if (j.held) { setHeld(j); return true; } // All-India mock: opens at 8:00 PM
      if (!Array.isArray(j.questions) || j.questions.length === 0) return false;
      const subjectGroups = (j.sections || []).filter(
        (s) => s.type === "subject" || (s.subject != null && s.module == null),
      );
      setSections(subjectGroups);
      setModules(j.modules || []);
      setQuestions(j.questions);
      getLeaderboard(result?.test_id?.id);
      return true;
    } catch (e) {
      return false;
    }
  }
  async function getSections(a) {
    if (await loadViaApi()) return;
    const { data, error } = await supabase
      .from("mock_groups")
      .select("*,subject(*)")
      .eq("test", a)
      .order("seq", { ascending: true });
    if (data) {
      const subjectGroups = data.filter(
        (s) => s.type === "subject" || (s.subject != null && s.module == null),
      );
      setSections(subjectGroups);
      getModules(data);
    }
  }
  async function getModules(a) {
    const { data, error } = await supabase
      .from("mock_groups")
      .select("*,module(*)")
      .in("parent_sub", a.map((i) => i.id));
    if (data) {
      setModules(data);
      getQuestions(data);
    }
  }
  async function getQuestions(a) {
    const { data, error } = await supabase
      .from("mock_questions")
      .select("*")
      .in("parent", a.filter((i) => i.module).map((i) => i.module.id))
      .order("seq", { ascending: true });
    if (data) {
      setQuestions(data);
      getLeaderboard(result?.test_id?.id);
    }
  }
  async function getLeaderboard(testId) {
    if (!testId) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(
        `/api/leaderboard?type=mock&testId=${encodeURIComponent(testId)}`,
        { headers },
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.top)) setLeaderboard(data);
    } catch (e) { /* silent */ }
  }
  useEffect(() => {
    if (result != undefined) getSections(result?.test_id.id);
  }, []);
  // "See solution" links from the report land on one question (#qcard-<id>)
  useEffect(() => {
    const id = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    if (!questions || !/^qcard-\d+$/.test(id)) return undefined;
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 600);
    return () => clearTimeout(t);
  }, [questions]);

  function isQuestionCorrect(q, reportItem) {
    if (!reportItem) return null; // not attempted
    return deriveVerdict(q, reportItem);
  }

  function getQStatus(q) {
    if (!result) return "skipped";
    const answered = result.report?.find((r) => sameId(r.id, q.id));
    const isMarked = result.data
      ?.filter((m) => m.status == "review")
      ?.some((m) => sameId(m.id, q.id));
    if (!answered) return isMarked ? "marked" : "skipped";
    const correct = isQuestionCorrect(q, answered);
    if (correct === true) return "correct";
    if (correct === false) return "wrong";
    return "skipped";
  }

  // ── Aggregate stats (memoised) ──
  const stats = useMemo(() => {
    if (!sections || !modules || !questions || !result) return null;

    let totalScore = 0;
    let maxScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    let markedCount = 0;
    const perSection = [];

    sections.forEach((sec) => {
      const secModules = modules.filter((m) => m.parent_sub === sec.id);
      let secScore = 0;
      let secMax = 0;
      let secCorrect = 0;
      let secTotal = 0;
      let secNegs = 0;
      let secWrong = 0;
      let secMcq = 0;
      const { increment: pos, decrement: negMag } = resolveConfig({
        increment: sec.pos,
        decrement: sec.neg,
      });
      secModules.forEach((mod) => {
        if (!mod.module) return;
        const qs = questions.filter((q) => q.parent === mod.module.id);
        qs.forEach((q) => {
          secTotal += 1;
          secMax += pos;
          if (normType(q.type) !== "input") secMcq += 1;
          const reportItem = result.report?.find((r) => sameId(r.id, q.id));
          const isCorrect = isQuestionCorrect(q, reportItem);
          const isMarked = result.data
            ?.filter((m) => m.status == "review")
            ?.some((m) => sameId(m.id, q.id));
          if (isCorrect === true) {
            secScore += pos;
            secCorrect += 1;
            correctCount += 1;
          } else if (isCorrect === false) {
            if (normType(q.type) !== "input") {
              // MCQ wrong → subtract the penalty magnitude
              secScore -= negMag;
              secNegs += negMag;
            }
            // SA wrong → 0, no negative ever
            secWrong += 1;
            wrongCount += 1;
          } else if (isMarked) {
            markedCount += 1;
          } else {
            skippedCount += 1;
          }
        });
      });
      totalScore += secScore;
      maxScore += secMax;
      perSection.push({
        sec,
        score: secScore,
        max: secMax,
        correct: secCorrect,
        total: secTotal,
        negs: secNegs,
        wrong: secWrong,
        // "skipped" here = unattempted (incl. marked-unanswered), the
        // section-table column groups both under Skipped.
        skipped: secTotal - secCorrect - secWrong,
        mcqCount: secMcq,
        // Section shows red wrongs only when a wrong can actually cost
        // marks here: it has MCQ questions AND a nonzero penalty.
        hasNeg: secMcq > 0 && negMag > 0,
        pos,
        negMag,
        pct: secMax > 0 ? Math.round((Math.max(0, secScore) / secMax) * 100) : 0,
      });
    });

    const totalQ = correctCount + wrongCount + skippedCount + markedCount;
    const attempted = correctCount + wrongCount;
    const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;
    const totalNeg = perSection.reduce((s, p) => s + p.negs, 0);

    return {
      totalScore,
      maxScore,
      correctCount,
      wrongCount,
      skippedCount,
      markedCount,
      totalQ,
      attempted,
      accuracy,
      totalNeg,
      perSection,
    };
  }, [sections, modules, questions, result]);

  const playTimes = useMemo(() => {
    const sectionOfQ = new Map();
    if (sections && modules && questions) {
      sections.forEach((sec) => {
        modules
          .filter((m) => m.parent_sub === sec.id && m.module)
          .forEach((mod) => {
            questions
              .filter((q) => q.parent === mod.module.id)
              .forEach((q) => sectionOfQ.set(String(q.id), sec.id));
          });
      });
    }
    return computePlayTimes({
      report: result?.report,
      sectionOfQ: sectionOfQ.size ? sectionOfQ : null,
      sections: (sections || []).map((sec) => ({ id: sec.id, time: sec.time, subject: sec.subject?.id ?? sec.subject })),
      locked: result?.test_id?.config?.switch_section === false,
      durationSec: result?.duration,
      timeoutSec: Number(result?.test_id?.config?.timeout) || null,
      orderHistory: result?.test_id?.config?.section_order_history,
      playAt: result?.created_at,
    });
  }, [result, sections, modules, questions]);

  const totalTimeMin = useMemo(
    () => Math.round((playTimes.totalSec || 0) / 60),
    [playTimes],
  );

  const questionTimes = playTimes.qTimes;
  const sectionTimes = playTimes.secTimes;
  const hasTimes = (() => {
    if (!stats || stats.perSection.length === 0 || sectionTimes.size === 0) return false;
    let totalTracked = 0;
    for (const p of stats.perSection) {
      const t = sectionTimes.get(p.sec.id);
      if (!(Number.isFinite(t) && t > 0)) return false;
      totalTracked += t;
    }
    return totalTracked >= 60;
  })();

  function printPage() {
    window.print();
  }

  // ── D4: previous mocks for the mentor lines ────────────────────
  // Last 3 plays by this student BEFORE this one, with just enough
  // structure (sections → modules → minimal questions) to compute
  // per-section accuracy via perSectionFromPlay. Any failure just
  // hides the comparison lines, never the page. Hooks stay ABOVE
  // the early returns below (same hook-order rule as the concept
  // result page).
  const [prevPlays, setPrevPlays] = useState(null); // [{uid, created_at, perSection}]
  const [held, setHeld] = useState(null);
  useEffect(() => {
    const email = result?.user || userDetails?.email;
    if (!email || !result?.created_at) return;
    let cancelled = false;
    (async () => {
      try {
        const { data: plays } = await supabase
          .from("mock_plays")
          .select("uid,created_at,report,test_id")
          .eq("user", email)
          .lt("created_at", result.created_at)
          .neq("uid", result.uid)
          .order("created_at", { ascending: false })
          .limit(3);
        if (!Array.isArray(plays) || plays.length === 0) {
          if (!cancelled) setPrevPlays([]);
          return;
        }
        const testIds = [
          ...new Set(
            plays
              .map((p) => (p.test_id && typeof p.test_id === "object" ? p.test_id.id : p.test_id))
              .filter((x) => x != null)
          ),
        ];
        const { data: groups } = await supabase
          .from("mock_groups")
          .select("*,subject(*)")
          .in("test", testIds);
        const sectionRows = (groups || []).filter(
          (s) => s.type === "subject" || (s.subject != null && s.module == null)
        );
        const { data: mods } = sectionRows.length
          ? await supabase
              .from("mock_groups")
              .select("*,module(*)")
              .in("parent_sub", sectionRows.map((s) => s.id))
          : { data: [] };
        const modRows = (mods || []).filter((m) => m.module);
        const { data: qs } = modRows.length
          ? await supabase
              .from("mock_questions")
              .select("id,parent,type,options")
              .in("parent", modRows.map((m) => m.module.id))
          : { data: [] };
        const computed = plays.map((p) => {
          const tid = p.test_id && typeof p.test_id === "object" ? p.test_id.id : p.test_id;
          const g = sectionRows.filter((s) => s.test === tid);
          return {
            uid: p.uid,
            created_at: p.created_at,
            perSection: perSectionFromPlay(g, modRows, qs || [], p.report || []).map((s) => ({
              ...s,
              title: shortSectionName(s.title),
            })),
          };
        });
        if (!cancelled) setPrevPlays(computed);
      } catch (e) {
        if (!cancelled) setPrevPlays([]);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.uid, userDetails?.email]);

  // ── D4: Mentor's read lines ────────────────────────────────────
  // Works for full mocks AND sectionals (single-section plays adapt:
  // no cross-section talk, comparison runs against previous attempts
  // of the same section). NO Mistake Vault line on purpose, mock
  // wrongs don't feed the vault yet (no mock id-space in the vault
  // tables); revisit when they do.
  const mentorLines = useMemo(() => {
    if (!stats || !result) return [];
    const lines = [];
    const isSectional = stats.perSection.length === 1;

    // 1 · Counterfactual without negatives (+ late wrongs when the
    //     report carries timestamps and the test ran 20+ minutes).
    if (stats.wrongCount > 0 && stats.totalNeg > 0 && stats.maxScore > 0) {
      const cf = stats.totalScore + stats.totalNeg;
      // test-wide elapsed (lib/playTiming), raw `at` is per-section on locked mocks
      const durationSec = playTimes.totalSec || 0;
      const entries = (result.report || []).map((r) => {
        const q = (questions || []).find((qq) => sameId(qq.id, r.id));
        return {
          at: playTimes.globalAt.has(String(r.id)) ? playTimes.globalAt.get(String(r.id)) : null,
          isCorrect: q ? isQuestionCorrect(q, r) : null,
        };
      });
      const lateWrongs = wrongsInFinalWindow(entries, durationSec);
      lines.push({
        tone: "gold",
        icon: "trend",
        node: (
          <>
            Without negative marking: <b>{cf} / {stats.maxScore}</b>. {stats.wrongCount} wrong
            {stats.wrongCount === 1 ? "" : "s"} cost {stats.totalNeg} mark
            {stats.totalNeg === 1 ? "" : "s"}
            {lateWrongs > 0 ? <>, {lateWrongs} of them came in the last 10 minutes</> : null}.
          </>
        ),
      });
    }

    const cur = stats.perSection.map((s) => ({
      title: shortSectionName(s.sec?.subject?.title || "Section"),
      pct: s.pct,
      score: s.score,
      max: s.max,
    }));
    const prev = Array.isArray(prevPlays) ? prevPlays : [];

    if (!isSectional) {
      // 2 · Weakest section this mock (+ consistency across previous mocks).
      const pick = pickWeakestSection(cur);
      if (pick) {
        const agree = agreeingMockCount(
          pick.weakest.title,
          prev.map((p) => {
            const w = pickWeakestSection(p.perSection, 1);
            return w ? w.weakest.title : null;
          })
        );
        lines.push({
          tone: "danger",
          icon: "alert",
          node: (
            <>
              <b>{pick.weakest.title} is the gap</b>, {pick.weakest.pct}% while {pick.best.title} held{" "}
              {pick.best.pct}%.{agree >= 1 ? <> Your last {agree + 1} mocks agree.</> : null}{" "}
              <a
                onClick={() => {
                  // mock result shares the NMN provider, set the portal
                  // slug, then client-navigate home to the sectional list.
                  setCTXSlug("sectional-tests");
                  router.push("/");
                }}
                style={{ color: "var(--c-brand-gold)", fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}
              >
                Practise it with sectionals →
              </a>
            </>
          ),
        });
      }

      // 3 · Best section improvement vs the previous mock.
      if (prev.length > 0) {
        const imp = bestSectionImprovement(cur, prev[0].perSection);
        if (imp) {
          lines.push({
            tone: "success",
            icon: "check",
            node: (
              <>
                <b>{imp.title}</b> improved, <b>+{imp.delta} marks</b> since your last mock. Whatever
                you&apos;re doing there, keep doing it.
              </>
            ),
          });
        }
      }
    } else {
      // Sectional play: compare this section against its previous attempts.
      const mine = cur[0];
      if (mine) {
        const prevSame = prev
          .map((p) => (p.perSection || []).find((s) => s.title === mine.title))
          .filter(Boolean);
        if (prevSame.length > 0) {
          const delta = mine.pct - prevSame[0].pct;
          if (delta > 0) {
            lines.push({
              tone: "success",
              icon: "check",
              node: (
                <>
                  <b>{mine.title}</b> is moving, {mine.pct}% today, up from {prevSame[0].pct}% last
                  attempt. It&apos;s working; keep the same routine.
                </>
              ),
            });
          } else if (delta < 0) {
            lines.push({
              tone: "danger",
              icon: "alert",
              node: (
                <>
                  <b>{mine.title}</b> slipped, {mine.pct}% today against {prevSame[0].pct}% last
                  attempt. Revise the weak chapters, then retake this section.
                </>
              ),
            });
          } else {
            lines.push({
              tone: "gold",
              icon: "clock",
              node: (
                <>
                  <b>{mine.title}</b> held steady at {mine.pct}%, same as your last attempt. To move
                  it, review every wrong below before the next try.
                </>
              ),
            });
          }
        }
      }
    }
    return lines;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats, result, questions, prevPlays, playTimes]);

  if (userDetails === undefined) return <div style={{ background: "var(--c-bg)", color: "var(--c-text-tertiary)", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>Loading...</div>;
  if (!userDetails) return <NoWay title="Please sign in first" text="Your report opens as soon as you sign in." signedOut from={router.asPath} />;
  if (!loadError && mine === "no") return <NoWay title="This report belongs to another student" text="Reports are private to the student who took the test and the CLATutor team." />;
  if (!loadError && mine === "wait") return <div style={{ background: "var(--c-bg)", color: "var(--c-text-tertiary)", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>Loading...</div>;
  if (loadError) {
    return (
      <div className="flex flex-col justify-center items-center text-center h-screen w-full" style={{ background: "var(--c-bg)", color: "var(--c-text-primary)", padding: 24 }}>
        <p style={{ marginBottom: 6, fontSize: 16 }}>Your result is saved, but it could not be opened just now.</p>
        <p style={{ marginBottom: 16, color: "var(--c-text-tertiary)" }}>Please try again in a few seconds.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Button color="primary" onClick={() => router.reload()}>Try again</Button>
          <Button as={Link} href="/?p=mocks" variant="bordered">All my mocks</Button>
        </div>
      </div>
    );
  }
  if (held) return <ResultHeld held={held} play={result} />;
  if (questions == undefined || result == undefined || stats == null) {
    return (
      <div className="flex flex-col justify-center items-center text-center h-screen w-full" style={{ background: "var(--c-bg)", color: "var(--c-text-primary)" }}>
        <Loader />
        <p style={{ marginTop: 12, color: "var(--c-text-tertiary)" }}>Loading your result…</p>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--c-bg)", color: "var(--c-text-primary)", minHeight: "100vh", fontFamily: "Poppins, -apple-system, BlinkMacSystemFont, sans-serif", letterSpacing: "-0.01em" }}>
      {/* Solution Modal */}
      <Modal isOpen={modal != undefined} onClose={() => setModal(undefined)} size="2xl">
        <ModalContent>
          <ModalHeader>Solution</ModalHeader>
          <ModalBody>
            {modal?.explanationimage && (
              <a href={modal.explanationimage} target="_blank" rel="noreferrer" title="Open the picture full size" style={{ flexShrink: 0, overflowX: "auto", background: "#fff", borderRadius: 8 }}>
                <img alt="Solution" style={{ maxWidth: "100%", height: "auto" }} src={modal.explanationimage} />
              </a>
            )}
            {!noText(modal?.explanation) && <div style={{ overflowX: "auto", flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: modal?.explanation }}></div>}
          </ModalBody>
          <ModalFooter>
            <Button color="danger" variant="flat" onPress={() => setModal(undefined)}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 28px 80px" }}>

        {/* === TOP ACTION BAR === */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 600, fontSize: 14 }}>
            <HomeLogo><img src={BASE + "/logo.png"} alt="CLATutor" style={{ height: 32, width: "auto" }} /></HomeLogo>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <ThemeToggle inline />
            <LanguageToggle inline />
            <button onClick={() => router.push("/")} style={pillGhost}>
              <ArrowLeft size={14} /> Back to dashboard
            </button>
            <button onClick={() => printPage()} style={pillGhost}>
              <Printer size={14} /> Print
            </button>
            <button
              onClick={() => router.push(`/mock/analytics/${router.query.uid}`)}
              style={pillPrimary}
              disabled={isRouting}
            >
              <BarChart3 size={14} /> View detailed analysis <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.13em", textTransform: "uppercase", color: "var(--c-brand-gold)", fontWeight: 600, marginBottom: 4 }}>
            {stats.perSection.length > 1 ? "Full mock" : "Sectional test"} · {result.test_id.title}
          </div>
          <h1 className="ds-display" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.15, margin: 0, color: "var(--c-text-primary)" }}>
            Your result, <em className="ds-grad-text" style={{ fontStyle: "italic", fontWeight: 500 }}>decoded.</em>
          </h1>
          <div style={{ fontSize: 13, color: "var(--c-text-tertiary)", margin: "4px 0 0" }}>
            One score, {stats.perSection.length === 1 ? "one section" : `${stats.perSection.length} sections`}, and the review below it. Submitted {CtoLocal(result.created_at).date} {CtoLocal(result.created_at).monthName} {CtoLocal(result.created_at).year}.
          </div>
        </div>

        <div style={heroCard}>
          <div style={{ position: "absolute", top: 0, left: 24, right: 24, height: 1, background: "linear-gradient(90deg, transparent, var(--c-brand-gold), transparent)", opacity: 0.55, pointerEvents: "none" }} />
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.11em", textTransform: "uppercase", color: "var(--c-text-tertiary)", fontWeight: 600, marginBottom: 3 }}>Score</div>
            <div>
              <span className="ds-stat-value" style={{ fontSize: 46, lineHeight: 1 }}>{stats.totalScore}</span>{" "}
              <span style={{ fontSize: 14, color: "var(--c-text-tertiary)" }}>/ {stats.maxScore}</span>
            </div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right", fontSize: 12.5, color: "var(--c-text-secondary)", lineHeight: 2 }}>
            Without negatives <b style={{ fontWeight: 600, color: "var(--c-text-primary)" }}>{Math.max(0, stats.totalScore + stats.totalNeg)}</b>
            <br />
            {(() => {
              const myRank = leaderboard?.you?.rank ?? leaderboard?.top?.find((r) => r.isYou)?.rank;
              return myRank != null ? (
                <>
                  Rank <b style={{ fontWeight: 600, color: "var(--c-text-primary)" }}>#{myRank}</b> ·{" "}
                </>
              ) : null;
            })()}
            Accuracy <b style={{ fontWeight: 600, color: "var(--c-text-primary)" }}>{stats.accuracy}%</b>
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap", marginTop: 10 }}>
        <div style={{ flex: "1 1 560px", minWidth: 0 }}>

        <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 16, overflow: "hidden", boxShadow: "var(--c-shadow-xs)", marginBottom: 24 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ ...stTh, textAlign: "left" }}>Section</th>
                <th style={stTh}>Score</th>
                <th style={stTh}>Right</th>
                <th style={stTh}>Wrong</th>
                <th style={stTh}>Skipped</th>
                {hasTimes && <th style={stTh}>Time</th>}
              </tr>
            </thead>
            <tbody>
              {stats.perSection.map((p, d) => (
                <tr key={d}>
                  <td style={{ ...stTd, textAlign: "left", fontWeight: 600, color: "var(--c-text-primary)" }}>
                    {shortSectionName(p.sec.subject?.title || "Section")}
                    {!p.hasNeg && (
                      <span style={{ display: "block", fontSize: 10.5, color: "var(--c-text-tertiary)", fontWeight: 400, marginTop: 2 }}>
                        no negative marking
                      </span>
                    )}
                  </td>
                  <td style={stTd}>
                    <span className="ds-display" style={{ fontSize: 15, color: "var(--c-text-primary)", whiteSpace: "nowrap" }}>
                      {p.score} <span style={{ fontSize: 11, color: "var(--c-text-tertiary)" }}>/ {p.max}</span>
                    </span>
                  </td>
                  <td style={{ ...stTd, color: p.correct > 0 ? "var(--c-success)" : "var(--c-text-tertiary)", fontWeight: 600 }}>{p.correct}</td>
                  <td style={{ ...stTd, color: p.hasNeg && p.wrong > 0 ? "var(--c-danger)" : "var(--c-text-tertiary)", fontWeight: 600 }}>{p.wrong}</td>
                  <td style={stTd}>{p.skipped}</td>
                  {hasTimes && <td style={stTd}>{fmtMin(sectionTimes.get(p.sec.id))}</td>}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td style={{ ...stTf, textAlign: "left" }}>Total</td>
                <td style={stTf}>
                  <span className="ds-display" style={{ fontSize: 16, whiteSpace: "nowrap" }}>
                    {stats.totalScore} <span style={{ fontSize: 11, color: "var(--c-text-tertiary)" }}>/ {stats.maxScore}</span>
                  </span>
                </td>
                <td style={{ ...stTf, color: stats.correctCount > 0 ? "var(--c-success)" : "var(--c-text-tertiary)" }}>{stats.correctCount}</td>
                <td style={{ ...stTf, color: stats.totalNeg > 0 && stats.wrongCount > 0 ? "var(--c-danger)" : "var(--c-text-tertiary)" }}>{stats.wrongCount}</td>
                <td style={stTf}>{stats.skippedCount + stats.markedCount}</td>
                {hasTimes && <td style={stTf}>{fmtMin(totalTimeMin * 60)}</td>}
              </tr>
            </tfoot>
          </table>
        </div>

        {Number(result?.tab_switches) > 0 && (
          <div style={{ margin: "-14px 0 22px", padding: "10px 14px", borderRadius: 12, background: "var(--c-warning-soft, #FFF0A8)", border: "1px solid var(--c-warning, #7A5C00)", color: "var(--c-warning, #7A5C00)", fontSize: 13, lineHeight: 1.5 }}>
            You left the test window <b>{result.tab_switches}</b> time{Number(result.tab_switches) === 1 ? "" : "s"} during this mock. On the real exam day you can&apos;t, so practise staying on the paper.
          </div>
        )}

        <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 16, boxShadow: "var(--c-shadow-xs)", padding: "16px 20px 18px", marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--c-text-primary)" }}>Question map</div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 11, color: "var(--c-text-tertiary)" }}>
              <LegendSq color="var(--c-success)" label="Right" />
              <LegendSq color="var(--c-danger)" label="Wrong" />
              <LegendSq muted label="Skipped" />
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
              {["all", "wrong", "skipped"].map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    // The single chip row filters BOTH the map tint and the
                    // review list below, one mental model, one filter.
                    setPaletteFilter(f);
                    setActiveFilter(f);
                  }}
                  style={{
                    height: 26, padding: "0 11px", borderRadius: 999, fontSize: 11.5, fontWeight: 600,
                    cursor: "pointer", fontFamily: "inherit",
                    background: paletteFilter === f ? "var(--c-brand-gold)" : "transparent",
                    color: paletteFilter === f ? "#fff" : "var(--c-text-secondary)",
                    border: paletteFilter === f ? "1px solid transparent" : "1px solid var(--c-border-soft)",
                  }}
                >
                  {f === "all" ? "All" : f === "wrong" ? "Wrong" : "Skipped"}
                </button>
              ))}
            </div>
          </div>
          {sections.map((sec) => {
            const secQs = [];
            (modules?.filter((m) => m.parent_sub === sec.id) || []).forEach((mod) => {
              if (!mod.module) return;
              (questions || [])
                .filter((q) => q.parent === mod.module.id)
                .sort((a, b) => a.seq - b.seq)
                .forEach((q) => secQs.push(q));
            });
            if (secQs.length === 0) return null;
            return (
              <div key={`pal-${sec.id}`} style={{ marginTop: 14 }}>
                {/* Short name ONLY, the old "SECTION TITLE · MOCK TITLE"
                    concatenation repeated the mock's name twice per row. */}
                <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600, color: "var(--c-text-tertiary)", marginBottom: 8 }}>
                  {shortSectionName(sec.subject?.title || "Section")}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {secQs.map((q, i) => {
                    const st = getQStatus(q);
                    const bucket = st === "correct" ? "correct" : st === "wrong" ? "wrong" : "skipped";
                    const dim = paletteFilter !== "all" && paletteFilter !== bucket;
                    const cell =
                      bucket === "correct"
                        ? { background: "var(--c-success-soft, #D6F3E3)", color: "var(--c-success)", border: "1px solid transparent" }
                        : bucket === "wrong"
                        ? { background: "var(--c-danger-soft, #FBE3E3)", color: "var(--c-danger)", border: "1px solid transparent" }
                        : { background: "var(--c-surface-muted, var(--c-bg))", color: "var(--c-text-secondary)", border: "1px solid var(--c-border-soft)" };
                    return (
                      <button
                        key={q.id}
                        onClick={() => document.getElementById(`qcard-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                        title={`Q${i + 1} · ${st}`}
                        style={{ width: 28, height: 28, borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer", fontVariantNumeric: "tabular-nums", opacity: dim ? 0.22 : 1, fontFamily: "inherit", ...cell }}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "32px 0 16px", flexWrap: "wrap", gap: 10 }}>
          <h2 style={{ ...sectionTitle, margin: 0 }}>Question-by-question review</h2>
          <div style={{ fontSize: 12.5, color: "var(--c-text-tertiary)", fontVariantNumeric: "tabular-nums" }}>
            {stats.correctCount} correct · {stats.wrongCount} wrong · {stats.skippedCount + stats.markedCount} skipped
            {activeFilter !== "all" ? ` · showing ${activeFilter} only` : ""}
          </div>
        </div>

        {sections && sections.map((sec, d) => {
          const secModules = modules?.filter((m) => m.parent_sub === sec.id) || [];
          const secStats = stats.perSection.find((p) => p.sec.id === sec.id);

          // Collect all questions in this section across modules with global numbering
          let qIndex = 0;
          const cards = [];
          secModules.forEach((mod) => {
            if (!mod.module) return;
            const qs = (questions || []).filter((q) => q.parent === mod.module.id).sort((a, b) => a.seq - b.seq);
            qs.forEach((q) => {
              qIndex += 1;
              const status = getQStatus(q);
              if (activeFilter !== "all" && activeFilter !== status) return;
              const correctIdx = Array.isArray(q?.options)
                ? q.options.findIndex((o) => o?.isCorrect)
                : -1;
              const reportItem = result.report?.find((r) => sameId(r.id, q.id));
              const chosenIdx = reportItem ? chosenIndex(q, reportItem) : null;
              const cardCfg = resolveConfig({ increment: sec.pos, decrement: sec.neg });
              cards.push(
                <QuestionCard
                  key={q.id}
                  q={q}
                  index={qIndex}
                  status={status}
                  pos={cardCfg.increment}
                  neg={normType(q.type) === "input" ? 0 : cardCfg.decrement}
                  correctIdx={correctIdx}
                  chosenIdx={chosenIdx}
                  inputValue={reportItem?.value}
                  qTime={questionTimes.get(String(q.id)) || 0}
                  activeVideo={activeVideo}
                  setActiveVideo={setActiveVideo}
                  setModal={setModal}
                  reporterEmail={result?.user || userDetails?.email}
                />
              );
            });
          });

          if (cards.length === 0) return null;

          return (
            <div key={sec.id} style={{ marginBottom: 28 }}>
              <div style={sectionStrip}>
                {shortSectionName(sec.subject?.title || "Section")}
                {secStats && (
                  <span style={sectionStripBadge}>
                    {secStats.score} / {secStats.max} · {secStats.pct}%
                  </span>
                )}
              </div>
              {cards}
            </div>
          );
        })}

        <MentorRead lines={mentorLines} />

        {/* === TEST INFO STRIP === */}
        <div className="result-meta-grid" style={{ background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 18, padding: "24px 28px", marginBottom: 32, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
          <InfoCol k="Participant" v={result?.name || userDetails?.user_metadata?.full_name || "-"} />
          <InfoCol k="Test centre" v="CLATutor Online Portal" />
          <InfoCol k="Test date" v={`${CtoLocal(result.created_at).dayName}, ${CtoLocal(result.created_at).date} ${CtoLocal(result.created_at).monthName}, ${CtoLocal(result.created_at).year}`} />
          <InfoCol k="Test name" v={result.test_id.title} />
        </div>

        </div>{/* /main column */}

        {/* === RAIL, compact leaderboard (sticky on wide screens, stacks
            below the main column on narrow ones via flex-wrap). === */}
        {leaderboard && Array.isArray(leaderboard.top) && leaderboard.top.length > 0 && (
          <aside style={{ flex: "0 1 320px", minWidth: 280, position: "sticky", top: 24, alignSelf: "flex-start" }}>
            <LeaderboardBlock board={leaderboard} compact />
          </aside>
        )}
        </div>{/* /two-column */}

      </div>
    </div>
  );
}

function fmtMin(seconds) {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return "-";
  const totalMin = Math.round(s / 60);
  if (totalMin === 0) return `${Math.round(s)}s`;
  if (totalMin < 60) return `${totalMin}m`;
  return `${Math.floor(totalMin / 60)}h ${totalMin % 60}m`;
}

// Per-question time, "45s" / "2m 10s".
function fmtQTime(seconds) {
  const s = Math.round(Number(seconds));
  if (!Number.isFinite(s) || s <= 0) return "-";
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

function LegendSq({ color, muted, label }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span
        style={{
          width: 9, height: 9, borderRadius: 3, display: "inline-block",
          background: muted ? "var(--c-surface-muted, var(--c-bg))" : color,
          border: muted ? "1px solid var(--c-border-soft)" : "none",
        }}
      />
      {label}
    </span>
  );
}

function InfoCol({ k, v }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--c-text-tertiary)", marginBottom: 6 }}>{k}</div>
      <div style={{ fontSize: 14, fontWeight: 500, color: "var(--c-text-primary)", letterSpacing: "-0.005em" }}>{v}</div>
    </div>
  );
}

function QuestionCard({ q, index, status, pos, neg, correctIdx, chosenIdx, inputValue, qTime, activeVideo, setActiveVideo, setModal, reporterEmail }) {
  const isInput = normType(q.type) === "input";
  const isSkippedQuiet = status === "skipped" || status === "marked";
  const statusStyles = {
    correct: { bg: "var(--c-success-soft, #E0F2E8)", color: "var(--c-success)", label: `Correct · +${pos}` },
    wrong: { bg: "var(--c-danger-soft, #F8DADA)", color: "var(--c-danger)", label: neg > 0 ? `Wrong · −${neg}` : "Wrong · 0" },
    skipped: { bg: "transparent", color: "var(--c-text-tertiary)", label: "Skipped · 0", outline: true },
    marked: { bg: "transparent", color: "var(--c-text-tertiary)", label: "Marked · 0", outline: true },
  };
  const sStyle = statusStyles[status] || statusStyles.skipped;

  const videoUrl = typeof q.video === "string" ? q.video.trim() : "";
  const hasVideo = videoUrl.length > 2 && videoUrl.startsWith("http");
  // A video slot the admin marked but never filled (empty / "-" /
  // non-URL placeholder). Never render an iframe for it, where the
  // old UI would have shown a broken dark player, show a quiet
  // "coming soon" strip instead (only when a written solution exists
  // to point to; with neither, show nothing at all).
  const videoComingSoon = videoUrl.length > 0 && !hasVideo;
  const hasExplanation =
    !noText(q.explanation) ||
    !!q.explanationimage;
  const correctOption = Array.isArray(q.options) && correctIdx >= 0 ? q.options[correctIdx] : null;

  return (
    <div id={`qcard-${q.id}`} style={qCard}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <span className="ds-display" style={{ fontSize: 18, fontWeight: 600, color: "var(--c-text-primary)", fontVariantNumeric: "tabular-nums" }}>
          Q{index}
        </span>
        <div
          style={{
            fontSize: 11, fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase",
            padding: "4px 10px", borderRadius: 999,
            background: sStyle.bg, color: sStyle.color,
            border: sStyle.outline ? "1px solid var(--c-border-soft)" : "1px solid transparent",
          }}
        >
          {sStyle.label}
        </div>
        <span style={{ fontSize: 11, color: "var(--c-text-tertiary)" }}>
          {isInput ? "Short answer · no negative" : "MCQ"}
        </span>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, fontSize: 11, color: "var(--c-text-tertiary)" }}>
          {qTime > 0 && <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmtQTime(qTime)} on this</span>}
          <span style={{ fontFamily: "monospace" }}>Q#{q.id}</span>
        </div>
      </div>

      {q.title && <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.5, color: "var(--c-text-primary)", margin: "0 0 8px", maxWidth: "70ch" }}>{q.title}</p>}
      <div className="qcontent" style={{ fontSize: 15, lineHeight: 1.6, color: "var(--c-text-primary)", margin: "0 0 18px", maxWidth: "70ch", overflowX: "auto" }} dangerouslySetInnerHTML={{ __html: tidyQuestion(q.question) }} />
      {q.questionimage && <img src={q.questionimage} style={{ maxHeight: 200, marginBottom: 16, borderRadius: 12, border: "1px solid var(--c-border-faint)" }} />}

      {isSkippedQuiet && q.type === "options" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          <div style={{ padding: "12px 16px", borderRadius: 12, background: "var(--c-success-soft, #E0F2E8)", border: "1px solid var(--c-success)", fontSize: 14, color: "var(--c-text-primary)" }}>
            <span style={{ color: "var(--c-success)", fontWeight: 500, marginRight: 8 }}>Correct answer:</span>
            <span dangerouslySetInnerHTML={{ __html: correctOption?.title || (/^https?:/.test(correctOption?.image || "") ? String.fromCharCode(65 + correctIdx) : "-") }} />
            {/^https?:/.test(correctOption?.image || "") && <img src={correctOption.image} alt="Correct answer" style={{ display: "block", maxWidth: "100%", maxHeight: 160, marginTop: 8, borderRadius: 8 }} />}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--c-text-tertiary)" }}>
            Skipping was safe, but check if you could have solved it.
          </div>
        </div>
      )}
      {isSkippedQuiet && q.type === "input" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          <div style={{ padding: "12px 16px", borderRadius: 12, background: "var(--c-success-soft, #E0F2E8)", border: "1px solid var(--c-success)", fontSize: 14, color: "var(--c-text-primary)" }}>
            <span style={{ color: "var(--c-success)", fontWeight: 500, marginRight: 8 }}>Correct answer:</span>
            {q?.options?.answer}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--c-text-tertiary)" }}>
            No negative here, worth an attempt next time.
          </div>
        </div>
      )}

      {!isSkippedQuiet && q.type === "options" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          {q.options?.map((opt, i) => {
            const isCorrect = i === correctIdx;
            const isChosen = i === chosenIdx;
            const isChosenWrong = isChosen && !isCorrect;
            const letter = String.fromCharCode(65 + i);
            return (
              <div key={i} style={{
                display: "flex", alignItems: "flex-start", gap: 12,
                padding: "12px 16px",
                background: isCorrect ? "var(--c-success-soft, #E0F2E8)" : isChosenWrong ? "var(--c-danger-soft, #F8DADA)" : "var(--c-surface-muted, var(--c-bg))",
                border: `1px solid ${isCorrect ? "var(--c-success)" : isChosenWrong ? "var(--c-danger)" : "var(--c-border-faint)"}`,
                borderRadius: 12,
                fontSize: 14,
                color: isCorrect || isChosenWrong ? "var(--c-text-primary)" : "var(--c-text-secondary)",
                textDecoration: isChosenWrong ? "line-through" : "none",
                textDecorationColor: isChosenWrong ? "var(--c-danger)" : "transparent",
              }}>
                <span style={{
                  flexShrink: 0,
                  width: 24, height: 24, borderRadius: 6,
                  background: isCorrect ? "var(--c-success)" : isChosenWrong ? "var(--c-danger)" : "var(--c-surface)",
                  color: isCorrect || isChosenWrong ? "#fff" : "var(--c-text-secondary)",
                  display: "grid", placeItems: "center",
                  fontWeight: 600, fontSize: 12,
                  border: isCorrect || isChosenWrong ? "1px solid transparent" : "1px solid var(--c-border-soft)",
                }}>
                  {letter}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span dangerouslySetInnerHTML={{ __html: opt?.title || "" }} />
                  {/^https?:/.test(opt?.image || "") && <img src={opt.image} alt={`Option ${letter}`} style={{ display: "block", maxWidth: "100%", maxHeight: 160, borderRadius: 8 }} />}
                </div>
                {(isCorrect || isChosenWrong) && (
                  <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 500, color: isCorrect ? "var(--c-success)" : "var(--c-danger)", textDecoration: "none", whiteSpace: "nowrap" }}>
                    {isCorrect && isChosen ? "Correct · Your choice" : isCorrect ? "Correct answer" : "Your choice"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!isSkippedQuiet && q.type === "input" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          <div style={{
            padding: "12px 16px", borderRadius: 12,
            background: status === "correct" ? "var(--c-success-soft, #E0F2E8)" : status === "wrong" ? "var(--c-danger-soft, #F8DADA)" : "var(--c-surface-muted, var(--c-bg))",
            border: `1px solid ${status === "correct" ? "var(--c-success)" : status === "wrong" ? "var(--c-danger)" : "var(--c-border-faint)"}`,
            fontSize: 14,
            color: "var(--c-text-primary)",
          }}>
            <span style={{ color: "var(--c-text-tertiary)", marginRight: 8 }}>Your answer:</span>
            {inputValue ?? <span style={{ color: "var(--c-text-tertiary)" }}>-</span>}
          </div>
          <div style={{ padding: "12px 16px", borderRadius: 12, background: "var(--c-success-soft, #E0F2E8)", border: "1px solid var(--c-success)", fontSize: 14, color: "var(--c-text-primary)" }}>
            <span style={{ color: "var(--c-success)", fontWeight: 500, marginRight: 8 }}>Correct answer:</span>
            {q?.options?.answer}
          </div>
        </div>
      )}

      {(hasVideo || hasExplanation) && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 14, borderTop: "1px solid var(--c-border-faint)", flexWrap: "wrap" }}>
          {hasVideo && (
            activeVideo === q.id ? (
              <div style={{ position: "relative", width: "100%", maxWidth: 500 }}>
                <iframe className="aspect-video w-full rounded-xl" src={videoUrl} style={{ background: "var(--c-surface-muted, var(--c-bg))" }} />
                <button
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video"
                  style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: "50%", border: "none", cursor: "pointer", background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 14, lineHeight: "28px", display: "grid", placeItems: "center" }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <button onClick={() => setActiveVideo(q.id)} style={pillGhost}>
                <span style={{ display: "inline-grid", placeItems: "center", width: 22, height: 22, borderRadius: "50%", background: "var(--c-brand-primary)", color: "var(--c-text-on-brand)" }}>
                  <Play size={12} fill="#fff" />
                </span>
                Watch video solution
              </button>
            )
          )}
          {hasExplanation && (
            <button onClick={() => setModal(q)} style={pillGhost}>
              <BookOpen size={14} /> Read written solution
            </button>
          )}
        </div>
      )}
      {videoComingSoon && hasExplanation && (
        <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 12, border: "1px dashed var(--c-border-soft)", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ display: "inline-grid", placeItems: "center", width: 30, height: 30, borderRadius: "50%", background: "var(--c-brand-gold-tint, rgba(255,204,0,0.14))", color: "var(--c-brand-gold)", flexShrink: 0 }}>
            <Play size={13} />
          </span>
          <span style={{ fontSize: 12.5, lineHeight: 1.5 }}>
            <span style={{ fontWeight: 600, color: "var(--c-text-secondary)" }}>Video solution coming soon.</span>{" "}
            <span style={{ color: "var(--c-text-tertiary)" }}>The written solution covers the full method.</span>
          </span>
        </div>
      )}

      {/* D4: Report an issue (source 'mock'). NO Verified chip on mock
          questions on purpose, the AI audit doesn't cover
          mock_questions yet, so there is nothing honest to certify. */}
      <ReportIssue source="mock" questionId={q.id} user={reporterEmail} />
    </div>
  );
}

// ── Shared inline style objects ──
const eyebrowStyle = {
  fontSize: 11, fontWeight: 500, letterSpacing: "0.14em",
  textTransform: "uppercase", color: "var(--c-text-tertiary)",
  marginBottom: 10,
};
const sectionTitle = {
  fontSize: 20, fontWeight: 600, letterSpacing: "-0.018em",
  margin: "0 0 16px",
  color: "var(--c-text-primary)",
};
const heroCard = {
  background: "var(--c-surface)",
  border: "1px solid var(--c-border-faint)",
  borderRadius: 16,
  boxShadow: "var(--c-shadow-xs)",
  padding: "22px 26px",
  marginBottom: 14,
  position: "relative",
  overflow: "hidden",
  display: "flex",
  alignItems: "center",
  gap: 26,
  flexWrap: "wrap",
};
const stTh = {
  fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase",
  color: "var(--c-text-tertiary)", fontWeight: 600,
  padding: "14px 20px 11px", borderBottom: "1px solid var(--c-border-faint)",
  textAlign: "right",
};
const stTd = {
  padding: "15px 20px", borderBottom: "1px solid var(--c-border-faint)",
  textAlign: "right", color: "var(--c-text-tertiary)",
  fontVariantNumeric: "tabular-nums",
};
const stTf = {
  padding: "15px 20px", background: "var(--c-surface-muted, var(--c-bg))",
  fontWeight: 600, color: "var(--c-text-primary)", textAlign: "right",
  fontVariantNumeric: "tabular-nums",
};
const sectionCard = {
  background: "var(--c-surface)",
  border: "1px solid var(--c-border-faint)",
  borderRadius: 18,
  padding: 24,
  display: "flex", flexDirection: "column",
  alignItems: "center",
};
const sectionStrip = {
  background: "var(--c-surface-muted, var(--c-bg))",
  border: "1px solid var(--c-border-faint)",
  borderRadius: "14px 14px 0 0",
  padding: "14px 20px",
  fontSize: 13, fontWeight: 600,
  color: "var(--c-text-primary)",
  letterSpacing: "-0.005em",
  borderBottom: "none",
  display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
};
const sectionStripBadge = {
  background: "var(--c-surface)",
  border: "1px solid var(--c-border-soft)",
  borderRadius: 999,
  padding: "2px 8px",
  fontSize: 11,
  color: "var(--c-text-tertiary)",
  fontWeight: 500,
  letterSpacing: 0,
  fontVariantNumeric: "tabular-nums",
};
const qCard = {
  background: "var(--c-surface)",
  border: "1px solid var(--c-border-faint)",
  borderTop: "none",
  padding: 24,
};
const pillGhost = {
  height: 36, padding: "0 14px", borderRadius: 999,
  background: "transparent",
  color: "var(--c-text-secondary)",
  border: "1px solid var(--c-border-soft)",
  fontSize: 13, fontWeight: 500, cursor: "pointer",
  display: "inline-flex", alignItems: "center", gap: 6,
  fontFamily: "inherit", whiteSpace: "nowrap",
  transition: "all 0.18s ease",
};
const pillPrimary = {
  ...pillGhost,
  background: "var(--c-brand-primary)",
  color: "var(--c-text-on-brand)",
  border: "1px solid transparent",
};

export async function getServerSideProps(context) {
  const uid = String(context.query.uid || "");
  // not a result id at all (e.g. a typo) -> real 404
  if (!/^[0-9a-f-]{36}$/i.test(uid)) return { notFound: true };
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await serversupabase
      .from("mock_plays")
      .select("*,test_id(*)")
      .eq("uid", uid);
    if (!error) {
      if (!data || data.length === 0) return { notFound: true };
      return { props: { result: data[0] } };
    }
    lastError = error;
    await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  }
  console.error("mock result load failed", uid, lastError?.message);
  return { props: { result: null, loadError: true } };
}
